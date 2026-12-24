import { cleanup, render, screen } from '@testing-library/react';
import type { JSX } from 'react';
import { afterEach, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { createDefinedResourceLayout } from '../../src';

afterEach(cleanup);

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['plugins', 'theme'],
});

const pluginsLayout = defineResourceLayout({
  render: {
    default: () => <p>Plugins</p>,
    Loading: () => <p>Loading plugins</p>,
    Error: () => <p>Plugins failed</p>,
    Detail: () => <p>Plugin</p>,
    DetailLoading: () => <p>Loading plugin</p>,
    DetailError: () => <p>Plugin failed</p>,
    DetailNotFound: () => <p>No such plugin</p>,
    New: () => <p>New plugin</p>,
    Sidebar: () => <p>Not a route</p>,
  },
});
const { createResourceConfig, createResourceLayout } = pluginsLayout;
const Plugins = createResourceLayout({
  resource: 'plugins',
});
const Theme = defineResourceLayout({
  render: {
    default: () => <p>Theme</p>,
    Loading: () => <p>Loading theme</p>,
  },
}).createResourceLayout({
  resource: 'theme',
});

function textOf(element: JSX.Element) {
  const { container, unmount } = render(element);
  const text = container.textContent;

  unmount();

  return text;
}

it('maps the states of a page to config slots', () => {
  const plugins = createResourceConfig.fromPage(Plugins);

  expect(Object.keys(plugins)).toEqual([
    'component',
    'pendingComponent',
    'errorComponent',
    'detail',
    'new',
  ]);
  expect(Object.keys(plugins.detail)).toEqual([
    'component',
    'pendingComponent',
    'errorComponent',
    'notFoundComponent',
  ]);
  expect(textOf(plugins.component)).toBe('Plugins');
  expect(textOf(plugins.pendingComponent)).toBe('Loading plugins');
  expect(textOf(plugins.detail.component)).toBe('Plugin');
  expect(textOf(plugins.detail.pendingComponent)).toBe('Loading plugin');
  expect(textOf(plugins.detail.errorComponent)).toBe('Plugin failed');
  expect(textOf(plugins.detail.notFoundComponent)).toBe('No such plugin');
  expect(textOf(plugins.new.component)).toBe('New plugin');
});

it('refuses slots the page does not have', () => {
  const theme = createResourceConfig.fromPage(Theme);

  expect(theme).not.toHaveProperty('detail');
  // @ts-expect-error Theme has no Detail state.
  expect(theme.detail).toBeUndefined();
  // @ts-expect-error Theme has no Error state.
  expect(theme.errorComponent).toBeUndefined();

  expect(() =>
    createResourceConfig.fromPage(Theme, {
      // @ts-expect-error Theme has no Detail state.
      states: ['Detail'],
    }),
  ).toThrow('The page has no "Detail" state.');
});

it('keeps the exact slots in the finished config', () => {
  const config = createResourceConfig({
    plugins: createResourceConfig.fromPage(Plugins),
    theme: createResourceConfig.fromPage(Theme),
  });
  const getDetail = config.createGetComponent('$resource.detail.$component');

  render(
    getDetail({
      resource: 'plugins',
      component: 'pendingComponent',
    }),
  );
  expect(screen.getByText('Loading plugin')).toBeTruthy();

  expect(() =>
    getDetail({
      // @ts-expect-error Theme has no detail branch.
      resource: 'theme',
      component: 'component',
    }),
  ).toThrow('"detail" is not configured');
});

it('uses the root of a namespaced page', () => {
  const Namespaced = createResourceLayout({
    resource: 'plugins',
    namespace: true,
  });
  const plugins = createResourceConfig.fromPage(Namespaced);

  expect(textOf(plugins.component)).toBe('Plugins');
  expect(textOf(plugins.detail.component)).toBe('Plugin');
});

it('needs the states of a lazy page', async () => {
  const LazyPlugins = defineResourceLayout.lazy({
    resource: 'plugins',
    load: async () => ({
      Plugins,
    }),
  });

  expect(() => {
    // @ts-expect-error A lazy page does not know its states before it loads.
    createResourceConfig.fromPage(LazyPlugins);
  }).toThrow('states option');

  const plugins = createResourceConfig.fromPage(LazyPlugins, {
    states: ['Loading', 'Detail', 'DetailLoading'],
  });

  expect(Object.keys(plugins)).toEqual([
    'component',
    'pendingComponent',
    'detail',
  ]);
  expect(Object.keys(plugins.detail)).toEqual([
    'component',
    'pendingComponent',
  ]);
  // @ts-expect-error The Error state was not listed.
  expect(plugins.errorComponent).toBeUndefined();

  render(plugins.detail.component);
  expect(await screen.findByText('Plugin')).toBeTruthy();

  createResourceConfig.fromPage(LazyPlugins, {
    // @ts-expect-error A list of unknown length cannot give exact slots.
    states: [] as 'Loading'[],
  });
});

it('needs the state of a branch before its other states', () => {
  expect(() =>
    createResourceConfig.fromPage(Plugins, {
      states: ['DetailLoading'],
    }),
  ).toThrow('has no slot');
});

it('rejects states that need props unless they are left out', () => {
  const Page = defineResourceLayout({
    render: {
      default: () => <p>Plugins</p>,
      Loading: () => <p>Loading</p>,
      Error: {
        props: {
          custom: {
            error: z.instanceof(Error),
          },
        },
        render: ({ error }) => <p>{error.message}</p>,
      },
    },
  }).createResourceLayout({
    resource: 'plugins',
  });

  // @ts-expect-error The Error state needs an error prop.
  createResourceConfig.fromPage(Page);

  const plugins = createResourceConfig.fromPage(Page, {
    states: ['Loading'],
  });

  expectTypeOf<keyof typeof plugins>().toEqualTypeOf<
    'component' | 'pendingComponent'
  >();
});

it('uses the page itself when it has a state named Root', () => {
  const Page = defineResourceLayout({
    render: {
      default: () => <p>Plugins</p>,
      Root: () => <p>Root plugin</p>,
    },
  }).createResourceLayout({
    resource: 'plugins',
  });

  expect(textOf(createResourceConfig.fromPage(Page).component)).toBe('Plugins');
});

it('rejects a page that needs props, lazy or not', () => {
  const Page = defineResourceLayout({
    props: {
      custom: {
        accountId: z.string(),
      },
    },
    render: ({ accountId }) => <p>{accountId}</p>,
  }).createResourceLayout({
    resource: 'plugins',
  });
  const LazyPage = defineResourceLayout.lazy({
    resource: 'plugins',
    load: async () => ({
      Page,
    }),
  });

  // @ts-expect-error The page needs an accountId prop.
  const eager = createResourceConfig.fromPage(Page);
  // @ts-expect-error The lazy page needs an accountId prop too.
  const lazy = createResourceConfig.fromPage(LazyPage, {
    states: [],
  });

  // Without types, the page itself reports the missing prop.
  expect(() => render(eager.component)).toThrow('accountId');
  expect(Object.keys(lazy)).toEqual(['component']);
});

it('uses preset states for several pages', () => {
  const fromPane = createResourceConfig.forStates(['Loading']);
  const config = createResourceConfig({
    plugins: fromPane(Plugins),
    theme: fromPane(Theme),
  });

  expect(Object.keys(config.config.plugins)).toEqual([
    'component',
    'pendingComponent',
  ]);
  expect(textOf(config.config.plugins.pendingComponent)).toBe(
    'Loading plugins',
  );
  expect(textOf(config.config.theme.pendingComponent)).toBe('Loading theme');
  expectTypeOf<keyof typeof config.config.plugins>().toEqualTypeOf<
    'component' | 'pendingComponent'
  >();
});

it('replaces preset states with a list', () => {
  const fromPane = createResourceConfig.forStates(['Loading', 'Error']);
  const plugins = fromPane(Plugins, {
    states: ['New'],
  });
  const theme = fromPane(Theme, {
    states: [],
  });

  expect(Object.keys(plugins)).toEqual(['component', 'new']);
  expectTypeOf<keyof typeof plugins>().toEqualTypeOf<'component' | 'new'>();
  expect(Object.keys(theme)).toEqual(['component']);
  expectTypeOf<keyof typeof theme>().toEqualTypeOf<'component'>();
});

it('extends preset states with a function', () => {
  const fromPane = createResourceConfig.forStates(['Loading', 'Error']);
  const plugins = fromPane(Plugins, {
    states: (current) => {
      expectTypeOf(current).toEqualTypeOf<readonly ['Loading', 'Error']>();

      return [...current, 'Detail', 'DetailLoading'];
    },
  });

  expect(Object.keys(plugins)).toEqual([
    'component',
    'pendingComponent',
    'errorComponent',
    'detail',
  ]);
  expectTypeOf<keyof typeof plugins>().toEqualTypeOf<
    'component' | 'pendingComponent' | 'errorComponent' | 'detail'
  >();
  expectTypeOf<keyof typeof plugins.detail>().toEqualTypeOf<
    'component' | 'pendingComponent'
  >();

  // One call does not change the preset for the next.
  expect(Object.keys(fromPane(Plugins))).toEqual([
    'component',
    'pendingComponent',
    'errorComponent',
  ]);
});

it('refuses states that the page does not have', () => {
  const fromPane = createResourceConfig.forStates(['Loading', 'Error']);

  expect(() => {
    // @ts-expect-error Theme has no Error state.
    fromPane(Theme);
  }).toThrow('The page has no "Error" state.');
  expect(() => {
    fromPane(Theme, {
      // @ts-expect-error Theme has no Detail state.
      states: () => ['Detail'],
    });
  }).toThrow('The page has no "Detail" state.');

  // @ts-expect-error Sidebar has no slot.
  createResourceConfig.forStates(['Sidebar']);
  // @ts-expect-error A list of unknown length cannot give exact slots.
  createResourceConfig.forStates([] as 'Loading'[]);
  fromPane(Plugins, {
    // @ts-expect-error A list of unknown length cannot give exact slots.
    states: () => [] as 'Loading'[],
  });
});

it('uses preset states for a lazy page', () => {
  const LazyPlugins = defineResourceLayout.lazy({
    resource: 'plugins',
    load: async () => ({
      Plugins,
    }),
  });
  const plugins = createResourceConfig.forStates(['Loading'])(LazyPlugins);

  expect(Object.keys(plugins)).toEqual(['component', 'pendingComponent']);
});

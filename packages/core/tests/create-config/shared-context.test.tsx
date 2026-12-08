import { renderToStaticMarkup } from 'react-dom/server';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createContext, useContext, useEffect, useState } from 'react';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { z } from 'zod';
import { defineResourceLayout } from '../../src';

afterEach(cleanup);

describe('shared layout context', () => {
  it('validates root options once and resolves defaults and custom transforms', () => {
    const parsed = vi.fn<(value: string) => number>((value) => Number(value));
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
        options: z
          .object({
            count: z.string().default('4').transform(parsed),
          })
          .strict(),
      })
      .withContext({
        props: {
          include: {
            count: {
              required: true,
              suppliedVia: 'component',
            },
          },
          custom: {
            label: z.string().transform((value) => value.toUpperCase()),
          },
        },
        render: function useValue({ count, label }) {
          expectTypeOf(count).toEqualTypeOf<number>();

          return {
            count,
            label,
          };
        },
      })
      .withLayout({
        shell: {
          props: {
            include: {
              count: {
                required: true,
                suppliedVia: 'component',
              },
            },
          },
          render: ({ count }, { context }) => (
            <span>
              {count}:{context.count}:{context.label}
            </span>
          ),
        },
      });

    render(<definition.Shell label='settings' />);
    expect(screen.getByText('4:4:SETTINGS')).toBeInTheDocument();
    expect(parsed).toHaveBeenCalledTimes(1);
  });

  it('uses definition defaults for config includes and transforms custom inputs', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
        options: {
          title: z.string().default('Settings'),
        },
      })
      .withContext({
        props: {
          include: {
            title: true,
          },
          custom: {
            count: z.string().transform(Number),
          },
        },
        render: function useValue({ title, count }) {
          return {
            title,
            count,
          };
        },
      })
      .withLayout({
        shell: {
          render: (_props, { context }) => (
            <span>
              {context.title}:{context.count}
            </span>
          ),
        },
      });

    render(<definition.Shell count='2' />);
    expect(screen.getByText('Settings:2')).toBeInTheDocument();
  });

  it('shares one hook instance between shell, pages, and descendants across navigation', () => {
    const mounted = vi.fn<() => void>();
    let useShared: () => unknown;
    const ExternalContext = createContext('missing');
    const definition = defineResourceLayout
      .config({
        resources: ['users', 'posts'],
        options: {
          title: z.string(),
        },
      })
      .withContext({
        props: {
          include: {
            title: {
              required: true,
              suppliedVia: 'component',
            },
          },
          custom: {
            initialCount: z.number().default(0),
          },
        },
        render: function useSharedSettings(
          { title, initialCount },
          { resources },
        ) {
          const [count, setCount] = useState(initialCount);
          const external = useContext(ExternalContext);

          useEffect(mounted, []);
          expectTypeOf(title).toEqualTypeOf<string>();
          expectTypeOf(initialCount).toEqualTypeOf<number>();
          expectTypeOf(resources.current).toEqualTypeOf<
            'users' | 'posts' | undefined
          >();

          return {
            count,
            setCount,
            title,
            external,
            resource: resources.current,
          };
        },
      })
      .withLayout({
        shell: {
          render: function ShellRender(_props, { context, children }) {
            const shared = useShared();

            expect(shared).toBe(context);
            expectTypeOf(context.count).toEqualTypeOf<number>();

            return (
              <div>
                <span data-testid='shell'>{context.count}</span>
                {children}
              </div>
            );
          },
        },
        layout: {
          render: (_props, { context }) => {
            expectTypeOf(context.title).toEqualTypeOf<string>();

            return (
              <div data-testid='page'>
                {context.title}:{context.count}:{context.resource}
                <Actions />
              </div>
            );
          },
        },
      });
    useShared = definition.useContext;
    const Users = definition.createResourceLayout.forResource({
      resource: 'users',
    })({
      title: 'Page title',
    });
    const Posts = definition.createResourceLayout.forResource({
      resource: 'posts',
    })({
      title: 'Page title',
    });

    function Actions() {
      const { count, setCount, external } = definition.useContext();

      return (
        <button type='button' onClick={() => setCount(count + 1)}>
          {external}
        </button>
      );
    }

    function App() {
      const [posts, setPosts] = useState(false);

      return (
        <ExternalContext.Provider value='increment'>
          <definition.Shell title='Settings' initialCount={2}>
            <button type='button' onClick={() => setPosts(true)}>
              navigate
            </button>
            {posts ? <Posts /> : <Users />}
          </definition.Shell>
        </ExternalContext.Provider>
      );
    }

    render(<App />);
    expect(screen.getByTestId('page')).toHaveTextContent('Settings:2:users');
    fireEvent.click(screen.getByText('increment'));
    expect(screen.getByTestId('shell')).toHaveTextContent('3');
    expect(screen.getByTestId('page')).toHaveTextContent('Settings:3:users');
    fireEvent.click(screen.getByText('navigate'));
    expect(screen.getByTestId('page')).toHaveTextContent('Settings:3:posts');
    expect(mounted).toHaveBeenCalledTimes(1);
  });

  it('infers context in inline states and exposes it to every rendered state', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        render: function useValue() {
          return {
            label: 'shared',
          };
        },
      })
      .withLayout({
        shell: {
          render: (_props, { children }) => <>{children}</>,
        },
        layout: {
          render: {
            default: (_props, { context }) => {
              expectTypeOf(context.label).toEqualTypeOf<string>();

              return <span>{context.label}:default</span>;
            },
            Loading: {
              render: (_props, { context }) => {
                expectTypeOf(context.label).toEqualTypeOf<string>();

                return <span>{context.label}:loading</span>;
              },
            },
          },
        },
      });
    const Page = definition.createResourceLayout.forResource({
      resource: 'users',
    })();
    const { rerender } = render(
      <definition.Shell>
        <Page />
      </definition.Shell>,
    );

    expect(screen.getByText('shared:default')).toBeInTheDocument();
    rerender(
      <definition.Shell>
        <Page.Loading />
      </definition.Shell>,
    );
    expect(screen.getByText('shared:loading')).toBeInTheDocument();
  });

  it('isolates mounted shells and updates producer inputs', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        props: {
          custom: {
            label: z.string(),
          },
        },
        render: function useValue({ label }) {
          const [id] = useState(() => Symbol());

          return {
            label,
            id,
          };
        },
      })
      .withLayout({
        shell: {
          render: (_props, { children }) => <>{children}</>,
        },
      });
    const values: ReturnType<typeof definition.useContext>[] = [];

    function Consumer() {
      const value = definition.useContext();
      values.push(value);

      return <span>{value.label}</span>;
    }

    const { rerender } = render(
      <>
        <definition.Shell label='first'>
          <Consumer />
        </definition.Shell>
        <definition.Shell label='second'>
          <Consumer />
        </definition.Shell>
      </>,
    );
    const [first, second] = values;

    expect(first.id).not.toBe(second.id);
    rerender(
      <>
        <definition.Shell label='updated'>
          <Consumer />
        </definition.Shell>
        <definition.Shell label='second'>
          <Consumer />
        </definition.Shell>
      </>,
    );
    expect(screen.getByText('updated')).toBeInTheDocument();
    expect(values.at(-2)?.id).toBe(first.id);
  });

  it('distinguishes a provided undefined value from a missing provider', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        render: function useValue() {
          return undefined;
        },
      })
      .withLayout({
        shell: {
          render: (_props, { context, children }) => {
            expectTypeOf(context).toEqualTypeOf<undefined>();

            return <>{children}</>;
          },
        },
      });

    function Consumer() {
      expect(definition.useContext()).toBeUndefined();

      return <span>provided</span>;
    }

    render(
      <definition.Shell>
        <Consumer />
      </definition.Shell>,
    );
    expect(screen.getByText('provided')).toBeInTheDocument();
    cleanup();
    expect(() => renderToStaticMarkup(<Consumer />)).toThrow(
      'Layout context requires a matching layout or Shell',
    );
    const other = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        render: function useOtherContext() {
          return 'other';
        },
      })
      .withLayout({
        shell: {
          render: (_props, { children }) => <>{children}</>,
        },
      });

    expect(() =>
      renderToStaticMarkup(
        <other.Shell>
          <Consumer />
        </other.Shell>,
      ),
    ).toThrow('Layout context requires a matching layout or Shell');
  });
});

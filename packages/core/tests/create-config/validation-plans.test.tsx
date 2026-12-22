import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  componentSlot,
  createDefinedResourceLayout,
  defineComposableComponent,
  defineResourceLayout,
} from '../../src';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

it('reads component slots the same way on every render', () => {
  const createToolbar = defineComposableComponent({
    name: 'Toolbar',
    props: {
      actions: componentSlot({
        optional: true,
      }),
    },
  });
  const { createResourceLayout } = defineResourceLayout({
    resources: ['users'],
    options: z.object({
      actions: z.custom<() => React.JSX.Element>().optional(),
    }),
    layout: {
      composables: () => createToolbar(() => <nav />),
      props: {
        include: {
          actions: 'optional',
        },
      },
      render: (props) => {
        const Actions = (props as { actions?: () => React.JSX.Element })
          .actions;

        return <main>{Actions ? <Actions /> : 'No actions'}</main>;
      },
    },
  });
  const Users = createResourceLayout({
    resource: 'users',
    name: 'Users',
  }) as unknown as (props: {
    Actions: () => React.JSX.Element;
  }) => React.JSX.Element;

  function Create() {
    return <button>Create</button>;
  }

  const view = render(<Users Actions={Create} />);
  expect(screen.getByRole('main')).toHaveTextContent('Create');
  view.rerender(<Users Actions={Create} />);
  expect(screen.getByRole('main')).toHaveTextContent('Create');
});

it('compiles a whole-schema reusable again only when its fields change', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: z.looseObject({
      title: z.string(),
    }),
  });
  const read = factory.createReusable({
    props: {
      include: {
        options: true,
      },
    },
    fn: (props) => ({
      ...props,
    }),
  }) as (props: Record<string, unknown>) => unknown;

  expect(
    read({
      title: 'Users',
    }),
  ).toEqual({
    title: 'Users',
  });
  expect(
    read({
      title: 'People',
      note: 'New',
    }),
  ).toEqual({
    title: 'People',
    note: 'New',
  });
  expect(
    read({
      title: 'Teams',
    }),
  ).toEqual({
    title: 'Teams',
  });
});

it('reports a shell preset conflict once across renders', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const createHeading = defineComposableComponent({
    name: 'Heading',
    props: {
      title: z.string(),
    },
  });
  const { Shell } = defineResourceLayout.withLayout({
    resources: ['users'],
    options: {
      title: z.string().min(3),
    },
    shell: {
      name: 'AppShell',
      composables: () => createHeading(({ title }) => <h1>{title}</h1>),
      props: {
        include: {
          title: {
            required: true,
            suppliedVia: 'component',
          },
        },
      },
      render: ({ title }, { composables }) => (
        <composables.Heading title={title} />
      ),
    },
    layout: {
      render: () => <p>Page</p>,
    },
  });
  const view = render(<Shell title='Users'>Content</Shell>);
  view.rerender(<Shell title='People'>Content</Shell>);

  expect(screen.getByRole('heading')).toHaveTextContent('People');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledWith(
    expect.stringContaining('[AppShell]: Option "title"'),
  );
});

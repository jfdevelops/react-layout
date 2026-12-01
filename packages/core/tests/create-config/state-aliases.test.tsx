import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import { createDefinedResourceLayout } from '../../src';

afterEach(cleanup);

it('renames a derived state with the identical render function and composables', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: {
      title: z.string(),
    },
  });
  const frame = factory.createRenderState({
    state: 'Frame',
    props: {
      include: {
        title: true,
      },
    },
    render: ({ title, children }, { state }) => (
      <main>
        <h1>{title}</h1>
        <p>{state}</p>
        {children}
      </main>
    ),
  });
  const defaultState = frame.createRenderState({
    render: (props, { composables }) => <composables.Ref {...props} />,
  });
  const detail = defaultState.as({
    state: 'Detail',
    displayName: 'DetailRender',
  });
  expect(detail.Detail.render).toBe(defaultState.default.render);
  expect(detail.Detail.composables).toBe(defaultState.default.composables);
  expect(Object.keys(detail)).toEqual(['Detail']);
  const Users = factory
    .defineResourceLayout({
      render: {
        ...frame,
        ...defaultState,
        ...detail,
      },
    })
    .createResourceLayout({
      resource: 'users',
      title: 'Users',
    });
  expectTypeOf(Users.Frame.displayName).toEqualTypeOf<'UsersLayout.Frame'>();
  expectTypeOf(Users.Detail.displayName).toEqualTypeOf<'DetailRender'>();
  expect(Users.Detail.displayName).toBe('DetailRender');
  render(<Users.Detail />);
  expect(screen.getByRole('heading').textContent).toBe('Users');
  expect(screen.getByText('Detail')).toBeTruthy();
  expect(defaultState.default.state).toBe('default');
});

it('provides a typed source Ref when the alias overrides render', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
  });
  const source = factory.createRenderState({
    props: {
      custom: {
        message: z.string(),
        count: z.number().optional(),
      },
    },
    render: ({ message }) => <p>{message}</p>,
  });
  const detail = source.as({
    state: 'Detail',
    displayName: 'DetailRender',
    render: ({ message, count }, { composables: { Ref } }) => {
      expectTypeOf(message).toEqualTypeOf<string>();
      expectTypeOf(count).toEqualTypeOf<number | undefined>();

      return (
        <section>
          <Ref message={`${message} detail`} />
        </section>
      );
    },
  });
  const chained = detail.as({
    state: 'Chained',
  });
  const Users = factory
    .defineResourceLayout({
      render: {
        ...source,
        ...detail,
        ...chained,
      },
    })
    .createResourceLayout({
      resource: 'users',
    });
  expectTypeOf(Users.Detail.displayName).toEqualTypeOf<'DetailRender'>();
  expectTypeOf(
    Users.Chained.displayName,
  ).toEqualTypeOf<'UsersLayout.Chained'>();
  render(<Users.Chained message='Hello' />);
  expect(screen.getByText('Hello detail')).toBeTruthy();
  expectTypeOf(detail.props.raw().message).toEqualTypeOf<z.ZodString>();
  void (() => {
    // @ts-expect-error state is required even when render is omitted
    source.as({
      displayName: 'MissingState',
    });
    // @ts-expect-error aliases preserve required component props
    <Users.Detail />;
  });
});

it('preserves deferred rendering and alias display names', async () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
  });
  const source = factory.createRenderState.defer({
    state: 'Deferred',
    render: (_props, { state }) => <p>{state}</p>,
  });
  const alias = source.as({
    state: 'Detail',
    displayName: 'DeferredDetail',
  });
  const Users = factory
    .defineResourceLayout({
      render: {
        default: () => <></>,
        ...alias,
      },
    })
    .createResourceLayout({
      resource: 'users',
    });
  expect(Users.Detail.displayName).toBe('DeferredDetail');
  render(<Users.Detail />);
  expect(await screen.findByText('Detail')).toBeTruthy();
});

it('renames lazy-derived states without eagerly loading their source', async () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
  });
  const source = factory.createRenderState({
    state: 'Source',
    props: {
      custom: {
        message: z.string(),
      },
    },
    render: ({ message }, { state }) => (
      <p>
        {state}: {message}
      </p>
    ),
  });
  let loads = 0;
  const lazy = factory.createRenderState.lazy(async () => {
    loads++;

    return {
      source,
    };
  });
  const derived = factory.createRenderState.fromState({
    ref: lazy,
    render: (props, { composables }) => <composables.Ref {...props} />,
  });
  const detail = derived.as({
    state: 'Detail',
    displayName: 'LazyDetail',
  });
  const chain = detail.as({
    state: 'Chain',
  });
  expect(loads).toBe(0);
  const Users = factory
    .defineResourceLayout({
      render: {
        ...derived,
        ...detail,
        ...chain,
      },
    })
    .createResourceLayout({
      resource: 'users',
    });
  expect(Users.Detail.displayName).toBe('LazyDetail');
  render(<Users.Chain message='Lazy' />);
  expect(await screen.findByText('Chain: Lazy')).toBeTruthy();
  expect(loads).toBe(1);
  expect(detail.props.raw().message).toBe(source.props.raw().message);
});

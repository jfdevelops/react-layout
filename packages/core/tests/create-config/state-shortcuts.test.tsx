import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, expectTypeOf, it } from 'vitest';
import { z } from 'zod';
import {
  createDefinedResourceLayout,
  defineComposableComponent,
  type InPropsOptions,
} from '../../src';

afterEach(cleanup);

it('derives chained states without adding helpers to the spread render map', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: {
      title: z.string(),
      description: z.string().optional(),
    },
    props: {
      include: {
        title: 'optional',
      },
      custom: {
        shared: z.number().optional(),
      },
    },
  });
  const frame = factory.createRenderState({
    state: 'Frame',
    props: {
      custom: {
        message: z.string(),
      },
    },
    render: ({ title, message }) => (
      <h1>
        {title}: {message}
      </h1>
    ),
  });
  const first = frame.createRenderState({
    state: 'First',
    render: (_props, { composables }) => <composables.Ref message='First' />,
  });
  const final = first.createRenderState({
    render: (_props, { composables }) => <composables.Ref />,
  });
  expect(Object.keys(frame)).toEqual(['Frame']);
  expect(Object.keys(final)).toEqual(['default']);
  expectTypeOf(factory.options.raw().title).toEqualTypeOf<z.ZodString>();
  expectTypeOf(frame.props.raw().message).toEqualTypeOf<z.ZodString>();
  expectTypeOf(frame.props.raw().shared).toEqualTypeOf<
    z.ZodOptional<z.ZodNumber>
  >();
  const optionalTitle = frame.props
    .raw()
    .title['~standard'].validate(undefined);
  expect(optionalTitle).toEqual({
    value: undefined,
  });
  expect(factory.options.pick('title').raw()).toEqual({
    title: factory.options.raw().title,
  });
  const definition = factory.defineResourceLayout({
    render: {
      ...frame,
      ...first,
      ...final,
    },
  });
  const Users = definition.createResourceLayout({
    resource: 'users',
    title: 'Users',
  });
  render(<Users message='Hello' />);
  expect(screen.getByRole('heading').textContent).toBe('Users: First');
});

it('includes every option while preserving schema optionality', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: {
      title: z.string(),
      count: z.number().optional(),
    },
  });
  const state = factory.createRenderState({
    props: {
      include: 'all',
    },
    render: ({ title, count }) => (
      <p>
        {title} {count ?? 'none'}
      </p>
    ),
  });
  expectTypeOf(state.options.raw().count).toEqualTypeOf<
    z.ZodOptional<z.ZodNumber>
  >();
  expect(Object.keys(state.props.raw()).sort()).toEqual([
    'children',
    'count',
    'title',
  ]);
  const derived = state.createRenderState({
    state: 'Derived',
    props: {
      include: 'all',
    },
    render: ({ title }, { composables }) => <composables.Ref title={title} />,
  });
  const definition = factory.defineResourceLayout({
    render: {
      ...state,
      ...derived,
    },
  });
  const Users = definition.createResourceLayout({
    resource: 'users',
    title: 'All',
  });
  render(<Users />);
  expect(screen.getByText('All none')).toBeTruthy();
});

it('exposes resolved schemas for derived overrides and deferred sources', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
  });
  const source = factory.createRenderState.defer({
    state: 'Source',
    props: {
      custom: {
        message: z.string(),
        count: z.number().optional(),
      },
    },
    render: ({ message }) => <p>{message}</p>,
  });
  const derived = source.createRenderState({
    props: {
      custom: {
        message: z.number(),
      },
    },
    render: ({ message }, { composables }) => (
      <composables.Ref message={String(message)} />
    ),
  });
  expectTypeOf(derived.props.raw().message).toEqualTypeOf<z.ZodNumber>();
  expect(derived.props.raw().message['~standard'].validate(3)).toEqual({
    value: 3,
  });
  expect(Object.keys(derived.props.raw()).sort()).toEqual([
    'children',
    'count',
    'message',
  ]);
});

it('keeps lazy schema metadata accurate after preloading', async () => {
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
    render: ({ message }) => <p>{message}</p>,
  });
  const lazy = factory.createRenderState.lazy(async () => ({
    source,
  }));
  const derived = factory.createRenderState.fromState({
    ref: lazy,
    render: (_props, { composables }) => <composables.Ref message='Lazy' />,
  });
  expect(() => derived.props.raw()).toThrow('Preload');
  await derived.default.preload();
  expect(derived.props.raw().message).toBe(source.props.raw().message);
  const definition = factory.defineResourceLayout({
    render: {
      ...derived,
    },
  });
  const Users = definition.createResourceLayout({
    resource: 'users',
  });
  render(<Users message='Hello' />);
  expect(await screen.findByText('Lazy')).toBeTruthy();
  expect(derived.props.raw().message).toBe(source.props.raw().message);
});

it('enumerates object schemas and refuses opaque schema enumeration', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: z.object({
      title: z.string(),
      count: z.number().optional(),
    }),
  });
  expect(Object.keys(factory.options.raw())).toEqual(['title', 'count']);
  const state = factory.createRenderState({
    props: {
      include: 'all',
    },
    render: () => <p />,
  });
  expect(state.props.raw().title['~standard'].validate('Title')).toEqual({
    value: 'Title',
  });
  const opaque = {
    '~standard': {
      version: 1 as const,
      vendor: 'opaque',
      validate: (value: unknown) => ({
        value: value as { title: string },
      }),
    },
  };
  const hidden = createDefinedResourceLayout({
    resources: ['users'],
    options: opaque,
  });
  expect(() => hidden.options.raw()).toThrow('Cannot enumerate');
  expect(() =>
    hidden.createRenderState({
      props: {
        include: 'all',
      },
      render: () => <p />,
    }),
  ).toThrow('Cannot enumerate');
});

it('includes shared and state-local preset schemas and callback options', () => {
  const Shared = defineComposableComponent({
    name: 'Shared',
    props: {
      sharedLabel: z.string(),
    },
  })(() => <></>);
  const Local = defineComposableComponent({
    name: 'Local',
    props: {
      localLabel: z.string().optional(),
    },
  })(() => <></>);
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: ({ resource }: InPropsOptions<readonly ['users'], string>) => ({
      resource,
    }),
    composables: () => Shared,
    props: {
      include: {
        sharedLabel: 'optional',
      },
    },
  });
  expect(factory.options.raw().resource['~standard'].validate('users')).toEqual(
    {
      value: 'users',
    },
  );
  expect(
    factory.props.raw().sharedLabel['~standard'].validate(undefined),
  ).toEqual({
    value: undefined,
  });
  const state = factory.createRenderState({
    props: {
      include: 'all',
    },
    composables: () => Local,
    render: ({ sharedLabel, localLabel, resource }) => (
      <p>
        {resource}: {sharedLabel} {localLabel}
      </p>
    ),
  });
  expectTypeOf(state.props.raw().sharedLabel).toEqualTypeOf<z.ZodString>();
  expectTypeOf(state.props.raw().localLabel).toEqualTypeOf<
    z.ZodOptional<z.ZodString>
  >();
  expect(Object.keys(state.props.raw()).sort()).toEqual([
    'children',
    'localLabel',
    'resource',
    'sharedLabel',
  ]);
  const Users = factory
    .defineResourceLayout({
      render: {
        ...state,
      },
    })
    .createResourceLayout({
      resource: 'users',
      sharedLabel: 'Shared',
    });
  render(<Users />);
  expect(screen.getByText('users: Shared')).toBeTruthy();
});

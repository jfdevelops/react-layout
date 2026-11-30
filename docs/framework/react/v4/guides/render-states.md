---
title: Add render states
description: Declare Loading, Error and custom states, write them in their own files, reuse and derive them, and handle render errors.
order: 30
---

A state is a named variant of a page, such as `<UsersPage.Loading />`. This guide shows how to write states, share them and handle errors. [Render states](../concepts/states.md) explains what a state is.

In this guide you will:

- declare states inline and in their own files
- handle render errors with an `Error` state
- reuse one state inside another
- derive a state from an existing one
- share chrome across states
- defer or lazy-load a state

## Declare states inline

Set `layout.render` to an object. `default` is required and becomes the page. Every other key gets its own props and composables.

```tsx example=v4/render-states.tsx
import { z } from 'zod';
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
  },
  layout: {
    render: {
      default: {
        props: {
          include: {
            title: true,
          },
        },
        render: ({ title }) => <h1>{title}</h1>,
      },
      Loading: () => <p>Loading users…</p>,
      Error: {
        props: {
          custom: {
            error: z.instanceof(Error),
          },
        },
        render: ({ error }) => <p>{error.message}</p>,
      },
      NotFound: () => <p>Users not found.</p>,
    },
  },
});

const Users = createResourceLayout({
  resource: 'users',
  name: 'Users',
  title: 'Users',
});

export function UsersScreen() {
  return (
    <>
      <Users />
      <Users.Loading />
      <Users.NotFound />
    </>
  );
}
```

Each state declares its own `props`. `Loading` and `NotFound` above declare none, so `<Users.Loading />` takes no values. The state names `default`, `Loading`, `Error` and `NotFound` are suggested by the editor, and you can add your own.

## Write a state in its own file

A shared factory returns `createRenderState`. It builds a state that imports only the factory, so a state can live in its own file. Spread the result into a render map.

```tsx example=v4/split-definitions.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { createRenderState, defineResourceLayout } = createDefinedResourceLayout(
  {
    resources: ['users'],
    options: {
      title: z.string(),
    },
    composables: (create) => ({
      Layout: create({
        name: 'PageLayout',
      }),
    }),
  },
);

export const Loading = createRenderState({
  state: 'Loading',
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }) => <p>Loading {title}…</p>,
});

export const usersLayout = defineResourceLayout({
  render: {
    default: () => <p>Users</p>,
    ...Loading,
  },
});
```

A callback receives the state's props first and a context second. The context holds `composables`, `resources` (with `resources.current`) and `state`, the name of the state being rendered.

## Handle render errors

When the layout declares an `Error` state, the default state renders inside an error boundary. A failure while it renders shows the `Error` state, which receives an `error` and a `retry` function. Declare `error` in the state's `props.custom` to type it. `retry` is in the render context and renders the page again.

```tsx example=v4/guides/error-state.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createRenderState, defineResourceLayout } = createDefinedResourceLayout(
  {
    resources: ['reports'],
  },
);

// A shared Error state: `error` is the wrapped failure and `retry` renders again.
const ErrorState = createRenderState({
  state: 'Error',
  props: {
    custom: {
      error: z.instanceof(Error),
    },
  },
  render: ({ error }, { retry }) => (
    <div role='alert'>
      <p>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </div>
  ),
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => {
      throw new Error('The report data is missing');
    },
    ...ErrorState,
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});
```

For a render failure, `error` is a `ResourceRenderError` and the original error is its `cause`. Failures inside other named states, such as `Loading`, are not caught by the `Error` state. See [Render states](../concepts/states.md#errors).

## Use one state inside another

A created state is also a composable. Call `asComposable` to choose which props it inherits from the state that contains it.

```tsx example=v4/state-composables.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users'],
});

export const layout = factory.defineResourceLayout({
  composables: (_create, states) => ({
    Message: states.Message.asComposable({
      props: {
        include: {
          message: true,
        },
      },
    }),
    ExplicitMessage: states.Message,
  }),
  render: {
    default: {
      props: {
        custom: {
          message: z.string(),
        },
      },
      render: (_props, { composables }) => (
        <>
          <composables.Message />
          <composables.ExplicitMessage message='Explicit value' />
        </>
      ),
    },
    Message: {
      props: {
        custom: {
          message: z.string(),
        },
      },
      render: ({ message }) => <p>{message}</p>,
    },
  },
});
```

How inheritance works:

- `states.Message` is already a composable. `asComposable({ props: { include } })` chooses which props come from the containing state.
- With no `include`, nothing is inherited. Required props you did not inherit must be passed in JSX, and explicit JSX values win over inherited ones.
- References resolve when rendered, so they keep the current resource, hooks and any deferred or lazy loading.
- On a shared factory's `defineResourceLayout` the callback is the flat `composables` property. On the unbound function it is `layout.composables`.

> **Tip:** Declare the references in the layout-level `composables` callback. That avoids a TypeScript limitation with callback return inference inside reverse-mapped state entries. If a state needs `create` or its own dependencies, declare its composables with `createRenderState` instead.

## Derive a state

`createRenderState.fromState` reuses another state's prop contract and renders it through `composables.Ref`.

```tsx example=v4/derived-states.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { createRenderState } = createDefinedResourceLayout({
  resources: ['users'],
});

const Message = createRenderState({
  state: 'Message',
  props: {
    custom: {
      message: z.string(),
    },
  },
  render: ({ message }) => <p>{message}</p>,
});

export const Notice = createRenderState.fromState({
  ref: Message,
  state: 'Notice',
  props: {
    custom: {
      heading: z.string(),
    },
  },
  render: ({ heading }, { composables, resources }) => (
    <section>
      <h2>
        {heading} — {resources.current}
      </h2>
      <composables.Ref />
    </section>
  ),
});
```

| Option | Effect |
| --- | --- |
| no `include` | Inherit every source prop, keeping validation, optionality and where it is supplied. |
| `include: {…}` | Inherit a subset. `{}` inherits none. Excluded required props must be given to `Ref`. |
| `custom` | Add validators. Replacing an inherited key gives the new state its own validator. |
| `composables` | Add components to the new state. The name `Ref` is reserved. |
| `lazy: true` | Defer only `composables.Ref` through `React.lazy`. Defaults to `false`. |

Eager, deferred and lazy references all work, including further `fromState` derivation. The source renders with its original composables.

## Share chrome across states

A state used through `asComposable()` sees the state that called it, so one shared state can render `Loading`, `Error` and the default page differently. The second argument of its render callback has `state`.

Inline render maps know all their state names. Independent `createRenderState` definitions type the calling state as `string`, because anything may call them. When you create a shared state before its layout, bind the calling-state union with `createRenderState.forStates(...)`.

```tsx example=v4/guides/for-states.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users'],
  composables: (create) => ({
    Frame: create({
      name: 'Frame',
      wrapWith: 'section',
    }),
  }),
});

// Bind the states that may call the shared frame.
const createState = factory.createRenderState.forStates(
  'default',
  'Loading',
  'NotFound',
);

const Frame = createState({
  state: 'Frame',
  render: ({ children }, { composables, state }) => (
    <composables.Frame>
      {state === 'Loading' ? <p>Loading…</p> : children}
    </composables.Frame>
  ),
});

const Users = createState({
  state: 'default',
  composables: () => ({
    Page: Frame.asComposable(),
  }),
  render: (_props, { composables }) => (
    <composables.Page>
      <h1>Users</h1>
    </composables.Page>
  ),
});

const Loading = createState({
  state: 'Loading',
  composables: () => ({
    Page: Frame.asComposable(),
  }),
  render: (_props, { composables }) => <composables.Page />,
});

export const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...Users,
    ...Loading,
  },
});
```

Lazy defaults created with `defineLazyDefaults.createRenderState` also receive their literal `'Loading'` or `'Error'` state in context, so they can reuse the same shared state.

> **Warning:** Mounting another layout or a named state directly starts that component's own state context. It does not inherit the caller's.

## Defer or lazy-load a state

- `createRenderState.defer(...)` renders a state inside a Suspense boundary through `React.lazy`. It does not create a separate JavaScript chunk.
- `createRenderState.lazy(() => import('./audit-state'))` makes a real code-split state. The module must have exactly one named export created by `createRenderState`. See [Load pages and states lazily](./lazy-loading.md).

## Next steps

- [Use composables and presets](./composables-and-presets.md)
- [Load pages and states lazily](./lazy-loading.md) covers lazy `Loading` and `Error` defaults
- [Inspect layouts during development](./develop-and-debug.md) previews a state on a mounted page

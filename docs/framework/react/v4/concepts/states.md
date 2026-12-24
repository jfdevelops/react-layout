---
title: Render states
description: What a render state is, what its render callback receives, and how errors, deferred and lazy states fit in.
order: 30
---

A render state is a named variant of a page. This page explains what a state is and how it relates to the page that owns it. [Add render states](../guides/render-states.md) shows how to write them.

## States are components

A page always has a `default` state, which is the page itself. Every other state becomes a component attached to the page, so a layout with `Loading` and `NotFound` states gives you `<UsersPage />`, `<UsersPage.Loading />` and `<UsersPage.NotFound />`. With `namespace: true` the page is an object instead, and the default component is `UsersPage.Root`.

`Loading`, `Error` and `NotFound` are suggested names, and any other name works. These names are reserved because they would collide with members of a component: `asComposable`, `displayName`, `makeComposable`, `name`, `props` and `resource`, plus the members every function has, such as `call` and `length`. `Root` is also reserved when `namespace` is on. Using one throws a `LayoutConfigurationError`. A state made with `createRenderState` also cannot be named `as`, `options` or `createRenderState`, which it uses for its own helpers. That is checked when the state is created.

Each state has its own prop contract, merged over the layout's. A state keeps its props separate from the default component's, so `<UsersPage.Loading />` needs only what the `Loading` state declares.

## What a render callback receives

Every render callback gets the state's props first and a context second.

| Context member | Holds |
| --- | --- |
| `composables` | The composables for this page, resolved for its resource. |
| `resources` | The resources accessor. `resources.current` is the page's resource. |
| `state` | The name of the state being rendered. |
| `name` | The page's display name. |
| `retry` | A function that renders again. Present when the state renders as an error fallback. |

Props also include `children`, which is optional unless you declare otherwise.

```tsx example=v4/concepts/states.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    composables: (create) => ({
      Frame: create({
        name: 'Frame',
        wrapWith: 'section',
      }),
    }),
    render: {
      default: {
        props: {
          include: {
            title: true,
          },
        },
        render: ({ title }, { composables, resources }) => (
          <composables.Frame>
            <h1>{title}</h1>
            <p>Showing {resources.current}</p>
          </composables.Frame>
        ),
      },
      Loading: (_props, { composables, state }) => (
        <composables.Frame>
          <p>Rendering the {state} state</p>
        </composables.Frame>
      ),
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export function UsersRoute({ isLoading }: { isLoading: boolean }) {
  return isLoading ? <UsersPage.Loading /> : <UsersPage />;
}
```

## Inline and created states

You can write states inline in `layout.render`, or write each with `createRenderState` from a shared factory and spread it into the map. A created state is a fragment, `{ [state]: definition }`, so a state can live in its own file and import only the factory.

A created state also carries `as`, `createRenderState`, `options` and `props`. They are not enumerable, so spreading a state adds only its entry. `options` and `props` return its schemas. See [Reuse the schemas of a factory or state](../guides/props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).

A created state can also be used as a composable inside another state. It renders with the state that called it, so `context.state` names the caller. A state that is mounted directly, such as `<UsersPage.Loading />`, starts its own context and does not inherit the caller's.

## Deferred, lazy and derived states

- A deferred state, from `createRenderState.defer`, suspends while it renders.
- A lazy state, from `createRenderState.lazy`, loads its code the first time it renders.
- A [derived state](../guides/render-states.md#derive-a-state), from `createRenderState.fromState` or by calling `createRenderState` on a created state, reuses another state's prop contract and renders it as `composables.Ref`.
- An [alias](../guides/render-states.md#reuse-a-state-under-another-name), from `.as({ state })`, renders an existing state under another name, with an optional `displayName`.

See [Add render states](../guides/render-states.md) and [Load pages and states lazily](../guides/lazy-loading.md).

## Errors

When a layout declares an `Error` state, the default state renders inside an error boundary. A failure while it renders shows the `Error` state instead. The `Error` state receives:

- an `error` prop, which is a `ResourceRenderError` whose `cause` is the original error, or a `ResourceModuleLoadError` when a lazy module failed to load;
- `retry` in its render context, which clears the error and renders again.

Declare the `error` prop in the state's `props.custom` so TypeScript knows it, as the example below does with `z.instanceof(Error)`.

```tsx example=v4/concepts/error-state.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['reports'],
  layout: {
    render: {
      default: () => {
        throw new Error('The report data is missing');
      },
      Error: {
        props: {
          custom: {
            error: z.instanceof(Error),
          },
        },
        render: ({ error }, { retry }) => (
          <div role='alert'>
            <p>{error.message}</p>
            <p>{String(error.cause)}</p>
            <button type='button' onClick={retry}>
              Try again
            </button>
          </div>
        ),
      },
    },
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});
```

The boundary covers the default state and states created with `defer` or `lazy`. A failure inside a plain named state such as `<ReportsPage.Loading />` is not caught by the layout's `Error` state. To cover one, list it in `errorStates`, which [gives it an error state](../guides/render-states.md#give-a-group-of-states-its-own-error-state). Without an error state, a render error propagates to the nearest boundary in your application.

## Next steps

- [Add render states](../guides/render-states.md) shows how to write, share and derive states.
- [Load pages and states lazily](../guides/lazy-loading.md) covers `Loading` and `Error` for lazy code.
- [ResourceRenderError](../errors/resource-render.md) and [ResourceModuleLoadError](../errors/resource-module-load.md) describe the error values.

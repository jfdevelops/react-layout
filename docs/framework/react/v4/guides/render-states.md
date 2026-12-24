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
- derive a state from an existing one or reuse it under another name
- include every option in a state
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

A created state also has `as`, `createRenderState`, `options`, `props` and `asComposable`. They are not enumerable, so spreading a state adds only its entry. A state made with `createRenderState` therefore cannot be named `as`, `options`, `props`, `createRenderState` or `asComposable`, and creating one throws a `LayoutConfigurationError`.

## Handle render errors

When the layout declares an `Error` state, the default state and deferred and lazy states render inside an error boundary. A failure while one of them renders shows the `Error` state, which receives an `error` and a `retry` function. Declare `error` in the state's `props.custom` to type it. `retry` is in the render context and renders the page again.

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

For a render failure, `error` is a `ResourceRenderError` and the original error is its `cause`. The `Error` state does not catch failures inside a plain named state, such as `Loading`. To cover one, or to choose a different error state, list it in `errorStates`, as the next section shows. See [Render states](../concepts/states.md#errors).

### Give a group of states its own error state

`errorStates` names the state to show when another state fails to render. Its keys are the states that can fail, and its values are the states that replace them. Both must be states of the same layout, and a value cannot be `default` or the state's own name. Added in 4.8.0.

```tsx example=v4/guides/error-states.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

// Stands in for the not-found signal your router throws.
class NotFoundSignal extends Error {}

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>All reports</p>,
    Error: () => <p role='alert'>The reports failed.</p>,
    Detail: () => <p>One report</p>,
    DetailLoading: () => <p>Loading the report…</p>,
    DetailError: (_props, { retry }) => (
      <div role='alert'>
        <p>The report failed.</p>
        <button type='button' onClick={retry}>
          Try again
        </button>
      </div>
    ),
  },
  // A failure in one of these states shows DetailError.
  errorStates: {
    Detail: 'DetailError',
    DetailLoading: 'DetailError',
  },
  // The router handles its own signals.
  rethrow: (error) => error instanceof NotFoundSignal,
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});
```

- A listed state shows its own error state instead of `Error`. Any state can be a key, including `default`, deferred and lazy states.
- For a lazy state, the listed state also shows when its code fails to load. That failure goes to `onLazyError`, not `onRenderError`.
- The error state receives the same `error` prop and `retry` function as `Error`.
- An error state can have an error state of its own. A chain that leads back to itself throws a `LayoutConfigurationError` when you create a page.

Some routers throw a value during render to redirect or to show a not-found page. An error boundary catches that value like any other, so the router never sees it. Return `true` for it from `rethrow`, and it continues to the nearest boundary outside the layout without being reported to `onRenderError`. `rethrow` also applies to failures the `Error` state covers. It is not called for a load failure that a lazy state's own error state or lazy `Error` default handles.

> **Note:** An error state stays on screen until `retry` runs or the component remounts. If a route parameter changes without remounting the page, give the page a `key` made from that parameter.

### Report render errors

When an `Error` state, or a state listed in `errorStates`, handles a failure, the error does not reach your app's own error boundary. Pass `onRenderError` to `createDefinedResourceLayout` to send those failures to your error reporting.

```tsx example=v4/guides/render-error-reporting.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
  onRenderError: (error, { componentStack }) => {
    navigator.sendBeacon(
      '/api/errors',
      JSON.stringify({
        resource: error.resource,
        state: error.state,
        cause: String(error.cause),
        componentStack,
      }),
    );
  },
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <h1>Reports</h1>,
    Error: () => <p role='alert'>The report could not be shown.</p>,
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});
```

- It runs each time one of these states handles a render failure, including one that happens again after `retry`.
- `error` is a `ResourceRenderError` with the `resource`, the `state` and the original error as its `cause`.
- `componentStack` is React's component stack, or `undefined` when React does not provide one.
- It does not change what your users see. If it throws, the library logs what it threw with `console.error`.
- Errors that no state handles, and values passed on by `rethrow`, still go to your app's error boundary, so report those there.
- Lazy load failures go to [`onLazyError`](./lazy-loading.md#report-lazy-errors) instead.

> **Note:** On React 19, the `onCaughtError` option of `createRoot` receives every error that any error boundary catches, including these. If you already report errors there, you do not need `onRenderError`, and using both reports the same failure twice.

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

Call `createRenderState` on a created state to derive a new state with that state as its source. It takes the same definition as `createRenderState.fromState`, without `ref`. Both render the source as `composables.Ref`, inherit its props when you leave out `include`, and accept their own validators and composables. `state` defaults to `'default'`. A derived state has the same shortcut, so derivations chain. Added in 4.4.0.

```tsx example=v4/guides/state-shortcuts.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
    description: z.string().optional(),
  },
});

export const frame = factory.createRenderState({
  state: 'Frame',
  props: {
    include: 'all',
    custom: {
      message: z.string().optional(),
    },
  },
  render: ({ title, description, message, children }) => (
    <main>
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
      {message ? <p>{message}</p> : null}
      {children}
    </main>
  ),
});

const defaultState = frame.createRenderState({
  state: 'default',
  render: (_props, { composables: { Ref } }) => <Ref />,
});

const loadingState = frame.createRenderState({
  state: 'Loading',
  render: (_props, { composables: { Ref } }) => (
    <Ref message='Loading users…' />
  ),
});

const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...defaultState,
    ...loadingState,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});
```

`fromState` does the same when you hold the source as a value, and it is the only way to derive from the value `createRenderState.lazy` returns, which has no shortcut.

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
| `include: 'all'` | Select every option, preset prop and source prop with `true`. Props the source takes on the component must then be given when the page is created. See [Include every option](#include-every-option). |
| `include: {…}` | Inherit a subset. `{}` inherits none. Excluded required props must be given to `Ref`. |
| `custom` | Add validators. Replacing an inherited key gives the new state its own validator. |
| `composables` | Add components to the new state. The name `Ref` is reserved. |
| `lazy: true` | Defer only `composables.Ref` through `React.lazy`. Defaults to `false`. |

Eager, deferred and lazy references all work, including further `fromState` derivation. The source renders with its original composables.

## Include every option

`props.include: 'all'` selects every option and every preset prop for the state, as if you wrote `true` for each. It keeps each schema's optionality. In the `frame` state of the example above, `title` must be given when the page is created and `description` may be left out. It does not make props optional. Added in 4.4.0.

It works with the factory's `createRenderState`, `createRenderState.defer`, builders from `createRenderState.forStates`, `fromState` and the derivation shortcut. A layout's, factory's or shell's `props.include` does not accept it.

The state's own `include` replaces an `'optional'` include from the factory or the layout for that state, so `'all'` makes a prop that the factory marked optional required. Use an explicit include map when the state needs fewer props or an optional one.

On a derived state, `'all'` also selects the source's custom props. That differs from leaving out `include`. Leaving it out keeps the source's rules, so a prop the source takes on the component stays on the component. `'all'` sets `true` for each one, so those props move to page creation. `include: {}` still inherits nothing.

With an `options` object schema, `'all'` needs to list its fields. See the limits in [Reuse the schemas of a factory or state](./props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).

## Reuse a state under another name

Call `.as({ state })` to render a state under another name. Without `render`, the alias uses the same render function, composables and props, and renders with its own state name in context. Added in 4.4.0.

```tsx example=v4/guides/state-aliases.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
  },
});

const defaultState = factory.createRenderState({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }, { state }) => (
    <main>
      <h1>{title}</h1>
      <p>{state}</p>
    </main>
  ),
});

// Same render function and composables, under another state name.
const detailState = defaultState.as({
  state: 'Detail',
  displayName: 'DetailRender',
});

// Wraps the source, which renders as `composables.Ref`.
const summaryState = defaultState.as({
  state: 'Summary',
  render: (props, { composables: { Ref } }) => (
    <section>
      <Ref {...props} />
    </section>
  ),
});

const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...defaultState,
    ...detailState,
    ...summaryState,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export const detailName: 'DetailRender' = Users.Detail.displayName;
```

`displayName` names the alias's state component in React DevTools, and the page's TypeScript type keeps it as a literal. Without it the name is `<page name>.<state>`. An alias of an alias does not keep the first alias's `displayName`. The source's render function is not renamed or changed.

With `render`, the alias renders the source as `composables.Ref`, with its props inherited, like `fromState`.

Without `render`, an alias keeps the source's eager, deferred or lazy loading, and an alias of a lazy-derived state does not load its source until the alias renders. With `render`, the alias is an eager state and only its `Ref` is deferred, as with `fromState`. Aliases have `as`, `createRenderState`, `options` and `props` too.

Use `.as()` to change the state name, the display name or the rendering. To change the included props, add validators or add composables, derive with `createRenderState` or `fromState` instead. Only `.as()` accepts `displayName`.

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
- `createRenderState.lazy(() => import('./audit-state'))` makes a real code-split state. The module must have exactly one named export created by `createRenderState`. See [Load pages and states lazily](./lazy-loading.md). The value it returns has no `as`, `createRenderState`, `options` or `props`. Derive a state from it with `createRenderState.fromState`.

## Next steps

- [Use composables and presets](./composables-and-presets.md)
- [Add props and validate them](./props-and-validation.md#reuse-the-schemas-of-a-factory-or-state) reads a state's schemas
- [Load pages and states lazily](./lazy-loading.md) covers lazy `Loading` and `Error` defaults
- [Inspect layouts during development](./develop-and-debug.md) previews a state on a mounted page

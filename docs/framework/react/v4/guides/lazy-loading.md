---
title: Load pages and states lazily
description: Code-split whole pages, single states and scoped content, with shared defaults, typed errors, retry and preloading.
order: 100
---

Lazy entry points split your bundle by loading a module the first time it is needed. Every one takes a load function and an optional fallback, shares one cached import, and reports a `status`. They need a shared factory from `createDefinedResourceLayout`. [Render states](../concepts/states.md) explains how `Loading` and `Error` fit in.

In this guide you will:

- load a whole page lazily and preload it from a route
- set shared `Loading` and `Error` defaults
- handle typed lazy errors and retry
- report lazy errors
- load one state lazily
- split scoped content

## Load a page lazily

Declare shared defaults once, then create lazy pages with the factory's `defineResourceLayout.lazy`.

```tsx example=v4/lazy-loading.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineLazyDefaults, defineResourceLayout } =
  createDefinedResourceLayout({
    resources: ['appointments', 'availability'],
  });

defineLazyDefaults({
  Loading: ({ resource }) => <p>Loading {resource}…</p>,
  Error: ({ error, retry }) => (
    <div role='alert'>
      <p>{error.message}</p>
      <button onClick={retry}>Retry</button>
    </div>
  ),
});

export const Appointments = defineResourceLayout.lazy({
  resource: 'appointments',
  load: () => import('./appointments-layout'),
  fallback: <p>Downloading appointments…</p>,
});

export function preloadAppointments() {
  return Appointments.preload();
}
```

The loaded module is `appointments-layout`, which has one named export, the page.

```tsx example=v4/appointments-layout.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
});

export const appointmentsLayout = defineResourceLayout({
  render: () => <p>Appointments</p>,
}).createResourceLayout({
  resource: 'appointments',
  name: 'Appointments',
});
```

The module must export exactly one component that the library created. A namespace object with `Root` counts as one. A lazy page's `resource` is a typed path, so nested resources such as `admin.users.detail` work, and states such as `<Appointments.NotFound />` keep working through the lazy page.

- `status` is `unresolved`, `loading`, `resolved` or `error`.
- `preload()` imports the same module rendering uses. Call it from a route loader or a hover handler.
- Once the module is loaded, new members render synchronously, so a router that swaps `<Page.Loading />` for `<Page />` does not flash the loading fallback again.
- A retry clears the module and member caches so the next attempt imports again.

## Set shared defaults

`defineLazyDefaults({ Loading, Error })` sets the fallbacks every lazy page uses. `Loading` receives `{ resource }`. `Error` receives `{ error, retry, resource }`.

Call it before you create any lazy page. Calling it for the first time after a lazy page exists throws a `LayoutConfigurationError` in every build. A repeated call throws in production, and in development it replaces the defaults, so hot reloading works.

A loading fallback is chosen in this order: an explicit `fallback` on the lazy page, including `null`; the layout's own `Loading` state; the factory's default; then nothing. Per-page `states` on `lazy({ ... })` override the factory defaults.

## Handle lazy errors

A lazy `Error` receives an `error` from a closed set, narrowed by `error.code`.

| Code | Error | Extra fields |
| --- | --- | --- |
| `resourceModuleLoad` | `ResourceModuleLoadError` | `resource`, `cause` |
| `lazyResourceModuleShape` | `LazyResourceModuleShapeError` | `resource`, `received` |
| `lazyResourceStateNotFound` | `LazyResourceStateNotFoundError` | `resource`, `state` |

A failed import includes the cause's name and message, and development builds log the original cause once for each attempt. The shape and missing-state errors extend `LayoutConfigurationError`. `isLazyResourceError(value)` narrows a caught value to the union. `typeof defineLazyDefaults.errors` is the same union as a type, and `defineLazyDefaults.errors` is `undefined` at runtime.

`defineLazyDefaults.createRenderState` makes a default with its own props and composables. Its `state` is `'Loading'` or `'Error'`. An `Error` render can be one callback, or an object with a handler for each code plus a `fallback`. A code with no handler and no fallback rethrows.

```tsx example=v4/guides/lazy-errors.tsx
import {
  createDefinedResourceLayout,
  isLazyResourceError,
} from '@jfdevelops/react-layout';

const { defineLazyDefaults } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
});

// Handle each failure on its own, with a fallback for the rest.
const LazyError = defineLazyDefaults.createRenderState({
  state: 'Error',
  render: {
    resourceModuleLoad: ({ error, retry }) => (
      <div role='alert'>
        <p>Could not download {error.resource}. Check your connection.</p>
        <button type='button' onClick={retry}>
          Try again
        </button>
      </div>
    ),
    fallback: ({ error }) => <p role='alert'>{error.message}</p>,
  },
});

const LazyLoading = defineLazyDefaults.createRenderState({
  state: 'Loading',
  render: ({ resource }) => <p>Loading {resource}…</p>,
});

defineLazyDefaults({
  Loading: LazyLoading,
  Error: LazyError,
});

// Narrow an error you caught yourself.
export function describeError(error: unknown) {
  if (isLazyResourceError(error)) {
    return error.code;
  }

  return 'unknown';
}

// The union of lazy errors, usable as a type.
export type LazyError = typeof defineLazyDefaults.errors;
```

> **Warning:** Lazy defaults handle lazy failures only. A page's render errors go to its `Error` state if it has one. See [Render states](../concepts/states.md#errors).

## Report lazy errors

When an `Error` component handles a lazy failure, the error does not reach your app's own error boundary. Pass `onLazyError` to `createDefinedResourceLayout` to send those failures to your error reporting.

```tsx example=v4/guides/lazy-error-reporting.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
  onLazyError: (error, { resource }) => {
    navigator.sendBeacon(
      '/api/errors',
      JSON.stringify({
        code: error.code,
        message: error.message,
        resource,
      }),
    );
  },
});

export const Appointments = defineResourceLayout.lazy({
  resource: 'appointments',
  load: () => import('../appointments-layout'),
});
```

It covers lazy pages, states and scoped content created from that factory, in development and production.

- It runs once for each failed attempt, so a retry that fails again is reported again. If a loaded page has no state with the requested name, each missing name is reported. A failure that passes through several lazy loads is reported once.
- It also runs for a failed `preload()`. The promise still rejects, so handle the rejection where you call it.
- It runs in a microtask, outside render, and does not change what your users see. If it throws, the library logs what it threw with `console.error`.
- `error` is one of the lazy errors in the table above. For a failed import, `error.cause` is the original error.
- `resource` is `undefined` when you preload a lazy state before any layout uses it. When several layouts share a lazy state, it is the resource of the last one created before the first load started, and a retry keeps it.

Render errors are not lazy errors, so they are not reported here. Use [`onRenderError`](./render-states.md#report-render-errors) for render failures that a layout's error state handles.

## Load one state lazily

`createRenderState.lazy(load)` creates a code-split state. Pass `{ load, fallback }` to add a fallback. The module must have exactly one named export created by `createRenderState`. A missing or ambiguous export throws a `LazyResourceModuleShapeError`, whose `received` is the number of matching exports.

```tsx example=v4/guides/lazy-state.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { createRenderState, defineResourceLayout } = createDefinedResourceLayout(
  {
    resources: ['users'],
  },
);

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <h1>Users</h1>,
    Loading: () => <p>Loading…</p>,
    // The Audit state's code is downloaded the first time it renders.
    Audit: createRenderState.lazy({
      load: () => import('./lazy-state-audit'),
      fallback: <p>Downloading the audit log…</p>,
    }),
  },
});

export const Users = createResourceLayout({
  resource: 'users',
});

export function AuditRoute() {
  return <Users.Audit label='Audit log' />;
}
```

```tsx example=v4/guides/lazy-state-audit.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createRenderState } = createDefinedResourceLayout({
  resources: ['users'],
});

// A lazy state module exports exactly one state created by createRenderState.
export const auditState = createRenderState({
  state: 'Audit',
  props: {
    custom: {
      label: z.string(),
    },
  },
  render: ({ label }) => <p>{label}</p>,
});
```

While the state loads, its `fallback` shows. Without one, the layout's `Loading` state shows, then the factory default. A failed import shows the state listed for it in [`errorStates`](./render-states.md#give-a-group-of-states-its-own-error-state), or the layout's `Error` state. When the layout has neither, it shows the factory's lazy `Error` default.

The value `createRenderState.lazy` returns has no `createRenderState`, `as`, `options` or `props`. To derive from it, use `createRenderState.fromState({ ref })`. The derived state's schemas can be read once it has loaded. See [Derive a state](./render-states.md#derive-a-state).

## Split scoped content

Keep an entry's props in one module and its markup in another, so the markup can import the layout without a circular import. Resource entries, their `components` and `createComponent` accept `lazy` in place of `render`. The two are mutually exclusive. Pass an import function, or `{ load, fallback }`.

```tsx example=v4/guides/lazy-scoped.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
  options: {
    title: z.string(),
  },
});

const { createResourceLayout } = defineResourceLayout({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title, children }) => (
    <section>
      <h1>{title}</h1>
      {children}
    </section>
  ),
});

const scope = createResourceLayout.forResources('appointments', 'availability');

// The entry keeps its props here and loads its markup on first use.
export const appointments = scope.createResourceComponents({
  resource: 'appointments',
  props: {
    defined: {
      title: 'Appointments',
    },
  },
  components: {
    Calendar: {
      lazy: {
        load: () => import('./lazy-scoped-calendar'),
        fallback: <p>Loading calendar…</p>,
      },
    },
  },
  lazy: () => import('./lazy-scoped-content'),
});
```

The imported module exports exactly one render function, component or created state.

```tsx example=v4/guides/lazy-scoped-content.tsx
export function renderAppointments() {
  return <p>Appointments</p>;
}
```

Declare the entry's props on the shell so call sites keep their types before the content loads. `context.Appointments.Calendar.preload()` imports one nested entry, and preloading an entry, a bound page or the outer component imports all its lazy content.

## Lazy proxies

Accessing a state through a lazy page needs its capitalized name, such as `Page.Loading`. React statics and Promise methods return `undefined`, and awaiting a lazy component does not treat it as a thenable.

## Next steps

- [Add render states](./render-states.md)
- [Inspect layouts during development](./develop-and-debug.md) shows lazy declarations before they load.
- [Troubleshooting](./troubleshooting.md#lazy-loading)

---
title: Build an admin area
description: Organize a small admin area across files with a shared factory, shared chrome for every state, a lazy page, a resource config and the inspector.
order: 40
---

You will build a small admin area for `users` and `settings` pages. It uses one shared factory, one piece of page chrome that every state reuses, a lazily loaded page and a router-agnostic route function. The first page you built in the [quick start](./quick-start.md) kept everything in one file. This tutorial splits it across modules the way a real application does.

## Before you start

Finish the [quick start](./quick-start.md), and [install](./installation.md) `@jfdevelops/react-layout`, Zod and `@jfdevelops/react-layout-devtools-react`. The final step mounts the inspector, and you can skip it.

The files end up like this:

```text
layout/
  base.tsx           the shared factory
  chrome.tsx         the chrome every state reuses
  default-state.tsx  the page
  loading-state.tsx  the Loading state
  error-state.tsx    the Error state
  layout.tsx         the definition that assembles the states
  lazy-defaults.tsx  fallbacks for lazy pages
users/
  page.tsx
  config.tsx
settings/
  page.tsx
  config.tsx
routes.tsx
app.tsx
```

One rule keeps this working: modules in `layout/` never import from resource folders. Resource folders import from `layout/`. That avoids circular imports and lets each resource load on its own.

## 1. Create the shared factory

`createDefinedResourceLayout` holds what every page shares: the resources, the options and the composables. The composables are three named slots, each wrapped in an HTML tag. Export the whole result, because the inspector in the last step needs it.

```tsx example=v4/tutorial/layout/base.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

export const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  composables: (create) => ({
    Layout: create({
      name: 'AdminLayout',
      wrapWith: 'div',
    }),
    Header: create({
      name: 'AdminHeader',
      wrapWith: 'header',
    }),
    Content: create({
      name: 'AdminContent',
      wrapWith: 'main',
    }),
  }),
});
```

## 2. Write the chrome once

Every state of every page wears the same chrome, a header with the title and a content area. Write it as a state of its own with `createRenderState`. `forStates` lists the states that can use it, so `state` is typed in render callbacks. `props.include` takes the `title` option, and the state's callback receives the composables from the factory.

```tsx example=v4/tutorial/layout/chrome.tsx
import { layouts } from './base';

// The states that can use this chrome, so `state` is typed in render callbacks.
export const createState = layouts.createRenderState.forStates(
  'default',
  'Loading',
  'Error',
);

export const Chrome = createState({
  state: 'Chrome',
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title, children }, { composables }) => (
    <composables.Layout>
      <composables.Header>
        <h1>{title}</h1>
      </composables.Header>
      <composables.Content>{children}</composables.Content>
    </composables.Layout>
  ),
});
```

## 3. Write the states

Each state uses the chrome as a composable, which renders with the calling state. The default state takes the chrome's own props with `Chrome.Chrome.props`, the contract of the chrome's entry rather than the `Chrome.props` schema accessor, so a page supplies `title` once. It passes them on with `{...props}`.

```tsx example=v4/tutorial/layout/default-state.tsx
import { Chrome, createState } from './chrome';

export const DefaultState = createState({
  state: 'default',
  // Take the chrome's props so a page supplies them once.
  props: Chrome.Chrome.props,
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: (props, { composables }) => <composables.Page {...props} />,
});
```

`Loading` takes the same props and shows a message in the chrome.

```tsx example=v4/tutorial/layout/loading-state.tsx
import { Chrome, createState } from './chrome';

export const LoadingState = createState({
  state: 'Loading',
  props: Chrome.Chrome.props,
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: (props, { composables }) => (
    <composables.Page {...props}>
      <p>Loading…</p>
    </composables.Page>
  ),
});
```

`Error` adds an `error` prop and uses `retry` from the render context. When the default state throws while rendering, this state shows the failure.

```tsx example=v4/tutorial/layout/error-state.tsx
import { z } from 'zod';
import { Chrome, createState } from './chrome';

export const ErrorState = createState({
  state: 'Error',
  props: {
    include: {
      title: true,
    },
    custom: {
      error: z.instanceof(Error),
    },
  },
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: ({ error, ...props }, { composables, retry }) => (
    <composables.Page {...props}>
      <p role='alert'>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </composables.Page>
  ),
});
```

## 4. Assemble the definition

Spread the three states into a render map. The definition gives you `createResourceLayout` and `createResourceConfig`.

```tsx example=v4/tutorial/layout/layout.tsx
import { layouts } from './base';
import { DefaultState } from './default-state';
import { ErrorState } from './error-state';
import { LoadingState } from './loading-state';

export const definition = layouts.defineResourceLayout({
  render: {
    ...DefaultState,
    ...LoadingState,
    ...ErrorState,
  },
});

export const { createResourceLayout, createResourceConfig } = definition;
```

## 5. Create a page

A resource's page lives next to the code for that resource.

```tsx example=v4/tutorial/users/page.tsx
import { createResourceLayout } from '../layout/layout';

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});
```

`UsersPage`, `UsersPage.Loading` and `UsersPage.Error` all render the same chrome with the title `Users`.

## 6. Load a page lazily

A lazy page downloads its code the first time it renders. First declare the fallbacks every lazy page uses. Import this module before you create a lazy page.

```tsx example=v4/tutorial/layout/lazy-defaults.tsx
import { layouts } from './base';

// Declare the defaults once, before any lazy page is created.
layouts.defineLazyDefaults({
  Loading: ({ resource }) => <p>Loading {resource}…</p>,
  Error: ({ error, retry }) => (
    <div role='alert'>
      <p>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </div>
  ),
});
```

The settings page is an ordinary page in its own module. A lazy module must export exactly one library-created page.

```tsx example=v4/tutorial/settings/page.tsx
import { createResourceLayout } from '../layout/layout';

// A lazy module exports exactly one page created by the library.
export const SettingsPage = createResourceLayout({
  resource: 'settings',
  name: 'SettingsPage',
  title: 'Settings',
});
```

The lazy declaration lives with the resource's config, not in `layout/`, because it imports the resource module. `defineResourceLayout.lazy` takes the resource and a function that imports the module.

```tsx example=v4/tutorial/settings/config.tsx
import '../layout/lazy-defaults';
import { layouts } from '../layout/base';
import { createResourceConfig } from '../layout/layout';

// The settings code is downloaded the first time the page renders.
export const LazySettingsPage = layouts.defineResourceLayout.lazy({
  resource: 'settings',
  load: () => import('./page'),
});

export const settingsConfig = createResourceConfig.forResource('settings', {
  component: <LazySettingsPage />,
  pendingComponent: <p>Loading settings…</p>,
});
```

## 7. Build the resource config and a route function

A config maps resources to the components a router needs. Each resource builds its own fragment with `createResourceConfig.forResource`.

```tsx example=v4/tutorial/users/config.tsx
import { createResourceConfig } from '../layout/layout';
import { UsersPage } from './page';

// A fragment for one resource, spread into the full config later.
export const usersConfig = createResourceConfig.forResource('users', {
  component: (
    <UsersPage>
      <p>The user list</p>
    </UsersPage>
  ),
  pendingComponent: <UsersPage.Loading />,
});
```

One module spreads the fragments into the config. `routeFor` is a route function that does not depend on any router. It validates a URL segment with `layouts.resources.parse` and returns the components for it. Connect it to your router's loader or route definition.

```tsx example=v4/tutorial/routes.tsx
import { layouts } from './layout/base';
import { createResourceConfig } from './layout/layout';
import { settingsConfig } from './settings/config';
import { usersConfig } from './users/config';

const config = createResourceConfig({
  ...usersConfig,
  ...settingsConfig,
});

// A router-agnostic route function: map a URL segment to its components.
export function routeFor(segment: string) {
  const resource = layouts.resources.parse(segment);

  return {
    component: config.getComponent({
      resource,
      component: 'component',
    }),
    pendingComponent: config.getComponent({
      resource,
      component: 'pendingComponent',
    }),
  };
}
```

## 8. Mount the inspector

Pass the factory to `ReactLayoutDevtools` to see the resources, definitions, states and the lazy page in a graph. In a production build the default import renders nothing.

```tsx example=v4/tutorial/app.tsx
import { ReactLayoutDevtools } from '@jfdevelops/react-layout-devtools-react';
import { layouts } from './layout/base';
import { routeFor } from './routes';

export function App({ segment }: { segment: string }) {
  const route = routeFor(segment);

  return (
    <>
      {route.component}
      <ReactLayoutDevtools source={layouts} />
    </>
  );
}
```

## What you built

- One factory that holds the resources, options and composables.
- One chrome that every state reuses, so the markup lives in one place.
- Pages, states and the config split by resource, with a lazy page.
- A route function that validates its input and returns typed components.

## Next steps

- [Resources, layouts and pages](./concepts/layouts.md), [Options and props](./concepts/props.md), [Render states](./concepts/states.md) and [Composables](./concepts/composables.md) explain the pieces you used.
- [Connect resources to routes](./guides/route-components.md) covers more lookups.
- [Load pages and states lazily](./guides/lazy-loading.md) covers errors, preloading and scoped content.
- [Inspect layouts during development](./guides/develop-and-debug.md) adds source links and state previews.

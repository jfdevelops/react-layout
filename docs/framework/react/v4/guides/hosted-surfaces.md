---
title: Attach panes and overlays to a resource
description: Define a family of layouts with its own resources, props and chrome that belongs to a host resource.
order: 110
---

A hosted surface is a family of layouts that has its own resources, props and chrome but belongs to a host resource: a create and detail pane over `users`, or a settings overlay reachable from any page. It differs from a sub-resource, which is hierarchy inside one chrome. Use a surface when the pane's structure differs from the page's.

In this guide you will:

- define a hosted family from a shared factory
- create hosted pages with `hostedBy`
- declare every surface in one call

## Define a hosted family

`createDefinedResourceLayout` returns `defineResourceSurface`. Pass the surface's own `resources` and a `host` that names which host resources it can attach to. The result is a full factory for the surface, with its own `defineResourceLayout`, `createRenderState` and the rest.

```tsx example=v4/hosted-surfaces.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const admin = createDefinedResourceLayout({
  resources: ['users', 'teams'],
});
const panes = admin.defineResourceSurface({
  resources: ['create', 'detail'],
  host: {
    resources: ['users'],
  },
});
const paneLayout = panes.defineResourceLayout({
  render: () => <aside />,
});

export const UserCreatePane = paneLayout.createResourceLayout.forResource({
  resource: 'create',
  hostedBy: 'users',
})();
```

A surface takes the same slots as any factory: `options`, `composables`, `props`, `name` and `namespace`. A pane mode is a resource of the pane surface. Overlay behavior comes from declaring `host`, and an overlay leaves out a shell. A surface that needs a persistent shell can add one with its `defineResourceLayout.withShell`, as on any factory, and hosted pages created from it still need `hostedBy`. See [Keep a shell mounted across pages](./shell.md#add-a-shell-to-a-shared-factory).

## Create hosted pages

A hosted factory requires `hostedBy` when you create a page. `hostedBy` must be one of the surface's `host.resources`, and with `host: { resources: '*' }` any host resource is allowed. A host that is not valid is a type error and throws at runtime too. Omitting `host` makes an independent family that does not take `hostedBy`.

`forResource` takes `hostedBy` once for several pages. `forResources` takes the object form `{ resources, hostedBy }`, because the argument-list form is for unhosted factories.

```tsx example=v4/guides/hosted-pages.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const admin = createDefinedResourceLayout({
  resources: ['users', 'teams'],
});

const panes = admin.defineResourceSurface({
  resources: ['create', 'detail'],
  host: {
    resources: ['users', 'teams'],
  },
  options: {
    title: z.string(),
  },
  props: {
    include: {
      title: true,
    },
  },
});

const { createResourceLayout } = panes.defineResourceLayout({
  render: ({ title }) => <aside>{title}</aside>,
});

// Direct creation names the host.
export const AddUserPane = createResourceLayout({
  resource: 'create',
  hostedBy: 'users',
  title: 'Add user',
});

// Bind the host once and create several panes.
const createTeamPane = createResourceLayout.forResource({
  resource: 'create',
  hostedBy: 'teams',
});

export const AddTeamPane = createTeamPane({
  title: 'Add team',
});

// The scoped form takes an object with the host.
export const createUserPanes = createResourceLayout.forResources({
  resources: ['create', 'detail'],
  hostedBy: 'users',
});
```

`hostedBy` validates and types the relationship. It does not pass props or context from the host to the pane, so give the pane its values yourself.

## Declare every surface in one call

`defineResourceSurfaces` suits smaller apps. Give each surface a string key. A hosted entry names its host with `host: { surface, resources }`.

```tsx example=v4/hosted-surfaces-one-call.tsx
import { defineResourceSurfaces } from '@jfdevelops/react-layout';

export const surfaces = defineResourceSurfaces({
  page: {
    resources: ['users', 'teams'],
    render: () => <main />,
  },
  pane: {
    resources: ['create', 'detail'],
    host: {
      surface: 'page',
      resources: '*',
    },
    render: () => <aside />,
  },
});
```

It returns one completed layout for each key. An entry supports `options`, `composables`, `props` and `render`, and an optional `shell` that uses the same persistent shell as `withLayout`. You can also pass already-completed layouts to register them without changing their types. A `host.surface` that names no registered surface throws.

| Style | Entry point | How the host is named |
| --- | --- | --- |
| One call | `defineResourceSurfaces` | `host.surface` is a string key. |
| Several files | `createDefinedResourceLayout`, then `defineResourceSurface` | Implicit: the factory that provided the helper. |
| Feature code | `createResourceLayout` or `forResource` | The `hostedBy` option. |

## What a surface does not do

A surface does not replace `withLayout`, does not fold panes into the page renderer with flags, and does not validate router search parameters.

## Next steps

- [Keep a shell mounted across pages](./shell.md)
- [Connect resources to routes](./route-components.md)

---
title: Share one renderer across routes
description: Define a renderer that turns a path selection into what your router expects, with parameters, a factory and display names.
order: 80
---

A renderer defines once how a selected path in a resource config becomes a value, such as a route component or a route options object. You then select paths from it. Use it when many routes share the same shape. For a single component, `getComponent` is enough. See [Connect resources to routes](./route-components.md).

In this guide you will:

- define a renderer and select paths from it
- add parameters and a factory
- override the render and select descendants
- name the results

## Define a renderer

`config.createRenderer` takes a definition. Only `render` is required. Without a `factory`, selecting a path returns the configured component. With a `factory`, it returns a function that takes the parameters you declared.

```tsx example=v4/renderer.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: ['trash'],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  trash: {
    component: <p>Trash</p>,
    pendingComponent: <p>Loading trash…</p>,
  },
});

const renderPage = pages.createRenderer({
  params: {
    include: {
      keys: true,
    },
  },
  render: ({ getComponentForPath, path, params }) => {
    const getComponents = getComponentForPath(path);
    const components = getComponents();

    return components[params.componentKey];
  },
  displayName: ({ path, params }) => `${path}Page${params.componentKey}`,
  factory: {
    render:
      (_props, { context: { Component, componentKey } }) =>
      () => <Component componentKey={componentKey} />,
  },
});

const renderTrash = renderPage('trash');

export const routeOptions = {
  component: renderTrash({
    component: 'component',
  }),
  pendingComponent: renderTrash({
    component: 'pendingComponent',
  }),
};
```

`renderPage('trash')` selects the path. Calling the selection with `{ component: 'component' }` runs the factory for that slot.

## Add parameters and a factory

`params` and `forPaths(...).addParams(...)` accept `include` and `custom`. Every property is optional.

| Setting | Effect |
| --- | --- |
| `include.path: true` | Include every path variable as a required parameter. |
| `include.path: { pick, optional }` | Select values from the resource tree (`true` for a branch, nested objects for children) and optionally make them optional. |
| `include.keys: true` | Include the required `componentKey`. `keys: { optional: true }` makes it optional. |
| `custom` | A map of synchronous schemas. Callers pass the inputs and your callbacks receive the outputs. |

```tsx example=v4/guides/renderer-params.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'trash'],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
  },
  trash: {
    component: <p>Trash</p>,
    pendingComponent: <p>Loading trash…</p>,
  },
});

const renderPage = pages.createRenderer({
  params: {
    include: {
      // Every variable in the selected path becomes a required parameter.
      path: true,
      // The caller chooses which slot to render.
      keys: true,
    },
    custom: {
      title: z.string().default('Untitled'),
    },
  },
  render: ({ getComponentForPath, path, params }) => {
    const getComponents = getComponentForPath(path);
    const components = getComponents(params);

    return components[params.componentKey];
  },
  factory: {
    props: {
      label: z.string().optional(),
    },
    render: ({ label }, { context }) => ({
      label: label ?? context.title,
      Component: context.Component,
    }),
  },
});

// `$resource` leaves the resource open until the factory is called.
const renderAnyPage = renderPage('$resource');

export const usersFailure = renderAnyPage({
  component: 'errorComponent',
  params: {
    resource: 'users',
    title: 'Users',
  },
  props: {
    label: 'Users failed',
  },
});
```

Custom names cannot shadow the included parameters or the reserved names `Component`, `children`, `context`, `path`, `params` and `getComponentForPath`. Collisions are rejected when you define the renderer, with a `TypeError`, and by the type system.

### Call a factory

A factory takes one options object: `selected({ component, params, props })`.

| Field | Meaning |
| --- | --- |
| `component` | A configured component key, or `'*'` to return the result for every configured slot, keyed by its key. |
| `params` | Path variables and custom parameters. It does not accept `componentKey`; that belongs to `component`. |
| `props` | Factory props, validated by `factory.props`. |

Each field is optional when its inputs are optional or defaulted, and the whole object can be omitted when nothing is required. Required `factory.props` inputs make the `props` field required. A non-object `options`, `props` or `params` throws a `TypeError`. The factory's first callback argument holds the validated factory props. The second argument's `context` holds the configured component and every validated parameter. Factory results keep their type and identity: functions, JSX, primitives and objects all work.

## Select paths and override the render

- A direct call selects a page when the node has a component slot. For a parent-only node, `renderPage('containers')('$containerId')` equals `renderPage('containers.$containerId')`.
- When a node is both a page and a parent, the page wins. Use `renderPage.forPath('containers')('$containerId')` to scope explicitly. `forPath` always returns a scope, and `scope.build()` resolves it.
- Selections with descendants have `forResource(relativePath)`. The argument is relative to the selection and keeps the renderer, factory and overrides. Leaf selections omit it. `renderPage('users').forResource('detail')` equals `renderPage('users.detail')`.
- `renderPage.render(callback)` and `scope.render(callback)` create a separate render override before the factory runs. Overrides are immutable.

## Name the result

`displayName` accepts a string, a callback, or a path mapping. A mapping's entries each accept a string or a callback. A key matches its path and the descendants of that path, and the most specific match wins. `'*'` handles the rest, and unmatched paths keep their default name. Display-name mappings, `path.create` and `capitalize({ join })` were added in 4.1.0.

```tsx example=v4/guides/renderer-display-name.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: [
    {
      value: 'containers',
      subResources: ['overview', 'create'],
    },
    'trash',
  ],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  containers: {
    component: <p>Containers</p>,
    overview: {
      component: <p>Overview</p>,
    },
    create: {
      component: <p>Create</p>,
    },
  },
  trash: {
    component: <p>Trash</p>,
  },
});

const renderPage = pages.createRenderer({
  render: () => null,
  // Each key matches a path and its descendants; the most specific key wins.
  displayName: {
    containers: ({ path }) =>
      path.create(path.segments.containers.capitalize(), 'Page'),
    'containers.overview': ({ path }) =>
      path.create(
        path.segments.containers.capitalize(),
        path.segments.overview.capitalize(),
        'Page',
      ),
    'containers.create': 'CreateContainersPage',
    // Every other path.
    '*': ({ path }) =>
      path.capitalize({
        join: {
          removeDelimiter: true,
        },
      }),
  },
});

export const TrashPage = renderPage('trash');

export const OverviewPage = renderPage('containers.overview');
```

A callback receives a typed `path` object.

| Member | Result |
| --- | --- |
| `path.value` | The path string. |
| `path.is(prefix)` | Matches the exact path and dot-separated descendants, and narrows `path.value`. |
| `path.segments` | One path object per segment name, with the same helpers. Narrow with `path.is()` before reading a segment that exists only on a descendant. |
| `path.create(...parts)` | Joins string parts and keeps literal and union types without `as const`. The result is always a string. |
| `path.capitalize()` | Capitalizes the current path. |
| `path.capitalize('a.b')` | Capitalizes that literal path, giving `'A.b'`. |
| `path.capitalize('*')` | The current path capitalized, typed as the union of every capitalized valid path. |
| `path.capitalize({ join })` | Joins the segments with `join: { removeDelimiter, capitalizeSegments }` flags, or with a callback `({ segments, create }) => string`. Both flags default to `false`. |

Template interpolation and `path.toString()` still give the original string.

## Next steps

- [Share one component across resources](./scoped-components.md)
- [Migrating from v3 to v4](./migration.md) covers the factory's options object.
- [Connect resources to routes](./route-components.md)

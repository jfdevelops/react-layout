---
title: Connect resources to routes
description: Build a resource config, look up components by resource or path, narrow route parameters and build route components.
order: 70
---

Routers usually want a component for each route and each route state: the page, its error view, its pending view. A resource config stores those components by resource, and your router asks it for the right one. React Layout does not route. This guide covers the lookups a router needs. The [tutorial](../tutorial.md) wires one end to end.

In this guide you will:

- build a resource config and split it into fragments
- fill an entry from a page's states
- look components up by resource or by path
- create a getter for a path pattern
- narrow a route parameter
- build components that read their resource from props

## Build a resource config

`createResourceConfig` comes from your definition. Key it by resource and give each entry component slots. It needs at least one resource, or it throws an `InvalidConfigError`.

| Slot | Holds |
| --- | --- |
| `component` | The page. |
| `errorComponent` | The error view. |
| `pendingComponent` | The pending view. |
| `notFoundComponent` | The not-found view. |
| `detail`, `new` | A shared branch with its own set of slots. |
| other keys | Sub-resources, keyed directly on their parent. |

Slot values are JSX elements. These names are reserved and cannot be sub-resource names.

```tsx example=v4/resource-config.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: [
    {
      value: 'users',
      subResources: ['admins'],
    },
    'groups',
  ],
  layout: {
    render: () => <main />,
  },
});

const config = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
    detail: {
      component: <p>User detail</p>,
    },
    admins: {
      component: <p>Admins</p>,
    },
  },
  groups: {
    component: <p>Groups</p>,
  },
});

export const usersPage = config.getComponent({
  resource: 'users',
});

export const adminsPage = config.getComponent({
  resource: 'users',
  subResource: 'admins',
});

export const getDetail = config.createGetComponent(
  '$resource.detail.$component',
);

export const detail = getDetail({
  resource: 'users',
  component: 'component',
});
```

## Split a config into fragments

`createResourceConfig.forResource(resource, entry)` returns a fragment that keeps its resource-specific types. Each feature builds the fragment for its own resource, and one module spreads them into the final config.

```tsx example=v4/guides/config-fragments.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'groups'],
  layout: {
    render: () => <main />,
  },
});

// Each feature builds the fragment for its own resource.
export const usersConfig = createResourceConfig.forResource('users', {
  component: <p>Users</p>,
  pendingComponent: <p>Loading users…</p>,
});

export const groupsConfig = createResourceConfig.forResource('groups', {
  component: <p>Groups</p>,
});

// Spread the fragments into the complete config.
export const config = createResourceConfig({
  ...usersConfig,
  ...groupsConfig,
});
```

## Fill an entry from a page

`createResourceConfig.fromPage(page)` builds an entry from the states a page has, so you do not list each slot. The entry's type has only those slots. Added in 4.8.0.

| State | Slot |
| --- | --- |
| the default state | `component` |
| `Loading` | `pendingComponent` |
| `Error` | `errorComponent` |
| `NotFound` | `notFoundComponent` |
| `Detail`, `DetailLoading`, `DetailError`, `DetailNotFound` | the same slots under `detail` |
| `New`, `NewLoading`, `NewError`, `NewNotFound` | the same slots under `new` |

Other states have no slot and are ignored.

```tsx example=v4/guides/config-from-page.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['users', 'groups'],
});

const { createResourceConfig, createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>Users</p>,
    Loading: () => <p>Loading users…</p>,
    Detail: () => <p>One user</p>,
    DetailNotFound: () => <p>No such user</p>,
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
});

const GroupsPage = defineResourceLayout({
  render: {
    default: () => <p>Groups</p>,
  },
}).createResourceLayout({
  resource: 'groups',
});

export const config = createResourceConfig({
  // component, pendingComponent, detail.component and detail.notFoundComponent
  users: createResourceConfig.fromPage(UsersPage),
  // component only: this page has no other states
  groups: createResourceConfig.fromPage(GroupsPage),
});

const LazyUsersPage = defineResourceLayout.lazy({
  resource: 'users',
  load: async () => ({
    UsersPage,
  }),
});

// A lazy page needs its states listed.
export const lazyUsers = createResourceConfig.fromPage(LazyUsersPage, {
  states: ['Loading', 'Detail', 'DetailNotFound'],
});
```

- A lazy page's states are unknown until it loads, so `states` is required for one. TypeScript accepts only states the page has. List them inline, or add `as const` when you store the list in a variable, so the entry's type has exactly their slots.
- `states` also limits which states an ordinary page uses. `component` is always filled from the default state, so do not list it. Listing `DetailLoading` without `Detail` throws a `LayoutConfigurationError`, because a branch needs its own `component`.
- Slots hold elements that take no props. If a state needs a prop, such as an `Error` state that requires `error`, leave it out of `states` and add its slot yourself. If the page itself needs a prop, write its entry by hand. To add sub-resources or replace a slot, spread the entry into an object.
- A state in a slot is not rendered as a fallback, so it receives no `error` or `retry`. Use your router's own way to try again there.

### Share states between pages

`createResourceConfig.forStates(states)` returns a function that works like `fromPage` with those states already chosen. Use it when several pages repeat the same `states` list. Added in 4.9.0.

```tsx example=v4/guides/config-for-states.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['users', 'groups', 'reports'],
});

const { createResourceConfig, createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>All items</p>,
    Loading: () => <p>Loading the items…</p>,
    NotFound: () => <p>No items found</p>,
    Detail: () => <p>One item</p>,
    DetailLoading: () => <p>Loading the item…</p>,
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
});

const GroupsPage = createResourceLayout({
  resource: 'groups',
});

const ReportsPage = createResourceLayout({
  resource: 'reports',
});

const fromPage = createResourceConfig.forStates(['Loading', 'NotFound']);

export const config = createResourceConfig({
  // Uses the preset states.
  users: fromPage(UsersPage),
  // Adds to the preset states.
  groups: fromPage(GroupsPage, {
    states: (current) => [...current, 'Detail', 'DetailLoading'],
  }),
  // Replaces the preset states.
  reports: fromPage(ReportsPage, {
    states: ['Loading'],
  }),
});
```

Each call can pass its own `states`:

| `states` | States used |
| --- | --- |
| omitted | the preset states |
| a list | only the states in the list |
| a function | the list it returns; it receives the preset states |

- Every state used must exist on the page. If a page lacks a preset state, pass a list without it.
- A lazy page uses the preset states too, so it does not need its own `states`.
- Write each list inline or `as const`, so the entry's type has exactly those slots.

## Look components up

`config.getComponent(options)` resolves one component.

- `{ resource }` returns the `component` slot. Add `component` to choose another slot.
- `subResource` selects a sub-resource. Nest it as `{ value, subResource }` for deeper levels.
- A deep path string such as `'users.admins.component'` works too.

A lookup that cannot be satisfied throws a typed error: `InvalidResourceError` for an unknown resource, `InvalidSubResourceError` for an unknown sub-resource, `InvalidComponentError` when the slot is not configured on that node, and `InvalidPathError` for a bad path. All extend `ReactLayoutError`. See [Troubleshooting](./troubleshooting.md#resource-config-and-routing).

## Create a getter for a path pattern

`config.createGetComponent(path)` returns a getter for a pattern. `$resource`, `$subResource` and `$component` are variables, and a fixed segment limits the resources allowed to those that configure it. A path with no variables returns its component when called with no arguments.

```tsx example=v4/guides/path-getters.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: [
    {
      value: 'users',
      subResources: ['admins'],
    },
    'groups',
  ],
  layout: {
    render: () => <main />,
  },
});

const config = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
    detail: {
      component: <p>User detail</p>,
      errorComponent: <p>User detail failed</p>,
    },
    admins: {
      component: <p>Admins</p>,
    },
  },
  groups: {
    component: <p>Groups</p>,
    detail: {
      component: <p>Group detail</p>,
    },
  },
});

// Variables start with `$`; a fixed segment limits the resources allowed.
const getDetail = config.createGetComponent('$resource.detail.$component');

export const userDetailError = getDetail({
  resource: 'users',
  component: 'errorComponent',
});

// A slot that is not configured on that node gives `null`.
export const groupDetailError = getDetail({
  resource: 'groups',
  component: 'component',
});

// A path without variables returns the component when called with no arguments.
export const adminsPage = config.createGetComponent('users.admins.component')();

// Narrow a value from the URL before using it as a sub-resource.
export function readSubResource(segment: string) {
  if (
    config.isSubResourceKey(segment, {
      resource: 'users',
    })
  ) {
    // segment: 'admins'
    return config.getComponent({
      resource: 'users',
      subResource: segment,
    });
  }

  return null;
}
```

Unlike `getComponent`, a path getter returns `null` when the slot is not configured on the resolved node. Check for `null` where a slot is optional.

## Narrow a route parameter

A route gives you strings. `config.isSubResourceKey(value, options)` narrows a string to the sub-resource keys of a resource (`{ resource }`) or of a path with a `$subResource` segment (`{ path }`), as the example above shows. `config.subResources` lists every sub-resource key the config uses. For top-level keys use `resources.parse` from [Create resource pages](./resource-layouts.md#validate-a-resource-from-a-url).

## Build route components with forPaths

`config.forPaths(path)` builds a React component for a path pattern. The component reads the variables from its own props.

- `addParams` declares the params. `include: { path: true }` includes every path variable as a prop, and `custom` adds schema-backed props.
- `render` receives `params` and `getComponentForPath` and returns what the component renders.
- `setDisplayName` names the component with a string or a callback.
- `asHOF` binds some params so the result is a factory that takes them first.

```tsx example=v4/guides/for-paths.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'groups'],
  layout: {
    render: () => <main />,
  },
});

const config = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
  },
  groups: {
    component: <p>Groups</p>,
    errorComponent: <p>Groups failed</p>,
  },
});

// A component that reads its resource and slot from props.
export const ResourceView = config
  .forPaths('$resource.$component')
  .addParams({
    include: {
      path: true,
    },
  })
  .render(({ params, getComponentForPath }) =>
    getComponentForPath('$resource.$component')(params),
  )
  .setDisplayName(({ params }) => `${params.resource}View`);

export function GroupsFailure() {
  return <ResourceView resource='groups' component='errorComponent' />;
}

// Bind the resource once and pass only the slot afterwards.
export const createResourceView = ResourceView.asHOF({
  args: {
    resource: true,
  },
});

export const UsersView = createResourceView('users');
```

`addPathParams` and `addComponentKeyParams` still work but are deprecated. Use `addParams` with `include`.

## Next steps

- [Share one renderer across routes](./renderers.md) turns a path into whatever your router expects.
- [Share one component across resources](./scoped-components.md)
- [Build an admin area](../tutorial.md) uses a config in a route function.

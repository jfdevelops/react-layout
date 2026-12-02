---
title: Resources, layouts and pages
description: How resources, definitions, shared factories and pages fit together, and what happens when each is declared, created and rendered.
order: 10
---

This page explains the pieces of React Layout and how they relate: resources, a layout definition, a shared factory and the page components you render. Read it before the guides if you want the model first.

## Resources

A resource is a string key that names an area of your application, such as `users`. A resource with children is an object with `value` and `subResources`, and children nest to any depth.

```ts
const resources = [
  'dashboard',
  {
    value: 'users',
    subResources: [
      'admins',
      {
        value: 'managers',
        subResources: ['female', 'male'],
      },
    ],
  },
];
```

You address a sub-resource with a dot path: `users`, `users.admins`, `users.managers.female`. A path segment may start with `$` to stand for a dynamic value, such as `$containerId`. The `$…` text is the literal key.

`createResourceLayout` takes a top-level resource. Lazy pages, resource configs and resource schemas accept paths, so sub-resources matter there.

The type of a sub-resource entry also has an optional `allowAnyString` flag. Nothing in the library reads it, so it currently has no effect on paths, types or resource schemas. Leave it out.

These sub-resource names are reserved because a resource config uses them as slot names: `component`, `errorComponent`, `pendingComponent`, `notFoundComponent`, `detail` and `new`. A definition that uses one as a sub-resource throws an `InvalidConfigError`.

## Definitions and pages

`defineResourceLayout` takes your resources, your options and a layout, and returns a **definition**. The definition holds `createResourceLayout`, `createResourceConfig`, `createResourceLinks`, a `resources` accessor, and a `ResourceProvider` and `useResource` pair.

`createResourceLayout({ resource, ...values })` returns a **page**: a React component bound to one resource and the option values you gave it. Pages have a `displayName`, and their states hang off them, as in `UsersPage.Loading`.

Every page provides its resource to its descendants. Call `useResource()` in any child to read it, or wrap content in `ResourceProvider` when you are outside a page. Outside both, `useResource` throws a `MissingResourceProviderError`.

## One definition or a shared factory

`defineResourceLayout` declares everything in one call. `createDefinedResourceLayout` binds the shared parts once, as a **factory**, and the factory's `defineResourceLayout` then takes only the layout. This fixture shows both with the same inputs.

```tsx example=v4/concepts/definition-and-factory.tsx
import {
  createDefinedResourceLayout,
  defineResourceLayout,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

// One definition: resources, options and markup together.
const usersArea = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    props: {
      include: {
        title: true,
      },
    },
    render: ({ title }) => <h1>{title}</h1>,
  },
});

export const UsersPage = usersArea.createResourceLayout({
  resource: 'users',
  title: 'Users',
});

// A shared factory: the same inputs, bound once and reused by many definitions.
const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
});

const settingsArea = factory.defineResourceLayout({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }) => <h2>{title}</h2>,
});

export const SettingsPage = settingsArea.createResourceLayout({
  resource: 'settings',
  title: 'Settings',
});
```

Use one definition while the layout is small. Move to a factory when you need any of these:

| You need | Because |
| --- | --- |
| States in separate files | `createRenderState` comes from the factory, so a state can import it without importing a definition. |
| Lazy pages and states | `defineResourceLayout.lazy` and `defineLazyDefaults` exist on the factory. |
| Several definitions that share options and composables | The factory's options, composables and props apply to every definition it creates. |
| Helpers that share your schemas | `createReusable` comes from the factory. |
| Schemas to reuse elsewhere | The factory's `options` and `props` return the schemas you declared, with their types. |
| Hosted surfaces | `defineResourceSurface` comes from the factory. |
| One inspector for everything | The factory is the devtools `source` and collects every definition made through it. |

The factory's `defineResourceLayout` takes the layout block flat, as `{ props, composables, render, name, namespace }`, where the unbound function takes `{ resources, options, layout }`. A factory's `name` and `namespace` are defaults that a definition can override. For a shell that stays mounted, the unbound function has `defineResourceLayout.withLayout` and the factory's function has `defineResourceLayout.withShell`. See [Keep a shell mounted across pages](../guides/shell.md).

## When things are checked

| Stage | What happens |
| --- | --- |
| Declaration | `defineResourceLayout` normalizes the resources and rejects reserved sub-resource names and an empty `resources` list. |
| Creation | `createResourceLayout` resolves the page name and its composables, builds one component per state, and rejects reserved state names. Values for preset composable props are validated now. |
| Render | The page validates its custom props and included values against their schemas and passes the outputs to your render callback. |

Some checks run earlier, when you create a state with the factory's `createRenderState`. A reserved helper name such as `as` or `options` throws then, and so does `include: 'all'` with an object schema whose fields cannot be listed. See [Reuse the schemas of a factory or state](../guides/props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).

A value you give `createResourceLayout` for an ordinary option is stored, not checked, until the page renders. A wrong value does not throw at creation. It throws a `PropError` when the page renders. Only the props that preset composables declare are validated at creation. See [Options and props](./props.md#when-validation-runs).

## The resources accessor

A definition returns `resources`, and every render callback receives the same accessor as `context.resources`, with a `current` member added.

| Member | What it gives you |
| --- | --- |
| `resources()` | The definitions with every entry in `{ value }` form. `resources.raw()` returns what you declared. |
| `resources.current` | The resource of the page being rendered. Only in render contexts. |
| `resources.isResource(value)` | Narrows an unknown value to a top-level resource key. |
| `resources.parse(value)` | Returns the value as a resource key, or throws an `InvalidResourceError` that lists the valid keys. Sub-resource paths are not accepted. |
| `resources.pick(...keys)` | A selection of the named resources. TypeScript requires at least one key. |
| `resources.omit(...keys)` | A selection of every resource except those named. |

A selection is a function that returns its definitions, with its own `isResource` and `parse`.

```tsx example=v4/concepts/resource-accessor.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { resources, createResourceLayout } = defineResourceLayout({
  resources: [
    'dashboard',
    {
      value: 'settings',
      subResources: ['profile', 'billing'],
    },
  ],
  layout: {
    render: (_props, { resources: current }) => <p>{current.current}</p>,
  },
});

export const SettingsPage = createResourceLayout({
  resource: 'settings',
});

export function readResource(value: unknown) {
  if (!resources.isResource(value)) {
    return null;
  }

  // value: 'dashboard' | 'settings'
  return value;
}

// Throws an InvalidResourceError that lists the valid keys.
export const parsed = resources.parse('settings');

// Selections keep a subset of the declared resources.
const publicResources = resources.pick('dashboard');

export const publicKey = publicResources.parse('dashboard');

export const withoutDashboard = resources.omit('dashboard')();

// The normalized definitions, with every entry in `{ value }` form.
export const normalized = resources();
```

## Resource helpers

The library also exports the functions it uses to normalize resources. They take the resource declarations you wrote and return plain data, which is useful when you build tooling around your resources.

| Function | Returns |
| --- | --- |
| `normalizeResource(resource)` | A tree for one declaration: `{ dashboard: { subResources: {} } }`. |
| `normalizeResources(resources)` | The same tree for a list of declarations. |
| `normalizeResourceDefinitions(resources)` | The list with every entry in `{ value, subResources? }` form. This is what `resources()` returns. |
| `toResourceEnum(tree)` | The top-level keys of a tree from `normalizeResources`. Throws a `LayoutConfigurationError` when the tree is empty. |
| `pick(object, keys)` | A new object with only the listed keys that exist on the source. |

```ts
import {
  normalizeResourceDefinitions,
  normalizeResources,
  pick,
  toResourceEnum,
} from '@jfdevelops/react-layout';

const declared = [
  'dashboard',
  { value: 'settings', subResources: ['profile'] },
] as const;

normalizeResources(declared);
// { dashboard: { subResources: {} }, settings: { subResources: { profile: { subResources: {} } } } }

normalizeResourceDefinitions(declared);
// [{ value: 'dashboard' }, { value: 'settings', subResources: [{ value: 'profile' }] }]

toResourceEnum(normalizeResources(declared));
// ['dashboard', 'settings']

pick({ title: 'Users', size: 20, debug: true }, ['title', 'size']);
// { title: 'Users', size: 20 }
```

## Next steps

- [Create resource pages](../guides/resource-layouts.md) shows the common ways to create pages.
- [Options and props](./props.md) explains the values a page takes.
- [Render states](./states.md) explains state components.
- [API reference](../reference/index.md) lists every export and signature.

---
title: Name generated components
description: Set page names with a string or callback, share a naming convention and declare your own naming parts.
order: 130
---

Every page has a `displayName`, which shows in React DevTools and in error messages. Without any setting, resource `'users'` gives `'UsersLayout'`, both at runtime and as an exact TypeScript literal. This guide covers changing it.

In this guide you will:

- set a name on one page, a definition or a factory
- build a name from the resource and states
- share a convention with `defineLayoutName`
- declare your own naming parts

## Set a name

A `name` is a string or a callback. A callback receives the literal `resource`, the declared state names in `states` and a literal-preserving `capitalize` function. An empty name, or one that is not a string, throws a `LayoutConfigurationError`.

You can set a default on a factory, on a definition, or on one `createResourceLayout` call. The closest wins: the call, then the definition, then the factory, then the generated name. Names resolve when pages are created, so they do not change as states mount.

```tsx example=v4/guides/naming-basics.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  // A default for every page the factory's definitions create.
  name: ({ resource, capitalize }) => `${capitalize(resource)}Screen`,
});

const definition = factory.defineResourceLayout({
  render: {
    default: () => <p>Page</p>,
    Loading: () => <p>Loading</p>,
  },
});

// displayName: 'UsersScreen'
export const Users = definition.createResourceLayout({
  resource: 'users',
});

// A name on the call wins. displayName: 'AccountSettings'
export const Settings = definition.createResourceLayout({
  resource: 'settings',
  name: 'AccountSettings',
});

// A callback also receives the declared state names.
export const Directory = definition.createResourceLayout({
  resource: 'users',
  name: ({ resource, capitalize, states }) =>
    states.includes('Loading')
      ? `${capitalize(resource)}Async`
      : `${capitalize(resource)}Static`,
});
```

Each state component is named `<page name>.<state>`, such as `UsersLayout.Loading`. A state reused with `.as({ state, displayName })` uses its `displayName` instead, at runtime and in its type. See [Add render states](./render-states.md#reuse-a-state-under-another-name).

Composables also take a name callback, so a slot can be named for each resource. See [Use composables and presets](./composables-and-presets.md#declare-slots). Renderers name their results with `displayName`. See [Share one renderer across routes](./renderers.md#name-the-result).

## Share a convention

`defineLayoutName` takes one object with a `pattern` and an optional `strict` flag. It returns a function that you call with part values, as `pageName()` or `pageName({ prefix: 'Admin' })`. The `prefix`, `beforeSuffix` and `append` parts go wherever your pattern places them.

```tsx example=v4/naming.tsx
import {
  createDefinedResourceLayout,
  defineLayoutName,
} from '@jfdevelops/react-layout';

const pageName = defineLayoutName({
  pattern: ({ resource, capitalize }, parts) =>
    `${parts.prefix}${capitalize(resource)}${parts.beforeSuffix}ResourceLayout${parts.append}`,
});

const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  name: pageName(),
});
const definition = layouts.defineResourceLayout({
  render: () => <div />,
});

export const Users = definition.createResourceLayout({
  resource: 'users',
});

export const Settings = definition.createResourceLayout({
  resource: 'settings',
  name: pageName({
    prefix: 'Admin',
    beforeSuffix: 'Detail',
    append: 'Preview',
  }),
});
```

`Users.displayName` is `"UsersResourceLayout"`, and `Settings.displayName` is `"AdminSettingsDetailResourceLayoutPreview"`.

## Declare your own parts

`defineLayoutName.defineParts(...)` declares the parts a convention accepts. Pass part names as strings, or an object that maps each name to `'string'` or `'number'`. Finish with `.namingFn({ pattern })`.

```tsx example=v4/guides/naming-parts.tsx
import {
  createDefinedResourceLayout,
  defineLayoutName,
} from '@jfdevelops/react-layout';

// Declare the parts of a naming convention yourself.
const pageName = defineLayoutName
  .defineParts({
    area: 'string',
    version: 'number',
  })
  .namingFn({
    pattern: ({ resource, capitalize }, parts) =>
      `${parts.area}${capitalize(resource)}V${parts.version}`,
  });

const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  name: pageName({
    area: 'Admin',
    version: 1,
  }),
});

const definition = layouts.defineResourceLayout({
  render: () => <div />,
});

// displayName: 'AdminUsersV1'
export const Users = definition.createResourceLayout({
  resource: 'users',
});

// displayName: 'BillingSettingsV2'
export const Settings = definition.createResourceLayout({
  resource: 'settings',
  name: pageName({
    area: 'Billing',
    version: 2,
  }),
});
```

Parts are validated at runtime without coercion. An unknown key throws an `InvalidPartError`, and a value of the wrong kind throws an `InvalidPartTypeError`. Both extend `ReactLayoutError`. Pass `strict: false` to turn off the type constraints and the runtime checks. Names built that way are typed as `string`.

## Next steps

- [Create resource pages](./resource-layouts.md)
- [InvalidPartError](../errors/invalid-part.md) and [InvalidPartTypeError](../errors/invalid-part-type.md)

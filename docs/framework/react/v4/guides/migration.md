---
title: Migrating from v3 to v4
description: The two breaking renderer changes in 4.0.0 with before and after code, and the additions from 4.0.0 to 4.4.0.
order: 160
---

Version 4 changes the shared renderer API in two places. Nothing else in the public API is breaking. If you do not use `createRenderer`, or the `displayName` callback of a renderer, upgrading needs no code changes.

In this guide you will:

- move renderer factory calls to the options object
- read `path.value` in `displayName` callbacks
- adopt the additions from 4.0.0 to 4.4.0

Coming from v2 or earlier? Apply the [v3 migration guide](../../v3/migration.md) first. It covers the removal of `createProp` and the legacy validator builders.

## Upgrade the package

```npm
npm i @jfdevelops/react-layout@4.4.1
```

```pnpm
pnpm add @jfdevelops/react-layout@4.4.1
```

```yarn
yarn add @jfdevelops/react-layout@4.4.1
```

```bun
bun add @jfdevelops/react-layout@4.4.1
```

Check the peer requirements of any companion package you install next to core. See [Companion packages](../installation.md#companion-packages).

## 1. Factories take one options object

The factory of a renderer used to take positional arguments. It now takes one object with independent `component`, `params` and `props` fields.

**Before (v3)**

```tsx
const renderTrash = renderPage('trash');

renderTrash('component');
renderTrash({ componentKey: 'component', title: 'Trash' }, { label: 'Page' });
```

**After (v4)**

```tsx example=v4/guides/migration-after.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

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
    custom: {
      title: z.string(),
    },
  },
  render: ({ getComponentForPath, path, params }) => {
    const getComponents = getComponentForPath(path);
    const components = getComponents();

    return components[params.componentKey];
  },
  // Use `path.value` where v3 used string methods on `path`.
  displayName: ({ path, params }) =>
    `${path.value.toUpperCase()}${params.componentKey}`,
  factory: {
    props: {
      label: z.string(),
    },
    render: ({ label }, { context }) => ({
      label,
      title: context.title,
      Component: context.Component,
    }),
  },
});

const renderTrash = renderPage('trash');

export const page = renderTrash({
  component: 'component',
  params: {
    title: 'Trash',
  },
  props: {
    label: 'Page',
  },
});
```

| v3 | v4 |
| --- | --- |
| `factory(componentKey, props)` | `factory({ component: componentKey, props })` |
| `factory({ componentKey, ...params }, props)` | `factory({ component, params, props })` |
| `componentKey` inside the parameter object | `component`, never inside `params` |

Details:

- `component` accepts only a configured component key or `'*'`.
- `component: '*'` returns the factory result for every configured slot, keyed by component key. Path parameters and factory props apply to each result.
- A field is optional when its declared inputs are optional or defaulted. When every field is optional, you can leave out the whole object.
- Required `factory.props` inputs make the `props` field required.

The change is caught by the type checker, and at runtime by a `TypeError`.

## 2. displayName receives a path object

The `displayName` callback of a renderer now receives `path` as an object, not a string.

**Before (v3)**

```tsx
displayName: ({ path, params }) => `${path.toUpperCase()}${params.componentKey}`,
```

**After (v4)**

The example above uses `path.value.toUpperCase()` in its `displayName`. Replace direct string operations on `path` with `path.value`. Template interpolation and `path.toString()` still produce the original string, and the `render` callback still receives its string `path`.

## 3. Additions you can adopt

None of these require changes. They are additive.

### Added in 4.0.0

- `path.is(prefix)` matches the exact path and its dot-separated descendants and narrows `path.value`.
- `path.capitalize()` capitalizes the current path. A valid path argument capitalizes that literal, and `'*'` returns the current path capitalized with its type widened to the union of capitalized valid paths. The top-level `capitalize` helper is also on the callback.
- Selections with configured descendants have `forResource(relativePath)`, so `renderPage('users').forResource('detail')` equals `renderPage('users.detail')`.
- Path arguments complete one segment at a time in `getComponent`, `createGetComponent`, `getComponentForPath`, `forPaths` and `isSubResourceKey`. The whole path is still validated.

### Added in 4.1.0

- `displayName` accepts a mapping from paths to names, with `path.segments` and `path.create(...parts)`. `path.capitalize({ join })` joins segments with flags or a callback. See [Share one renderer across routes](./renderers.md#name-the-result).

### Added in 4.2.0

- `createResourceSchema` in each schema adapter builds a native schema of resource keys. It needs the adapter packages at 1.1.0. See [Adapters](../plugins/adapters.md#createresourceschema).
- Scoped builders from `forResources` expose `resources`, an accessor limited to their resources. See [Create resource pages](./resource-layouts.md#limit-a-builder-to-some-resources).

### Added in 4.3.0

- `resources.parse(value)` returns a valid resource key or throws an `InvalidResourceError`. Selections from `pick` and `omit` have `parse` too. See [Create resource pages](./resource-layouts.md#validate-a-resource-from-a-url).

### Added in 4.4.0

- A created state's `createRenderState` derives a new state from it. See [Add render states](./render-states.md#derive-a-state).
- `.as()` reuses a state under another name, with an optional `displayName`. See [Add render states](./render-states.md#reuse-a-state-under-another-name).
- `props.include: 'all'` selects every option and preset prop in a render state. See [Add render states](./render-states.md#include-every-option).
- `options` and `props` on shared factories and created states return their schemas. See [Add props and validate them](./props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).
- `defineResourceLayout.withShell` adds a persistent shell on a shared factory or a hosted surface. See [Keep a shell mounted across pages](./shell.md#add-a-shell-to-a-shared-factory).

## What did not change

- Every other export and factory member listed in the [API reference](../reference/index.md).
- Standard Schema props, adapters, composables, lazy loading and hosted surfaces.
- The APIs of the companion packages.

## Checklist

1. Search for calls to renderer factories and rewrite each to the options object.
2. Search `displayName` callbacks for string methods on `path`.
3. Run your type check. The compiler catches both changes.

## Next steps

- [Share one renderer across routes](./renderers.md)
- [Troubleshooting](./troubleshooting.md#resource-config-and-routing)

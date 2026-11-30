---
title: Overview
description: What React Layout does, when to use it, and how its packages fit together.
order: 10
---

React Layout turns one shared page design into typed React components, one for each area of your application. You declare the areas, the values a page can be given and the markup. The library returns components whose props, names and state variants TypeScript infers from that declaration and that are validated when they render.

## A small example

This definition declares two resources, one option and a layout that shows the option. `createResourceLayout` returns a React component for a single resource.

```tsx example=v4/quick-start/step-1.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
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
    render: ({ title, children }) => (
      <main>
        <h1>{title}</h1>
        {children}
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});
```

`UsersPage` is a normal React component. TypeScript knows that `resource` must be `'users'` or `'settings'` and that `title` is required, and the page checks the value of `title` against its schema every time it renders.

## What you get

- Typed pages. Resource keys, option values, component names and state names are inferred from your definition.
- Validated values. Options and props use Standard Schema, so Zod, Valibot, ArkType, Effect and others work, and bad values fail with an error that names the prop.
- State variants. A page can have `Loading`, `Error`, `NotFound` and your own states, each a typed component, such as `<UsersPage.Loading />`.
- Consistent markup. Composables are named slots that every page fills in the same way.
- Typed lookups for routers. A resource config maps resources to the components a router needs.

## What it does not do

React Layout does not route, fetch data or manage forms. It gives your router and your pages typed building blocks. Keep data queries and resource-specific content in your own components and render them inside the pages.

## When to use it

Use it when many pages share one structure, such as an admin area where every resource has a header, a breadcrumb, a loading view and an error view. A single page that is unlike any other does not need it.

## Packages

| Package | Purpose |
| --- | --- |
| `@jfdevelops/react-layout` | The library. Installing it also installs the validator, composables and devtools-core packages. |
| `@jfdevelops/react-layout-adapter-zod`, `-valibot`, `-arktype`, `-effect` | React node and element schemas for each schema library. See [Adapters](./plugins/adapters.md). |
| `@jfdevelops/react-layout-composable-navigation`, `-copy`, `-actions`, `-access`, `-breadcrumb` | Preset composables that carry their own props. See [Preset composables](./plugins/presets.md). |
| `@jfdevelops/react-layout-devtools-react`, `-vite` | A development inspector and its Vite plugin. See [Devtools](./plugins/devtools.md). |

[Installation](./installation.md) lists what each package needs.

## Where to start

1. [Installation](./installation.md) adds the library and a schema library.
2. [Quick start](./quick-start.md) puts a first page on screen.
3. [Build an admin area](./tutorial.md) builds a small multi-file application.
4. [Resources, layouts and pages](./concepts/layouts.md) explains the model behind it.

## Next steps

- [Installation](./installation.md)
- [Quick start](./quick-start.md)
- [Resources, layouts and pages](./concepts/layouts.md)

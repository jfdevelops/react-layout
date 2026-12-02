# @jfdevelops/react-layout

A React library for building resource-based page layouts. Define a shared layout once, then create typed page components for each resource in your app — useful for admin dashboards, CRUD apps, and any UI where many pages share the same shell.

## What it does

- **Define layouts by resource** — group pages under resources like `users`, `settings`, or nested sub-resources.
- **Reuse layout structure** — composable slots (e.g. `Layout`, `Title`, `Content`) keep markup consistent across pages.
- **Type-safe props** — validate and infer layout props with Standard Schema libraries and native React adapters.

## Install

```npm
npm i @jfdevelops/react-layout zod
```

```pnpm
pnpm add @jfdevelops/react-layout zod
```

```yarn
yarn add @jfdevelops/react-layout zod
```

```bun
bun add @jfdevelops/react-layout zod
```

Zod is only an example. Any synchronous Standard Schema library works.

## Quick example

```tsx
import { z } from 'zod';
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLayout, useResource } = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
    description: z.string(),
  },
  layout: {
    composables: (create) => ({
      Layout: create({ name: 'PageLayout' }),
      Title: create({ name: 'PageTitle' }),
    }),
    props: {
      include: { title: true, description: true },
    },
    render: (props, { composables }) => (
      <composables.Layout>
        <ResourceBreadcrumb />
        <composables.Title>{props.title}</composables.Title>
        <p>{props.description}</p>
      </composables.Layout>
    ),
  },
});

function ResourceBreadcrumb() {
  const resource = useResource();

  return <span>{resource}</span>;
}

const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
  description: 'Manage users.',
});
```

Created pages provide their resource to descendants through the definition's `useResource` hook. See [`examples/basic-example`](./examples/basic-example) for a full working app.

## Documentation

The docs are versioned by major. Start with the version you use, or read the [current React docs](./docs/framework/react/v4/overview.md): begin with [installation](./docs/framework/react/v4/installation.md) and the [quick start](./docs/framework/react/v4/quick-start.md), then build a small multi-file app in [Build an admin area](./docs/framework/react/v4/tutorial.md). The [docs contributor guide](./docs/README.md) explains API reference generation.

| Version | Docs |
| --- | --- |
| v4 (current) | [Overview](./docs/framework/react/v4/overview.md), [Quick start](./docs/framework/react/v4/quick-start.md), [API reference](./docs/framework/react/v4/reference/index.md) |
| v3 | [Overview](./docs/framework/react/v3/index.md) |
| v2 | [Overview](./docs/framework/react/v2/index.md) |
| v1 | [Overview](./docs/framework/react/v1/index.md) |
| v0 (legacy, unstable) | [Overview](./docs/framework/react/v0/index.md) |

Popular v4 pages:

- [Build an admin area](./docs/framework/react/v4/tutorial.md): a tutorial across several files
- [Resources, layouts and pages](./docs/framework/react/v4/concepts/layouts.md): the model behind the library
- [Create resource pages](./docs/framework/react/v4/guides/resource-layouts.md): pages, builders and namespaces
- [Add props and validate them](./docs/framework/react/v4/guides/props-and-validation.md): Standard Schema and React values
- [Add render states](./docs/framework/react/v4/guides/render-states.md): Loading, Error, shared and derived states
- [Use composables and presets](./docs/framework/react/v4/guides/composables-and-presets.md)
- [Connect resources to routes](./docs/framework/react/v4/guides/route-components.md)
- [Load pages and states lazily](./docs/framework/react/v4/guides/lazy-loading.md)
- [Inspect layouts during development](./docs/framework/react/v4/guides/develop-and-debug.md)
- [Migrating from v3](./docs/framework/react/v4/guides/migration.md)

Optional packages for schema adapters, preset composables and devtools are listed in the [companion packages table](./docs/framework/react/v4/installation.md#companion-packages).

## Workspace

| Path                     | Description                                                      |
| ------------------------ | ---------------------------------------------------------------- |
| `packages/core`          | `@jfdevelops/react-layout`, the published library                |
| `packages/*`             | Companion packages and the internal packages core installs       |
| `examples/basic-example` | Demo app showing resource layouts in action                      |
| `docs`                   | Docs by framework and major version, plus maintainer notes       |

Contributing: `pnpm install`, then `pnpm build` and `pnpm test`. Tooling, lint and format notes are in [docs/maintainers/development.md](./docs/maintainers/development.md).

## Agent skill

The package ships a `build-react-layouts` skill for coding agents. See [Installation](./docs/framework/react/v4/installation.md#agent-skill) for where to find it.

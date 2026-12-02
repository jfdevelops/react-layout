---
title: Keep a shell mounted across pages
description: Add a shell that stays mounted while pages change inside it, read the current resource and pass it props.
order: 50
---

A shell is chrome that mounts once above your router outlet and stays mounted while pages navigate inside it, such as a sidebar that keeps its scroll position and state. `defineResourceLayout.withLayout` adds one to a definition, and on a shared factory `defineResourceLayout.withShell` does.

In this guide you will:

- define a shell and mount it around the outlet
- add a shell to a shared factory
- read the current resource in the shell
- give the shell props
- render a shell for content that is not a library page

## Define and mount a shell

`defineResourceLayout.withLayout` takes everything `defineResourceLayout` takes, plus a required `shell` block. It returns a `Shell` component with the usual `createResourceLayout` and the other members. `shell` has the same shape as the layout block: `props`, `composables` and `render`, plus an optional `name`.

Mount `Shell` once around your router outlet. Pages created from the same definition tell the nearest `Shell` which resource they render, so the shell can follow navigation without you passing a route parameter.

```tsx example=v4/guides/shell.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { Shell, createResourceLayout } = defineResourceLayout.withLayout({
  resources: ['users', 'posts'],
  options: {
    section: z.string().optional(),
  },
  shell: {
    props: {
      include: {
        section: {
          required: false,
          suppliedVia: 'component',
        },
      },
    },
    render: ({ section }, { resources, children }) => (
      <div>
        <nav>
          {section ?? 'Admin'}: {resources.current ?? 'home'}
        </nav>
        <main>{children}</main>
      </div>
    ),
  },
  layout: {
    render: ({ children }) => <section>{children}</section>,
  },
});

export const UsersPage = createResourceLayout.forResource({
  resource: 'users',
  name: 'UsersPage',
})();

export function App() {
  return (
    <Shell section='People'>
      <UsersPage>The user list</UsersPage>
    </Shell>
  );
}

// Pass `resource` for content that is not a library page.
export function NotFoundRoute() {
  return (
    <Shell resource='users'>
      <p>That user does not exist.</p>
    </Shell>
  );
}
```

In the shell's render context, `resources.current` and `resource` can be `undefined`, because the shell outlives any one page and no page may be mounted yet. `children` is the shell's content region. Render it where page content belongs.

## Add a shell to a shared factory

A shared factory's `defineResourceLayout.withShell` takes the same flat fields as the factory's `defineResourceLayout` (`render`, `props`, `composables`, `name` and `namespace`) plus `shell`. It returns `Shell` with the usual members. Added in 4.4.0.

```tsx example=v4/guides/factory-shell.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
  },
  props: {
    include: {
      title: true,
    },
  },
  composables: (create) => ({
    Heading: create({
      name: 'Heading',
      wrapWith: 'h1',
    }),
  }),
});

const { Shell, createResourceLayout } = factory.defineResourceLayout.withShell({
  shell: {
    render: (_props, { children, resources }) => (
      <div>
        <nav>{resources.current ?? 'home'}</nav>
        <main>{children}</main>
      </div>
    ),
  },
  render: {
    default: ({ title }, { composables }) => (
      <composables.Heading>{title}</composables.Heading>
    ),
    Loading: () => <p>Loading…</p>,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export function App() {
  return (
    <Shell>
      <Users />
    </Shell>
  );
}
```

It differs from `withLayout` in these ways:

- `render` is required.
- The factory's shared `props` and composables apply to the pages, not to the shell. `Shell` takes only `children`, `resource` and what `shell` declares. The shell can include the factory's options.
- Lazy defaults from `defineLazyDefaults` apply to lazy content under the shell.

A hosted surface's `defineResourceLayout.withShell` works the same way, and its pages still need `hostedBy`. See [Attach panes and overlays to a resource](./hosted-surfaces.md).

## What to know

- A page reports its resource only to a `Shell` made by its own definition. A page from another definition, rendered in the same outlet, does not change `resources.current`.
- Shell composables keep a stable identity across navigation, so wrapped chrome is not remounted.
- With `withLayout`, `layout.render` is optional. Leave it out and each page renders its own `children` into the outlet. With `withShell`, `render` is required.
- `Shell` accepts an optional `resource` prop that replaces the reported value. Use it in tests and in routes that render content that is not a library page, as the last example does.
- The shell accepts props of its own. Declare `props.include` and `props.custom` on `shell`. Option values you include with `suppliedVia: 'component'` are passed on `Shell`.
- `withLayout` is on the unbound `defineResourceLayout`. A shared factory and a hosted surface have `defineResourceLayout.withShell` instead. `defineResourceSurfaces` entries also accept a `shell`. See [Attach panes and overlays to a resource](./hosted-surfaces.md).

## Next steps

- [Build navigation from resources](./navigation-links.md)
- [Connect resources to routes](./route-components.md)
- [Resources, layouts and pages](../concepts/layouts.md#one-definition-or-a-shared-factory)

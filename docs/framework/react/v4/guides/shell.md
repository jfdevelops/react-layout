---
title: Keep a shell mounted across pages
description: Add a shell that stays mounted while pages change inside it, read the current resource and pass it props.
order: 50
---

A shell is chrome that mounts once above your router outlet and stays mounted while pages navigate inside it, such as a sidebar that keeps its scroll position and state. `defineResourceLayout.withLayout` adds one to a definition.

In this guide you will:

- define a shell and mount it around the outlet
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

## What to know

- A page reports its resource only to a `Shell` made by its own definition. A page from another definition, rendered in the same outlet, does not change `resources.current`.
- Shell composables keep a stable identity across navigation, so wrapped chrome is not remounted.
- With `withLayout`, `layout.render` is optional. Leave it out and each page renders its own `children` into the outlet.
- `Shell` accepts an optional `resource` prop that replaces the reported value. Use it in tests and in routes that render content that is not a library page, as the last example does.
- The shell accepts props of its own. Declare `props.include` and `props.custom` on `shell`. Option values you include with `suppliedVia: 'component'` are passed on `Shell`.
- `withLayout` exists on the unbound `defineResourceLayout` only. A shared factory does not have it. `defineResourceSurfaces` entries accept a `shell` and use `withLayout` for you. See [Attach panes and overlays to a resource](./hosted-surfaces.md).

## Next steps

- [Build navigation from resources](./navigation-links.md)
- [Connect resources to routes](./route-components.md)
- [Resources, layouts and pages](../concepts/layouts.md#one-definition-or-a-shared-factory)

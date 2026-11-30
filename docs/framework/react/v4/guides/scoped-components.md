---
title: Share one component across resources
description: Create one component that serves several resources, give each resource its own values and components, and bind a resource once.
order: 90
---

A scoped component is one component that serves several resources, such as a directory page that shows users or admins depending on a prop. It renders the layout for the current resource and lets each resource add its own content. Use it when pages differ in content but share their structure and props.

In this guide you will:

- create a scoped component with an entry for each resource
- give each resource its own values
- add per-resource components
- share props and build entries separately
- bind one resource with `asHOF`

## Create a scoped component

`forResources(...)` returns a builder for the resources you list. Its `createComponent` takes an entry for each resource and a `render`. `render` receives the props first and a context second. `context.Root` is the layout for the current resource, and `context.Users` and `context.Admins` render each entry's content.

An entry bakes values into its resource with `props.defined`. A `defined` key becomes an included, optional prop on the bound component, and a value passed at the call site wins.

```tsx example=v4/guides/scoped-component.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'admins'],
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
      <section>
        <h1>{title}</h1>
        {children}
      </section>
    ),
  },
});

const createDirectoryLayout = createResourceLayout.forResources(
  'users',
  'admins',
);

// An entry bakes its own title into the page with `props.defined`.
const usersEntry = createDirectoryLayout.createResourceComponents({
  resource: 'users',
  props: {
    defined: {
      title: 'Users',
    },
  },
  render: () => <p>The user list</p>,
});

const adminsEntry = createDirectoryLayout.createResourceComponents({
  resource: 'admins',
  props: {
    defined: {
      title: 'Admins',
    },
  },
  render: () => <p>The admin list</p>,
});

// One component for both resources.
export const Directory = createDirectoryLayout.createComponent({
  resources: {
    users: usersEntry,
    admins: adminsEntry,
  },
  render: ({ resource }, context) => (
    <context.Root>
      {resource === 'users' ? <context.Users /> : <context.Admins />}
    </context.Root>
  ),
});

export function UsersRoute() {
  return <Directory resource='users' />;
}

// Bind one resource so the component no longer takes `resource`.
export const UsersDirectory = Directory.asHOF()('users');

export function UserTeamRoute() {
  // A call-site value replaces the one baked into the entry.
  return <UsersDirectory title='Team directory' />;
}
```

What to know:

- `context.Root` is built from that entry's options. Rendering it needs an entry for the current resource.
- Option values belong in `props.defined`. They are not fields beside `render` on the entry.
- `asHOF()('users')` removes `resource` from the props. Binding is cached, so rebinding during render never remounts the subtree.
- Each entry can register `components`, available as `context.Users.Toolbar` and as statics on the bound component.
- When the layout defines composables, a bound component also has `makeComposable({ name })` with its resource already set.
- A resource whose capitalized name is `Root` is rejected, because `Root` is the key for the layout. Reserved names such as `makeComposable`, `state`, `props`, `resource` and `displayName`, and the members every function has, cannot be entry names.

## Share props and build entries separately

`createComponent.setProps({ include, custom })` returns a `createComponent` with base props, and a `createResourceComponents` that builds an entry on its own. Entries built this way carry the shared props, so a feature can define its entry in its own file.

```tsx example=v4/guides/scoped-set-props.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'admins'],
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
      <section>
        <h1>{title}</h1>
        {children}
      </section>
    ),
  },
});

const createDirectoryLayout = createResourceLayout.forResources(
  'users',
  'admins',
);

// Props shared by every entry and by the component itself.
const createShared = createDirectoryLayout.createComponent.setProps({
  include: {
    title: true,
  },
  custom: {
    heading: z.string(),
  },
});

// An entry built on its own, so it can live in the feature that owns it.
const usersEntry = createShared.createResourceComponents({
  resource: 'users',
  render: ({ title, heading }) => (
    <p>
      {heading}: {title}
    </p>
  ),
});

export const Directory = createShared({
  resources: {
    users: usersEntry,
    admins: {
      render: ({ title, heading }) => (
        <p>
          {heading}: {title}
        </p>
      ),
    },
  },
  render: ({ resource, title, heading }, context) => (
    <context.Root>
      {resource === 'users' ? (
        <context.Users title={title} heading={heading} />
      ) : (
        <context.Admins title={title} heading={heading} />
      )}
    </context.Root>
  ),
});

export function UsersRoute() {
  return <Directory resource='users' title='Users' heading='Team' />;
}
```

## Errors you may meet

Creating a scoped component throws a `LayoutConfigurationError` for an entry outside the builder's resources, two entries whose capitalized keys collide, a reserved name, or an entry that has both `render` and `lazy`. Rendering `context.Root` or one of its members outside the component also throws. To split an entry's content into its own chunk, see [Load pages and states lazily](./lazy-loading.md#split-scoped-content).

## Next steps

- [Load pages and states lazily](./lazy-loading.md)
- [Connect resources to routes](./route-components.md)
- [Attach panes and overlays to a resource](./hosted-surfaces.md)

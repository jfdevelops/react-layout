---
title: Create resource pages
description: Declare resources, create pages for one or several resources, choose a component shape and read the current resource.
order: 10
---

A definition gives you `createResourceLayout`, and you call it to make pages. This guide covers the ways to create pages and to read the resource a page belongs to. [Resources, layouts and pages](../concepts/layouts.md) explains the model behind them.

In this guide you will:

- declare resources, including nested ones
- create one page, or several pages for one resource
- limit a builder to some resources
- choose between a callable component and a namespace object
- read the current resource from a child component
- validate a resource that comes from a URL

## Declare resources

A resource is a string. A resource with children is an object with `value` and `subResources`.

```ts
const resources = [
  'dashboard',
  {
    value: 'users',
    subResources: ['admins'],
  },
  'settings',
];
```

Pass the list to `defineResourceLayout` or `createDefinedResourceLayout`. The library keeps the exact string literals. To write the list in another file with the same precision, build it with `defineResourceLayout.defineResources(...)`, which returns a literal tuple without `as const`.

## Create a page

`createResourceLayout` takes the `resource`, any option values the layout needs, and optionally a `name`. It returns a React component.

```tsx
const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});
```

`resource` must be a declared top-level key. Without `name`, the page is called `UsersLayout`. See [Name generated components](./naming.md) for conventions.

## Create several pages for one resource

`forResource` binds a resource once and returns a builder you call for each page. Required options stay required, and the builder can be called with no argument when nothing is required.

`setDefaults` fills options that a later call leaves out. A later call can also pass a function that receives the default and returns the new value.

```tsx example=v4/guides/for-resource.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: [
    {
      value: 'users',
      subResources: ['admins'],
    },
    'settings',
  ],
  options: {
    title: z.string(),
    description: z.string().optional(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: 'optional',
      },
    },
    render: ({ title, description }) => (
      <header>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </header>
    ),
  },
});

// Bind one resource, then create several pages from it.
const createUsersPage = createResourceLayout.forResource({
  resource: 'users',
});

export const UsersPage = createUsersPage({
  name: 'UsersPage',
  title: 'Users',
});

export const UserDirectoryPage = createUsersPage({
  name: 'UserDirectoryPage',
  title: 'User directory',
  description: 'Everyone with an account',
});

// Defaults fill options that a call leaves out.
const createSettingsPage = createResourceLayout
  .forResource({
    resource: 'settings',
  })
  .setDefaults({
    title: 'Settings',
  });

export const SettingsPage = createSettingsPage({
  name: 'SettingsPage',
});

export const BillingSettingsPage = createSettingsPage({
  name: 'BillingSettingsPage',
  title: 'Billing settings',
});
```

## Limit a builder to some resources

`forResources` returns a builder that creates pages for the resources you list. A resource outside the list is a compile error. Pass the keys as arguments, or pass an object with `resources` and a `name` that applies to every page the builder creates. The `name` callback receives the capitalized resource.

```tsx example=v4/guides/for-resources.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings', 'billing'],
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

// A builder that only accepts the listed resources.
const createAdminPage = createResourceLayout.forResources('users', 'settings');

export const UsersPage = createAdminPage({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});

createAdminPage({
  // @ts-expect-error 'billing' is outside this builder's resources.
  resource: 'billing',
  title: 'Billing',
});

// The object form also sets a name for every page the builder creates.
const createAccountPage = createResourceLayout.forResources({
  resources: ['settings', 'billing'],
  name: (resource) => `${resource}Page`,
});

export const BillingPage = createAccountPage({
  resource: 'billing',
  title: 'Billing',
});

// The builder keeps its own resource accessor.
export const accountResources = createAccountPage.resources();
```

Since 4.2.0 a scoped builder also has `resources`, an accessor limited to its resources. Scoped builders also create components shared across resources. See [Share one component across resources](./scoped-components.md).

## Choose a component shape

By default a page is a callable component with its states attached. Set `namespace: true` on the definition, the factory or one `createResourceLayout` call to return an object with `Root` and the states instead. Editor completion on that object then suggests only `Root` and the states.

```tsx example=v4/namespace.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const definition = defineResourceLayout({
  resources: ['users'],
  namespace: true,
  layout: {
    render: {
      default: () => <p>Users</p>,
      Loading: () => <p>Loading users</p>,
    },
  },
});

const Users = definition.createResourceLayout({
  resource: 'users',
  name: 'Users',
});

export const Callable = definition.createResourceLayout({
  resource: 'users',
  name: 'Callable',
  namespace: false,
});

export function Screen() {
  return (
    <>
      <Users.Root />
      <Users.Loading />
      <Callable />
    </>
  );
}
```

The closest setting wins: creation call, then definition, then factory. Omitting `namespace` everywhere means `false`. In namespace mode `Root` is reserved as a state name, and `makeComposable` and the component's metadata live on `Root`.

## Read the current resource

Every page provides its resource to its children. `useResource()` returns it, typed as your resource keys. Outside a page, wrap content in `ResourceProvider` and give it a `resource`. Calling `useResource` with neither throws a `MissingResourceProviderError`.

## Validate a resource from a URL

A URL gives you a string. `resources.isResource(value)` narrows it, and `resources.parse(value)` returns a valid key or throws an `InvalidResourceError` that lists the keys. Only top-level keys are accepted. Use a resource config's `isSubResourceKey` for sub-resources. See [Connect resources to routes](./route-components.md). Added in 4.3.0.

```tsx example=v4/guides/parse-resource.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { resources, createResourceLayout, ResourceProvider, useResource } =
  defineResourceLayout({
    resources: ['users', 'settings'],
    layout: {
      render: ({ children }) => <section>{children}</section>,
    },
  });

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

function ResourceLabel() {
  // Works in any descendant of a page or a ResourceProvider.
  const resource = useResource();

  return <span>{resource}</span>;
}

export function UsersPanel() {
  return (
    <UsersPage>
      <ResourceLabel />
    </UsersPage>
  );
}

// Outside a page, provide the resource yourself.
export function SettingsLabel() {
  return (
    <ResourceProvider resource='settings'>
      <ResourceLabel />
    </ResourceProvider>
  );
}

// Validate a value that comes from a URL before using it as a resource.
export function readResource(segment: string) {
  return resources.parse(segment);
}
```

## Next steps

- [Add props and validate them](./props-and-validation.md)
- [Add render states](./render-states.md)
- [Name generated components](./naming.md)
- [Connect resources to routes](./route-components.md)

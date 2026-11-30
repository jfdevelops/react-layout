---
title: Quick start
description: Define a layout, render a resource page, add a prop and a Loading state, and see a validation error.
order: 30
---

You will build a page for a `users` resource, add a prop that only that page's callers pass, add a loading state and see what a wrong value does. It takes about ten minutes.

## Before you start

[Install](./installation.md) React Layout and Zod in a React 18 or newer project. The examples use `.tsx` files.

## 1. Define the layout and create a page

A definition declares your resources, the options a page can be given, and the markup. `props.include` lists the options the markup receives, and `title: true` makes `title` required when you create a page.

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

`createResourceLayout` returns a React component for one resource. `resource` must be one of the resources you declared, and `title` is checked against its schema. Passing `resource: 'user'` is a type error.

## 2. Render the page

Render `UsersPage` like any component. Whatever you put inside it arrives as `children`.

```tsx example=v4/quick-start/step-2.tsx
import { UsersPage } from './step-1';

export function UsersRoute() {
  return (
    <UsersPage>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}
```

Keep data queries and other page-specific content in your own components and render them inside the page.

## 3. Add a prop for callers

`props.custom` declares props that callers pass when they render the page, as opposed to options you set once when you create it. A custom prop uses the same schemas as options.

```tsx example=v4/quick-start/step-3.tsx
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
      custom: {
        subtitle: z.string().optional(),
      },
    },
    render: ({ title, subtitle, children }) => (
      <main>
        <h1>{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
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

export function UsersRoute() {
  return (
    <UsersPage subtitle='People who can sign in'>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}
```

`subtitle` is optional because its schema allows `undefined`. TypeScript knows the type of every prop the render callback receives.

## 4. Add a Loading state

A state is a named variant of the page. Setting `layout.render` to an object declares several. `default` is required and is the page itself. Every other key becomes a component on the page.

```tsx example=v4/quick-start/step-4.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    render: {
      default: {
        props: {
          include: {
            title: true,
          },
          custom: {
            subtitle: z.string().optional(),
          },
        },
        render: ({ title, subtitle, children }) => (
          <main>
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
            {children}
          </main>
        ),
      },
      Loading: () => <p>Loading…</p>,
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});

export function UsersRoute({ isLoading }: { isLoading: boolean }) {
  if (isLoading) {
    return <UsersPage.Loading />;
  }

  return (
    <UsersPage subtitle='People who can sign in'>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}
```

With states, the default state declares its own `props`, because each state has its own contract. `<UsersPage.Loading />` renders without a title because it declares no props of its own. `Loading`, `Error` and `NotFound` are suggested names, and you can add any other name.

## 5. See a validation error

The page validates its values with the schemas each time it renders. TypeScript catches a wrong value first.

```tsx example=v4/quick-start/step-5.tsx
import { UsersPage } from './step-3';

export function InvalidUsersRoute() {
  return (
    // @ts-expect-error The subtitle prop is a string, not a number.
    <UsersPage subtitle={42}>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}
```

If a wrong value reaches the page anyway, for example from untyped data, rendering throws a `PropError`. For a subtitle of `42`, its message is `Invalid prop "subtitle": ` followed by the schema library's message. The error also exposes `path`, `resource` and `layoutName`. See [PropError](./errors/prop.md).

## Next steps

- [Build an admin area](./tutorial.md) organizes a larger application across files.
- [Resources, layouts and pages](./concepts/layouts.md) explains how the pieces fit.
- [Options and props](./concepts/props.md) explains where values come from and when they are validated.
- [Render states](./concepts/states.md) explains states.

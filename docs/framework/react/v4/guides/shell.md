---
title: Keep a shell mounted across pages
description: Add a shell that stays mounted while pages change inside it, read the current resource and pass it props.
order: 50
---

A shell is shared UI around child content that stays mounted while the child pages change, such as a sidebar that keeps its scroll position and state. `defineResourceLayout.withLayout` adds one to a definition, and on a shared factory `defineResourceLayout.withShell` does.

In this guide you will:

- define a shell and mount it around changing child content
- add a shell to a shared factory
- read the current resource in the shell
- give the shell props
- share hooks and data between the shell, pages and descendant components
- keep a list on screen beside an open item
- render a shell for content that is not a library page

## Define and mount a shell

`defineResourceLayout.withLayout` takes everything `defineResourceLayout` takes, plus a required `shell` block. It returns a `Shell` component with the usual `createResourceLayout` and the other members. `shell` has the same shape as the layout block: `props`, `composables` and `render`, plus an optional `name`.

Mount `Shell` once around the content that changes. Pages created from the same definition tell the nearest `Shell` which resource they render. You can select that content with ordinary React state, as shown below, or use a router in an application that needs one.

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
export function CustomContent() {
  return (
    <Shell resource='users'>
      <p>Custom content for users.</p>
    </Shell>
  );
}
```

In the shell's render context, `resources.current` and `resource` can be `undefined`, because the shell outlives any one page and no page may be mounted yet. `children` is the shell's content region. Render it where page content belongs.

## Configure a definition in stages

Use `defineResourceLayout.config({ resources, options, name, namespace })` when you want to reuse configuration or add shared context. Only `resources` is required. The returned builder accepts `{ layout }` when called, or `{ shell, layout? }` through `.withLayout()`. Both paths return the usual definition helpers, including `createResourceLayout`.

Add `.withContext({ props, render })` between configuration and finalization when pages or the shell need shared hook state or derived data. `props.include` selects configured options; `props.custom` declares additional inputs. `render` is a named custom hook that returns the shared value. Each stage returns a new builder, so you can reuse the same configuration without changing earlier stages.

## Share hooks and data with a shell

Finalize the context builder with `.withLayout()` and pass its context inputs on `Shell`. The provider mounts internally. `shell.render` and `layout.render`, including inline render states, receive the shared value as `context` in their second argument. Descendants read it through the finalized definition's `useContext()` hook.

```tsx example=v4/guides/shared-context.tsx
import { useState } from 'react';
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

export const defineSharedLayout = defineResourceLayout
  .config({
    resources: ['users', 'posts'],
    options: {
      section: z.string().default('Example'),
    },
  })
  .withContext({
    props: {
      include: {
        section: {
          required: true,
          suppliedVia: 'component',
        },
      },
      custom: {
        initialCount: z.number().default(0),
      },
    },
    render: function useSharedContext({ section, initialCount }) {
      const [count, setCount] = useState(initialCount);

      return {
        section,
        count,
        setCount,
      };
    },
  });

const sharedLayout = defineSharedLayout.withLayout({
  shell: {
    render: (_props, { context, children }) => (
      <div>
        <nav>
          {context.section}: {context.count}
        </nav>
        <main>{children}</main>
      </div>
    ),
  },
  layout: {
    render: (_props, { context, resources }) => (
      <section>
        <h1>
          {context.section}: {resources.current}
        </h1>
        <IncrementButton />
      </section>
    ),
  },
});

function IncrementButton() {
  const { count, setCount } = sharedLayout.useContext();

  return (
    <button type='button' onClick={() => setCount((value) => value + 1)}>
      Count: {count}
    </button>
  );
}

const UsersPage = sharedLayout.createResourceLayout.forResource({
  resource: 'users',
})();

const PostsPage = sharedLayout.createResourceLayout.forResource({
  resource: 'posts',
})();

export function App() {
  const [resource, setResource] = useState<'users' | 'posts'>('users');

  return (
    <sharedLayout.Shell section='Example' initialCount={2}>
      <button type='button' onClick={() => setResource('users')}>
        Show users
      </button>
      <button type='button' onClick={() => setResource('posts')}>
        Show posts
      </button>
      {resource === 'users' ? <UsersPage /> : <PostsPage />}
    </sharedLayout.Shell>
  );
}
```

This example uses only React state to switch between two child pages; it does not require a router or application framework. Click the count button, then use Show users and Show posts to change the page. The count updates in both the page and shell and remains unchanged when you switch pages. Each mounted `Shell` owns one producer instance, and its hook state resets when that shell unmounts. Shell-backed pages consume that provider; they do not create another producer instance. Two mounted shells have independent state.

The producer's return type is inferred in `.withContext()` before either render callback is checked. No property order between `shell` and `layout` is required, and you do not repeat context input types.

## Share context without a shell

Call the context builder directly with `{ layout }` to finalize a definition without a shell. This example reuses `defineSharedLayout` exported by the previous example:

```tsx example=v4/guides/plain-context.tsx
import { defineSharedLayout } from './shared-context';

const sharedLayout = defineSharedLayout({
  layout: {
    render: (_props, { context }) => (
      <section>
        <h1>{context.section}</h1>
        <button
          type='button'
          onClick={() => context.setCount((count) => count + 1)}
        >
          Count: {context.count}
        </button>
      </section>
    ),
  },
});

const UsersPage = sharedLayout.createResourceLayout.forResource({
  resource: 'users',
})();

export function StandaloneExample() {
  return <UsersPage section='Example' initialCount={2} />;
}
```

Supply component-sourced context options and custom context props on each generated page or state component. Config-sourced options are supplied when creating the resource layout, following the usual [prop rules](../concepts/props.md). Each mounted plain layout owns an internal provider, so two instances of the same page have independent hook state. Unmounting the layout resets that state. Internal loading and error views reuse the provider above them.

Both finalizations expose a typed `useContext()`. Each finalized definition owns its context identity, even when two definitions come from the same builder. Use the hook from the definition whose layout or shell wraps the component.

The producer follows custom hook rules: name it with a `use` prefix and call hooks unconditionally at the top level. Its result can also contain ordinary values, functions and derived data. It runs again when its inputs or hook state change. Existing providers that its hooks read must wrap the owning layout or `Shell`.

The producer's second argument exposes `resources`, `resource`, `name` and `inProps`. A plain layout supplies its resource and component name. With a shell, `resource` and `resources.current` can be `undefined` before a page reports its resource. The producer accepts props declared in its own `props` contract; page-specific render props do not automatically become producer inputs.

Calling the returned hook outside a matching layout or shell throws a `LayoutConfigurationError`. Definitions finalized without `.withContext()` do not expose `useContext`. Builders expose finalization methods; component factories and the context hook are available only after finalization.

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

## Keep a list beside its detail

When opening an item should leave the list on screen, make the list the shell and the item its page. The list keeps its scroll position and state while the item loads, fails, changes or closes.

```tsx example=v4/guides/list-and-detail.tsx
import type { ReactNode } from 'react';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
});

const { Shell, createResourceLayout } = defineResourceLayout.withShell({
  shell: {
    name: 'ReportList',
    render: (_props, { children, resources }) => {
      const isOpen = resources.current !== undefined;

      return (
        <div data-open={isOpen}>
          <ul>
            <li>Sales</li>
            <li>Traffic</li>
          </ul>
          {children}
        </div>
      );
    },
  },
  render: {
    default: () => <article>One report</article>,
    Loading: () => <p>Loading the report…</p>,
    Error: () => <p role='alert'>The report failed.</p>,
    NotFound: () => <p>That report does not exist.</p>,
  },
});

export const ReportPage = createResourceLayout({
  resource: 'reports',
});

// The parent route renders the list around its outlet.
export function ReportsRoute({ outlet }: { outlet: ReactNode }) {
  return <Shell>{outlet}</Shell>;
}
```

The child route renders `ReportPage` and its states. Every state reports its resource, so `resources.current` is set while an item is open, including while it loads or is not found, and is `undefined` when none is open.

- Render `children` in every branch of the shell. If an empty list returns early without them, a not-found message for the open item never appears.
- The resource is reported once a state has mounted, so `resources.current` is `undefined` in server-rendered HTML, and while a lazy page or state shows a fallback that is not one of the layout's states, unless a mounted page around it already reports the resource. Pass `resource` to `Shell` when the route already knows an item is open.

## What to know

- A page reports its resource only to a `Shell` made by its own definition. A page from another definition, rendered in the same outlet, does not change `resources.current`.
- Shell composables keep a stable identity across navigation, so wrapped chrome is not remounted.
- With `withLayout`, `layout.render` is optional. Leave it out and each page renders its own `children` into the shell’s content region. With `withShell`, `render` is required.
- `Shell` accepts an optional `resource` prop that replaces the reported value. Use it in tests or when rendering content that is not a library page, as the first example’s `CustomContent` component does.
- The shell accepts props of its own. Declare `props.include` and `props.custom` on `shell`. Option values you include with `suppliedVia: 'component'` are passed on `Shell`.
- `withLayout` is on the unbound `defineResourceLayout`. A shared factory and a hosted surface have `defineResourceLayout.withShell` instead. `defineResourceSurfaces` entries also accept a `shell`. See [Attach panes and overlays to a resource](./hosted-surfaces.md).

## Next steps

- [Build navigation from resources](./navigation-links.md)
- [Connect resources to routes](./route-components.md)
- [Resources, layouts and pages](../concepts/layouts.md#one-definition-or-a-shared-factory)

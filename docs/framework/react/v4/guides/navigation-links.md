---
title: Build navigation from resources
description: Create navigation links with labels, hrefs and icons, group them, and keep values per resource.
order: 60
---

`createResourceLinks` turns your resources into navigation entries. It comes from your definition, so the editor suggests your resources as keys. This guide covers links, icons, groups and per-resource values.

In this guide you will:

- create links with labels, hrefs and hashes
- add icons and active icons
- group links and resolve their icons for the active resource
- keep values per resource

## Create links

`createResourceLinks` takes an object keyed by resource, where each entry has a `label` and optional `href`, `hash`, `icon` and `activeIcon`. It returns an array of links. Each link has `href`, `label`, `resource`, `icon` (`null` when you give none) and `activeIcon`.

| Field | Default | Notes |
| --- | --- | --- |
| `href` | `'/'` | A string, or a function of the resource. |
| `hash` | The resource name | A string or a function. A leading `#` is removed. |
| `link.href.given` | | What you wrote. |
| `link.href.full` | | `href` plus `#hash`, or just `href` when it already contains a `#`. |

```tsx example=v4/guides/links.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLinks } = defineResourceLayout({
  resources: ['users', 'posts', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// `href` defaults to '/', and the hash defaults to the resource name.
export const links = createResourceLinks({
  users: {
    label: 'Users',
    // A string, or a function of the resource.
    href: (resource) => `/directory/${resource}`,
    icon: <span aria-hidden='true'>U</span>,
    activeIcon: <span aria-hidden='true'>U!</span>,
  },
  posts: {
    label: 'Posts',
    href: '/blog',
    hash: 'latest',
  },
  settings: {
    label: 'Settings',
  },
});

// Each entry has the split href, its label and the resource.
export const hrefs = links.map((link) => link.href.full);

export function Navigation() {
  return (
    <nav>
      {links.map((link) => (
        <a key={link.resource} href={link.href.full}>
          {link.icon}
          {link.label}
        </a>
      ))}
    </nav>
  );
}
```

A link that is not an object with a string `label`, or has an `href` or `hash` that is not a string or a function, throws a `LayoutConfigurationError` that names the resource. The keys may be any string, not only declared resources.

## Group links

`createResourceLinks.withGroups` takes a list of groups, each with optional `id`, `label`, `icon` and `activeIcon`, and `links`. At least one group is required. Group ids are derived from the index, label and link keys unless you set `id`, so they are stable without random values at module scope.

- Call the result with the active resource, `groups('users')`, to resolve icons that depend on it.
- `groups.findResource(resource)` returns the group that holds a resource, or `undefined`.
- `defineIcon(render)` builds an icon renderer. The render function receives the resources accessor, with `current`, and the icon component you give it. `defineIcon.input(...)` adds typed inputs.
- `createResourceMap` keeps a value for each resource next to the links, with `get(resource)` and `isValidResource(value)`.

```tsx example=v4/guides/link-groups.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import type { ReactNode } from 'react';

const { createResourceLinks } = defineResourceLayout({
  resources: ['users', 'posts', 'settings'],
  layout: {
    render: () => <main />,
  },
});

type Icon = (props: { fill?: string }) => ReactNode;

function PeopleIcon({ fill }: { fill?: string }) {
  return <svg fill={fill} aria-hidden='true' />;
}

// An icon renderer that fills the icon while its group is current.
const defineGroupIcon = createResourceLinks.defineIcon<Icon>(
  ({ resource, Icon: GroupIcon }) => (
    <GroupIcon fill={resource.current === 'users' ? 'currentColor' : 'none'} />
  ),
);

export const groups = createResourceLinks.withGroups([
  {
    label: 'Directory',
    icon: defineGroupIcon(PeopleIcon),
    links: {
      users: {
        label: 'Users',
      },
      posts: {
        label: 'Posts',
      },
    },
  },
  {
    label: 'Admin',
    links: {
      settings: {
        label: 'Settings',
      },
    },
  },
]);

// Calling the groups with the current resource resolves their icons.
export const activeGroups = groups('users');

// Find the group that holds a resource.
export const directory = groups.findResource('posts');

// Keep per-resource values next to the links.
export const routes = groups.createResourceMap({
  users: {
    to: '/users',
  },
  posts: {
    to: '/posts',
  },
});

export function pathFor(value: unknown) {
  if (routes.isValidResource(value)) {
    return routes.get(value).to;
  }

  return '/';
}
```

`createResourceMap` throws for a resource that is not declared, and for the keys `get` and `isValidResource`, which it uses for its own members.

## Next steps

- [Keep a shell mounted across pages](./shell.md)
- [Connect resources to routes](./route-components.md)

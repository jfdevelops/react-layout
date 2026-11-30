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

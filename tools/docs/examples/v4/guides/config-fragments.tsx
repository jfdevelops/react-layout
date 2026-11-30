import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'groups'],
  layout: {
    render: () => <main />,
  },
});

// Each feature builds the fragment for its own resource.
export const usersConfig = createResourceConfig.forResource('users', {
  component: <p>Users</p>,
  pendingComponent: <p>Loading users…</p>,
});

export const groupsConfig = createResourceConfig.forResource('groups', {
  component: <p>Groups</p>,
});

// Spread the fragments into the complete config.
export const config = createResourceConfig({
  ...usersConfig,
  ...groupsConfig,
});

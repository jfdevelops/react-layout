import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['users', 'groups'],
});

const { createResourceConfig, createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>Users</p>,
    Loading: () => <p>Loading users…</p>,
    Detail: () => <p>One user</p>,
    DetailNotFound: () => <p>No such user</p>,
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
});

const GroupsPage = defineResourceLayout({
  render: {
    default: () => <p>Groups</p>,
  },
}).createResourceLayout({
  resource: 'groups',
});

export const config = createResourceConfig({
  // component, pendingComponent, detail.component and detail.notFoundComponent
  users: createResourceConfig.fromPage(UsersPage),
  // component only: this page has no other states
  groups: createResourceConfig.fromPage(GroupsPage),
});

const LazyUsersPage = defineResourceLayout.lazy({
  resource: 'users',
  load: async () => ({
    UsersPage,
  }),
});

// A lazy page needs its states listed.
export const lazyUsers = createResourceConfig.fromPage(LazyUsersPage, {
  states: ['Loading', 'Detail', 'DetailNotFound'],
});

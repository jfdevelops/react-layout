import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['users', 'groups', 'reports'],
});

const { createResourceConfig, createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>All items</p>,
    Loading: () => <p>Loading the items…</p>,
    NotFound: () => <p>No items found</p>,
    Detail: () => <p>One item</p>,
    DetailLoading: () => <p>Loading the item…</p>,
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
});

const GroupsPage = createResourceLayout({
  resource: 'groups',
});

const ReportsPage = createResourceLayout({
  resource: 'reports',
});

const fromPage = createResourceConfig.forStates(['Loading', 'NotFound']);

export const config = createResourceConfig({
  // Uses the preset states.
  users: fromPage(UsersPage),
  // Adds to the preset states.
  groups: fromPage(GroupsPage, {
    states: (current) => [...current, 'Detail', 'DetailLoading'],
  }),
  // Replaces the preset states.
  reports: fromPage(ReportsPage, {
    states: ['Loading'],
  }),
});

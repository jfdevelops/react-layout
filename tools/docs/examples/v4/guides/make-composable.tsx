import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    composables: (create) => ({
      Layout: create({
        name: 'PageLayout',
        wrapWith: 'section',
      }),
      Header: create({
        name: 'PageHeader',
        wrapWith: 'header',
      }),
      Content: create({
        name: 'PageContent',
        wrapWith: 'div',
      }),
    }),
    render: (_props, { composables }) => (
      <composables.Layout>
        <composables.Header>Users</composables.Header>
        <composables.Content>Everyone with an account</composables.Content>
      </composables.Layout>
    ),
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

// `Layout` becomes the root, with the other composables attached to it.
const UsersDetail = UsersPage.makeComposable({
  name: 'UsersDetail',
});

export function UsersDetailRoute() {
  return (
    <UsersDetail>
      <UsersDetail.Header>User detail</UsersDetail.Header>
      <UsersDetail.Content>Ada Lovelace</UsersDetail.Content>
    </UsersDetail>
  );
}

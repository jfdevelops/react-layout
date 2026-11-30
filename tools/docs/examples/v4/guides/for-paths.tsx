import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'groups'],
  layout: {
    render: () => <main />,
  },
});

const config = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
  },
  groups: {
    component: <p>Groups</p>,
    errorComponent: <p>Groups failed</p>,
  },
});

// A component that reads its resource and slot from props.
export const ResourceView = config
  .forPaths('$resource.$component')
  .addParams({
    include: {
      path: true,
    },
  })
  .render(({ params, getComponentForPath }) =>
    getComponentForPath('$resource.$component')(params),
  )
  .setDisplayName(({ params }) => `${params.resource}View`);

export function GroupsFailure() {
  return <ResourceView resource='groups' component='errorComponent' />;
}

// Bind the resource once and pass only the slot afterwards.
export const createResourceView = ResourceView.asHOF({
  args: {
    resource: true,
  },
});

export const UsersView = createResourceView('users');

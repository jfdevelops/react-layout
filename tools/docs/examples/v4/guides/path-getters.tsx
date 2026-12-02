import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: [
    {
      value: 'users',
      subResources: ['admins'],
    },
    'groups',
  ],
  layout: {
    render: () => <main />,
  },
});

const config = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
    detail: {
      component: <p>User detail</p>,
      errorComponent: <p>User detail failed</p>,
    },
    admins: {
      component: <p>Admins</p>,
    },
  },
  groups: {
    component: <p>Groups</p>,
    detail: {
      component: <p>Group detail</p>,
    },
  },
});

// Variables start with `$`; a fixed segment limits the resources allowed.
const getDetail = config.createGetComponent('$resource.detail.$component');

export const userDetailError = getDetail({
  resource: 'users',
  component: 'errorComponent',
});

// A slot that is not configured on that node gives `null`.
export const groupDetailError = getDetail({
  resource: 'groups',
  component: 'component',
});

// A path without variables returns the component when called with no arguments.
export const adminsPage = config.createGetComponent('users.admins.component')();

// Narrow a value from the URL before using it as a sub-resource.
export function readSubResource(segment: string) {
  if (
    config.isSubResourceKey(segment, {
      resource: 'users',
    })
  ) {
    // segment: 'admins'
    return config.getComponent({
      resource: 'users',
      subResource: segment,
    });
  }

  return null;
}

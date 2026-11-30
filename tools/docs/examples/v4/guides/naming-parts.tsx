import {
  createDefinedResourceLayout,
  defineLayoutName,
} from '@jfdevelops/react-layout';

// Declare the parts of a naming convention yourself.
const pageName = defineLayoutName
  .defineParts({
    area: 'string',
    version: 'number',
  })
  .namingFn({
    pattern: ({ resource, capitalize }, parts) =>
      `${parts.area}${capitalize(resource)}V${parts.version}`,
  });

const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  name: pageName({
    area: 'Admin',
    version: 1,
  }),
});

const definition = layouts.defineResourceLayout({
  render: () => <div />,
});

// displayName: 'AdminUsersV1'
export const Users = definition.createResourceLayout({
  resource: 'users',
});

// displayName: 'BillingSettingsV2'
export const Settings = definition.createResourceLayout({
  resource: 'settings',
  name: pageName({
    area: 'Billing',
    version: 2,
  }),
});

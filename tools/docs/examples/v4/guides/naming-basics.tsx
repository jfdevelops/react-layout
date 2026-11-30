import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  // A default for every page the factory's definitions create.
  name: ({ resource, capitalize }) => `${capitalize(resource)}Screen`,
});

const definition = factory.defineResourceLayout({
  render: {
    default: () => <p>Page</p>,
    Loading: () => <p>Loading</p>,
  },
});

// displayName: 'UsersScreen'
export const Users = definition.createResourceLayout({
  resource: 'users',
});

// A name on the call wins. displayName: 'AccountSettings'
export const Settings = definition.createResourceLayout({
  resource: 'settings',
  name: 'AccountSettings',
});

// A callback also receives the declared state names.
export const Directory = definition.createResourceLayout({
  resource: 'users',
  name: ({ resource, capitalize, states }) =>
    states.includes('Loading')
      ? `${capitalize(resource)}Async`
      : `${capitalize(resource)}Static`,
});

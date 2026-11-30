import { defineResourceLayout } from '@jfdevelops/react-layout';

const { resources, createResourceLayout } = defineResourceLayout({
  resources: [
    'dashboard',
    {
      value: 'settings',
      subResources: ['profile', 'billing'],
    },
  ],
  layout: {
    render: (_props, { resources: current }) => <p>{current.current}</p>,
  },
});

export const SettingsPage = createResourceLayout({
  resource: 'settings',
});

export function readResource(value: unknown) {
  if (!resources.isResource(value)) {
    return null;
  }

  // value: 'dashboard' | 'settings'
  return value;
}

// Throws an InvalidResourceError that lists the valid keys.
export const parsed = resources.parse('settings');

// Selections keep a subset of the declared resources.
const publicResources = resources.pick('dashboard');

export const publicKey = publicResources.parse('dashboard');

export const withoutDashboard = resources.omit('dashboard')();

// The normalized definitions, with every entry in `{ value }` form.
export const normalized = resources();

import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-zod';

const { resources } = defineResourceLayout({
  resources: [
    'dashboard',
    {
      value: 'settings',
      subResources: ['profile', 'billing'],
    },
  ],
  layout: {
    render: () => <main />,
  },
});

// z.infer: 'dashboard' | 'settings'
export const topLevel = createResourceSchema(resources);

// Include nested resources by name or by dot path.
export const names = createResourceSchema(resources, {
  nested: 'names',
});

export const paths = createResourceSchema(resources, {
  nested: 'paths',
});

// An array of resources instead of one.
export const list = createResourceSchema(resources, {
  format: 'array',
});

// A selection from the accessor.
export const picked = createResourceSchema(resources.pick('dashboard'));

// Call an accessor method with its arguments.
export const omitted = createResourceSchema(resources.omit, {
  args: ['dashboard'],
});

export const parsed = paths.parse('settings.billing');

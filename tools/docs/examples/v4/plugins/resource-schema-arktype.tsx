import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-arktype';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A native ArkType type of the resource keys.
export const resourceSchema = createResourceSchema(resources);

export const parsed = resourceSchema.assert('settings');

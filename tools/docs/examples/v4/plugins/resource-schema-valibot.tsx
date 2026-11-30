import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-valibot';
import * as v from 'valibot';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A native Valibot picklist of the resource keys.
export const resourceSchema = createResourceSchema(resources);

export const parsed = v.parse(resourceSchema, 'settings');

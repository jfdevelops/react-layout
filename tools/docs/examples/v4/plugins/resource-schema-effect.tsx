import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-effect';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A Standard Schema of the resource keys, converted from an Effect schema.
export const resourceSchema = createResourceSchema(resources);

export const validate = resourceSchema['~standard'].validate;

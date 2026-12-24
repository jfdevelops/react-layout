import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
  onLazyError: (error, { resource }) => {
    navigator.sendBeacon(
      '/api/errors',
      JSON.stringify({
        code: error.code,
        message: error.message,
        resource,
      }),
    );
  },
});

export const Appointments = defineResourceLayout.lazy({
  resource: 'appointments',
  load: () => import('../appointments-layout'),
});

import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
  onRenderError: (error, { componentStack }) => {
    navigator.sendBeacon(
      '/api/errors',
      JSON.stringify({
        resource: error.resource,
        state: error.state,
        cause: String(error.cause),
        componentStack,
      }),
    );
  },
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <h1>Reports</h1>,
    Error: () => <p role='alert'>The report could not be shown.</p>,
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});

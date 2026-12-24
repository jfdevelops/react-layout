import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

// Stands in for the not-found signal your router throws.
class NotFoundSignal extends Error {}

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <p>All reports</p>,
    Error: () => <p role='alert'>The reports failed.</p>,
    Detail: () => <p>One report</p>,
    DetailLoading: () => <p>Loading the report…</p>,
    DetailError: (_props, { retry }) => (
      <div role='alert'>
        <p>The report failed.</p>
        <button type='button' onClick={retry}>
          Try again
        </button>
      </div>
    ),
  },
  // A failure in one of these states shows DetailError.
  errorStates: {
    Detail: 'DetailError',
    DetailLoading: 'DetailError',
  },
  // The router handles its own signals.
  rethrow: (error) => error instanceof NotFoundSignal,
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});

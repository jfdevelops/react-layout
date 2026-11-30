import {
  createDefinedResourceLayout,
  isLazyResourceError,
} from '@jfdevelops/react-layout';

const { defineLazyDefaults } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
});

// Handle each failure on its own, with a fallback for the rest.
const LazyError = defineLazyDefaults.createRenderState({
  state: 'Error',
  render: {
    resourceModuleLoad: ({ error, retry }) => (
      <div role='alert'>
        <p>Could not download {error.resource}. Check your connection.</p>
        <button type='button' onClick={retry}>
          Try again
        </button>
      </div>
    ),
    fallback: ({ error }) => <p role='alert'>{error.message}</p>,
  },
});

const LazyLoading = defineLazyDefaults.createRenderState({
  state: 'Loading',
  render: ({ resource }) => <p>Loading {resource}…</p>,
});

defineLazyDefaults({
  Loading: LazyLoading,
  Error: LazyError,
});

// Narrow an error you caught yourself.
export function describeError(error: unknown) {
  if (isLazyResourceError(error)) {
    return error.code;
  }

  return 'unknown';
}

// The union of lazy errors, usable as a type.
export type LazyError = typeof defineLazyDefaults.errors;

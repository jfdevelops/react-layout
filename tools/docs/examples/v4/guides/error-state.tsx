import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createRenderState, defineResourceLayout } = createDefinedResourceLayout(
  {
    resources: ['reports'],
  },
);

// A shared Error state: `error` is the wrapped failure and `retry` renders again.
const ErrorState = createRenderState({
  state: 'Error',
  props: {
    custom: {
      error: z.instanceof(Error),
    },
  },
  render: ({ error }, { retry }) => (
    <div role='alert'>
      <p>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </div>
  ),
});

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => {
      throw new Error('The report data is missing');
    },
    ...ErrorState,
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});

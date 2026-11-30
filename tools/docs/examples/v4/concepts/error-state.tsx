import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['reports'],
  layout: {
    render: {
      default: () => {
        throw new Error('The report data is missing');
      },
      Error: {
        props: {
          custom: {
            error: z.instanceof(Error),
          },
        },
        render: ({ error }, { retry }) => (
          <div role='alert'>
            <p>{error.message}</p>
            <p>{String(error.cause)}</p>
            <button type='button' onClick={retry}>
              Try again
            </button>
          </div>
        ),
      },
    },
  },
});

export const ReportsPage = createResourceLayout({
  resource: 'reports',
});

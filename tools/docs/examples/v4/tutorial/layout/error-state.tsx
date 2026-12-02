import { z } from 'zod';
import { Chrome, createState } from './chrome';

export const ErrorState = createState({
  state: 'Error',
  props: {
    include: {
      title: true,
    },
    custom: {
      error: z.instanceof(Error),
    },
  },
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: ({ error, ...props }, { composables, retry }) => (
    <composables.Page {...props}>
      <p role='alert'>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </composables.Page>
  ),
});

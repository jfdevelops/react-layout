import { Chrome, createState } from './chrome';

export const LoadingState = createState({
  state: 'Loading',
  props: Chrome.Chrome.props,
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: (props, { composables }) => (
    <composables.Page {...props}>
      <p>Loading…</p>
    </composables.Page>
  ),
});

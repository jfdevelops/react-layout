import { Chrome, createState } from './chrome';

export const DefaultState = createState({
  state: 'default',
  // Take the chrome's props so a page supplies them once.
  props: Chrome.Chrome.props,
  composables: () => ({
    Page: Chrome.asComposable(),
  }),
  render: (props, { composables }) => <composables.Page {...props} />,
});

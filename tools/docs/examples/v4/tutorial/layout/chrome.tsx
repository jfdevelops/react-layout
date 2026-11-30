import { layouts } from './base';

// The states that can use this chrome, so `state` is typed in render callbacks.
export const createState = layouts.createRenderState.forStates(
  'default',
  'Loading',
  'Error',
);

export const Chrome = createState({
  state: 'Chrome',
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title, children }, { composables }) => (
    <composables.Layout>
      <composables.Header>
        <h1>{title}</h1>
      </composables.Header>
      <composables.Content>{children}</composables.Content>
    </composables.Layout>
  ),
});

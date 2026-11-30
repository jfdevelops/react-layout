import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users'],
  composables: (create) => ({
    Frame: create({
      name: 'Frame',
      wrapWith: 'section',
    }),
  }),
});

// Bind the states that may call the shared frame.
const createState = factory.createRenderState.forStates(
  'default',
  'Loading',
  'NotFound',
);

const Frame = createState({
  state: 'Frame',
  render: ({ children }, { composables, state }) => (
    <composables.Frame>
      {state === 'Loading' ? <p>Loading…</p> : children}
    </composables.Frame>
  ),
});

const Users = createState({
  state: 'default',
  composables: () => ({
    Page: Frame.asComposable(),
  }),
  render: (_props, { composables }) => (
    <composables.Page>
      <h1>Users</h1>
    </composables.Page>
  ),
});

const Loading = createState({
  state: 'Loading',
  composables: () => ({
    Page: Frame.asComposable(),
  }),
  render: (_props, { composables }) => <composables.Page />,
});

export const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...Users,
    ...Loading,
  },
});

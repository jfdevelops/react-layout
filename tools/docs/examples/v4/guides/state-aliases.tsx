import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
  },
});

const defaultState = factory.createRenderState({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }, { state }) => (
    <main>
      <h1>{title}</h1>
      <p>{state}</p>
    </main>
  ),
});

// Same render function and composables, under another state name.
const detailState = defaultState.as({
  state: 'Detail',
  displayName: 'DetailRender',
});

// Wraps the source, which renders as `composables.Ref`.
const summaryState = defaultState.as({
  state: 'Summary',
  render: (props, { composables: { Ref } }) => (
    <section>
      <Ref {...props} />
    </section>
  ),
});

const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...defaultState,
    ...detailState,
    ...summaryState,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export const detailName: 'DetailRender' = Users.Detail.displayName;

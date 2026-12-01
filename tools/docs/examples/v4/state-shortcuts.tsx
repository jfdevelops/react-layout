import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
    description: z.string().optional(),
  },
});

export const frame = factory.createRenderState({
  state: 'Frame',
  props: {
    include: 'all',
    custom: {
      message: z.string().optional(),
    },
  },
  render: ({ title, description, message, children }) => (
    <main>
      <h1>{title}</h1>
      {description ? <p>{description}</p> : null}
      {message ? <p>{message}</p> : null}
      {children}
    </main>
  ),
});

const defaultState = frame.createRenderState({
  state: 'default',
  render: (_props, { composables: { Ref } }) => <Ref />,
});

const loadingState = frame.createRenderState({
  state: 'Loading',
  render: (_props, { composables: { Ref } }) => (
    <Ref message='Loading users…' />
  ),
});

const detailState = defaultState.as({
  state: 'Detail',
  displayName: 'DetailRender',
});

const { createResourceLayout } = factory.defineResourceLayout({
  render: {
    ...defaultState,
    ...loadingState,
    ...detailState,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export const optionSchemas = factory.options.pick('title', 'description').raw();
export const messageSchema = frame.props.raw().message;
export type Message = z.infer<typeof messageSchema>;

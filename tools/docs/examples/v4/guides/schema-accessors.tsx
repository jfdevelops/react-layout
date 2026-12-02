import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
    description: z.string(),
  },
  props: {
    include: {
      description: 'optional',
    },
  },
});

// The schemas you declared, with their types.
export const titleSchema = factory.options.raw().title;
export const pageSchemas = factory.options.pick('title', 'description').raw();
export type Title = z.infer<typeof titleSchema>;

// The shared props include `description` as `'optional'`, so this schema accepts `undefined`.
export const descriptionSchema = factory.props.raw().description;

export const notice = factory.createRenderState({
  state: 'Notice',
  props: {
    custom: {
      message: z.string(),
    },
  },
  render: ({ message }) => <p>{message}</p>,
});

export const messageSchema = notice.props.raw().message;
export type Message = z.infer<typeof messageSchema>;

// Another state reuses the schema without declaring it again.
export const reminder = factory.createRenderState({
  state: 'Reminder',
  props: {
    custom: notice.props.pick('message').raw(),
  },
  render: ({ message }) => <aside>{message}</aside>,
});

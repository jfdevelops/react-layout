import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    render: {
      default: {
        props: {
          custom: {
            title: z.string(),
          },
        },
        render: ({ title }) => <h1>{title}</h1>,
      },
      Loading: {
        props: {
          custom: {
            message: z.string(),
          },
        },
        render: ({ message }) => <p>{message}</p>,
      },
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
});

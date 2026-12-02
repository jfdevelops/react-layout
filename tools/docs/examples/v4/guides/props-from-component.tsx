import {
  createPropsFromComponent,
  defineResourceLayout,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

const source = defineResourceLayout({
  resources: ['users'],
  layout: {
    props: {
      custom: {
        title: z.string(),
        pageSize: z.number().optional(),
      },
    },
    render: ({ title }) => <h1>{title}</h1>,
  },
});

export const UsersPage = source.createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

// Reuse only the schemas you need on another page.
const target = defineResourceLayout({
  resources: ['users'],
  layout: {
    props: {
      custom: createPropsFromComponent(UsersPage).pick('title'),
    },
    render: ({ title }) => <h2>{title}</h2>,
  },
});

export const UserDetailPage = target.createResourceLayout({
  resource: 'users',
  name: 'UserDetailPage',
});

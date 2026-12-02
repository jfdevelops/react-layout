import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-valibot';
import * as v from 'valibot';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: v.string(),
    description: reactNode(),
    icon: v.optional(reactElement()),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        icon: 'optional',
      },
      custom: {
        footer: v.optional(reactNode()),
      },
    },
    render: ({ title, description, icon, footer }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
        <footer>{footer}</footer>
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});

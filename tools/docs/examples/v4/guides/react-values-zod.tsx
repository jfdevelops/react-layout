import { defineResourceLayout } from '@jfdevelops/react-layout';
import { reactElement, reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    description: reactNode(),
    icon: reactElement().optional(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        icon: 'optional',
      },
      custom: {
        footer: reactNode().optional(),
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

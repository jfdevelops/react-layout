import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-arktype';
import { type } from 'arktype';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: type('string'),
    description: reactNode(),
    icon: reactElement(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        // The helpers have no `.optional()`, so mark the include optional.
        icon: 'optional',
      },
    },
    render: ({ title, description, icon }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});

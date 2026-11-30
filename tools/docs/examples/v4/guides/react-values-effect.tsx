import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-effect';
import { Schema } from 'effect';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: Schema.toStandardSchemaV1(Schema.String),
    description: reactNode(),
    icon: reactElement(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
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

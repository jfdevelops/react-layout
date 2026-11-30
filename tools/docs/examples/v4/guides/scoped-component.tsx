import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'admins'],
  options: {
    title: z.string(),
  },
  layout: {
    props: {
      include: {
        title: true,
      },
    },
    render: ({ title, children }) => (
      <section>
        <h1>{title}</h1>
        {children}
      </section>
    ),
  },
});

const createDirectoryLayout = createResourceLayout.forResources(
  'users',
  'admins',
);

// An entry bakes its own title into the page with `props.defined`.
const usersEntry = createDirectoryLayout.createResourceComponents({
  resource: 'users',
  props: {
    defined: {
      title: 'Users',
    },
  },
  render: () => <p>The user list</p>,
});

const adminsEntry = createDirectoryLayout.createResourceComponents({
  resource: 'admins',
  props: {
    defined: {
      title: 'Admins',
    },
  },
  render: () => <p>The admin list</p>,
});

// One component for both resources.
export const Directory = createDirectoryLayout.createComponent({
  resources: {
    users: usersEntry,
    admins: adminsEntry,
  },
  render: ({ resource }, context) => (
    <context.Root>
      {resource === 'users' ? <context.Users /> : <context.Admins />}
    </context.Root>
  ),
});

export function UsersRoute() {
  return <Directory resource='users' />;
}

// Bind one resource so the component no longer takes `resource`.
export const UsersDirectory = Directory.asHOF()('users');

export function UserTeamRoute() {
  // A call-site value replaces the one baked into the entry.
  return <UsersDirectory title='Team directory' />;
}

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

// Props shared by every entry and by the component itself.
const createShared = createDirectoryLayout.createComponent.setProps({
  include: {
    title: true,
  },
  custom: {
    heading: z.string(),
  },
});

// An entry built on its own, so it can live in the feature that owns it.
const usersEntry = createShared.createResourceComponents({
  resource: 'users',
  render: ({ title, heading }) => (
    <p>
      {heading}: {title}
    </p>
  ),
});

export const Directory = createShared({
  resources: {
    users: usersEntry,
    admins: {
      render: ({ title, heading }) => (
        <p>
          {heading}: {title}
        </p>
      ),
    },
  },
  render: ({ resource, title, heading }, context) => (
    <context.Root>
      {resource === 'users' ? (
        <context.Users title={title} heading={heading} />
      ) : (
        <context.Admins title={title} heading={heading} />
      )}
    </context.Root>
  ),
});

export function UsersRoute() {
  return <Directory resource='users' title='Users' heading='Team' />;
}

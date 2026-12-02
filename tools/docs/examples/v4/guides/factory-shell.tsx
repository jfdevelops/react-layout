import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
  },
  props: {
    include: {
      title: true,
    },
  },
  composables: (create) => ({
    Heading: create({
      name: 'Heading',
      wrapWith: 'h1',
    }),
  }),
});

const { Shell, createResourceLayout } = factory.defineResourceLayout.withShell({
  shell: {
    render: (_props, { children, resources }) => (
      <div>
        <nav>{resources.current ?? 'home'}</nav>
        <main>{children}</main>
      </div>
    ),
  },
  render: {
    default: ({ title }, { composables }) => (
      <composables.Heading>{title}</composables.Heading>
    ),
    Loading: () => <p>Loading…</p>,
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export function App() {
  return (
    <Shell>
      <Users />
    </Shell>
  );
}

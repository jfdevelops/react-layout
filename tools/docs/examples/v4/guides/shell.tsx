import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { Shell, createResourceLayout } = defineResourceLayout.withLayout({
  resources: ['users', 'posts'],
  options: {
    section: z.string().optional(),
  },
  shell: {
    props: {
      include: {
        section: {
          required: false,
          suppliedVia: 'component',
        },
      },
    },
    render: ({ section }, { resources, children }) => (
      <div>
        <nav>
          {section ?? 'Admin'}: {resources.current ?? 'home'}
        </nav>
        <main>{children}</main>
      </div>
    ),
  },
  layout: {
    render: ({ children }) => <section>{children}</section>,
  },
});

export const UsersPage = createResourceLayout.forResource({
  resource: 'users',
  name: 'UsersPage',
})();

export function App() {
  return (
    <Shell section='People'>
      <UsersPage>The user list</UsersPage>
    </Shell>
  );
}

// Pass `resource` for content that is not a library page.
export function NotFoundRoute() {
  return (
    <Shell resource='users'>
      <p>That user does not exist.</p>
    </Shell>
  );
}

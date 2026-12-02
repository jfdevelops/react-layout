import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    render: {
      default: {
        props: {
          include: {
            title: true,
          },
          custom: {
            subtitle: z.string().optional(),
          },
        },
        render: ({ title, subtitle, children }) => (
          <main>
            <h1>{title}</h1>
            {subtitle ? <p>{subtitle}</p> : null}
            {children}
          </main>
        ),
      },
      Loading: () => <p>Loading…</p>,
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});

export function UsersRoute({ isLoading }: { isLoading: boolean }) {
  if (isLoading) {
    return <UsersPage.Loading />;
  }

  return (
    <UsersPage subtitle='People who can sign in'>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}

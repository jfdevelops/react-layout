import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    composables: (create) => ({
      Frame: create({
        name: 'Frame',
        wrapWith: 'section',
      }),
    }),
    render: {
      default: {
        props: {
          include: {
            title: true,
          },
        },
        render: ({ title }, { composables, resources }) => (
          <composables.Frame>
            <h1>{title}</h1>
            <p>Showing {resources.current}</p>
          </composables.Frame>
        ),
      },
      Loading: (_props, { composables, state }) => (
        <composables.Frame>
          <p>Rendering the {state} state</p>
        </composables.Frame>
      ),
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

export function UsersRoute({ isLoading }: { isLoading: boolean }) {
  return isLoading ? <UsersPage.Loading /> : <UsersPage />;
}

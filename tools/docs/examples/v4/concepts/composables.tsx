import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createHeaderComposable } from '@jfdevelops/react-layout-composable-copy';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  layout: {
    composables: (create) => ({
      Frame: create({
        name: ({ resource, capitalize }) => `${capitalize(resource)}Frame`,
        wrapWith: 'section',
      }),
      ...createHeaderComposable(({ title, description }) => (
        <header>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
      )),
    }),
    props: {
      include: {
        title: true,
        description: 'optional',
      },
    },
    render: ({ title, description }, { composables }) => (
      <composables.Frame>
        <composables.Header title={title} description={description} />
      </composables.Frame>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: 'People who can sign in',
});

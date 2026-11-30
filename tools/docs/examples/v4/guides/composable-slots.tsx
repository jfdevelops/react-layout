import { defineResourceLayout } from '@jfdevelops/react-layout';
import type { ReactNode } from 'react';

function PageFrame({ children }: { children?: ReactNode }) {
  return <div className='page-frame'>{children}</div>;
}

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  layout: {
    composables: (create) => ({
      // Wrap your own component, or an HTML tag name.
      Layout: create({
        name: 'PageLayout',
        wrapWith: PageFrame,
      }),
      Content: create({
        name: 'PageContent',
        wrapWith: 'main',
      }),
      // A name callback gives each resource its own display name.
      Sidebar: create({
        name: ({ resource, capitalize }) => `${capitalize(resource)}Sidebar`,
        wrapWith: 'aside',
      }),
    }),
    render: (_props, { composables }) => (
      <composables.Layout>
        <composables.Sidebar>Filters</composables.Sidebar>
        <composables.Content>Page content</composables.Content>
      </composables.Layout>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
});

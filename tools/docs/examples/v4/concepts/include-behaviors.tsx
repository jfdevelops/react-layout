import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    badge: z.string(),
    filter: z.string(),
    density: z.enum(['compact', 'comfortable']),
  },
  layout: {
    props: {
      include: {
        // Required, supplied when the page is created.
        title: true,
        // Optional, supplied at creation or on the component.
        badge: 'optional',
        // Required, supplied on the component at every use.
        filter: {
          required: true,
          suppliedVia: 'component',
        },
        // Optional on the component, with an optional default at creation.
        density: {
          required: false,
          suppliedVia: 'component',
        },
      },
    },
    render: ({ title, badge, filter, density }) => (
      <section data-density={density}>
        <h1>{title}</h1>
        {badge ? <span>{badge}</span> : null}
        <p>{filter}</p>
      </section>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  density: 'compact',
});

export function UsersRoute() {
  return <UsersPage filter='active' badge='Beta' />;
}

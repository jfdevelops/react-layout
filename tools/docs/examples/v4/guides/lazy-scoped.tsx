import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['appointments', 'availability'],
  options: {
    title: z.string(),
  },
});

const { createResourceLayout } = defineResourceLayout({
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
});

const scope = createResourceLayout.forResources('appointments', 'availability');

// The entry keeps its props here and loads its markup on first use.
export const appointments = scope.createResourceComponents({
  resource: 'appointments',
  props: {
    defined: {
      title: 'Appointments',
    },
  },
  components: {
    Calendar: {
      lazy: {
        load: () => import('./lazy-scoped-calendar'),
        fallback: <p>Loading calendar…</p>,
      },
    },
  },
  lazy: () => import('./lazy-scoped-content'),
});

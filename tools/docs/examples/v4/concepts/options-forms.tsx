import {
  defineResourceLayout,
  type InPropsOptions,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

// A map of schemas: each option is validated on its own.
export const fromMap = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    pageSize: z.number().default(20),
  },
  layout: {
    props: {
      include: {
        title: true,
        pageSize: true,
      },
    },
    render: ({ title, pageSize }) => (
      <h1>
        {title} ({pageSize})
      </h1>
    ),
  },
});

// One object schema: validated as a whole, so refinements and transforms run.
export const fromObject = defineResourceLayout({
  resources: ['users'],
  options: z
    .object({
      title: z.string(),
      min: z.number(),
      max: z.number(),
    })
    .refine(({ min, max }) => min <= max, 'min must not exceed max'),
  layout: {
    props: {
      include: {
        title: true,
        min: true,
        max: true,
      },
    },
    render: ({ title, min, max }) => (
      <h1>
        {title}: {min}-{max}
      </h1>
    ),
  },
});

// A function of the bound resources and the component name.
export const fromFunction = defineResourceLayout({
  resources: ['users', 'settings'],
  options: ({
    resource,
    name,
  }: InPropsOptions<readonly ['users', 'settings'], string>) => ({
    area: resource,
    label: name,
  }),
  layout: {
    props: {
      include: {
        area: true,
        label: true,
      },
    },
    render: ({ area, label }) => (
      <p>
        {label} shows {area}
      </p>
    ),
  },
});

// `area` is an option you supply. `label` fills in the page name itself.
export const ReportsPage = fromFunction.createResourceLayout({
  resource: 'users',
  name: 'ReportsPage',
  area: 'settings',
});

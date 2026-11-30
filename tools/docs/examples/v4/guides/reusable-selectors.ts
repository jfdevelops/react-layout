import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { createReusable } = createDefinedResourceLayout({
  resources: ['panedeck', 'material-ui-helper', 'jfdevelops'],
  options: {
    meta: z.object({
      owner: z.string(),
      repo: z.string(),
    }),
  },
});

// Selectors transform values and supply extra data to `fn`.
export const describeResource = createReusable({
  props: {
    include: {
      options: {
        meta: {
          owner: (owner) => owner.toUpperCase(),
        },
      },
    },
    custom: {
      title: z.string(),
    },
  },
  select: {
    resources: (resources) => resources.raw(),
    options: {
      meta: {
        repo: true,
      },
    },
  },
  fn: ({ title, resources, meta }) => ({
    title,
    available: resources,
    repository: `${meta.owner}/${meta.repo}`,
  }),
});

// `resources.single()` makes the caller pass exactly one resource.
export const describeOneResource = createReusable({
  props: {
    include: {
      resources: (resources) => resources.single(),
    },
  },
  fn: ({ resources }) => resources,
});

export const chosen = describeOneResource({
  resources: 'panedeck',
});

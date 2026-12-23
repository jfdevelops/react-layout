import { flushSync } from 'react-dom';
import { createRoot } from 'react-dom/client';
import { bench, describe } from 'vitest';
import { z } from 'zod';
import {
  createDefinedResourceLayout,
  defineComposableComponent,
  defineResourceLayout,
} from '../src';

const title = z.string();
const bar = defineComposableComponent({
  name: 'Bar',
  props: {
    title,
  },
});

const { Shell } = defineResourceLayout.withLayout({
  resources: ['users'],
  options: {
    title,
    note: z.string(),
  },
  shell: {
    composables: () => bar(({ title }) => <b>{title}</b>),
    props: {
      include: {
        title: {
          required: true,
          suppliedVia: 'component',
        },
        note: 'optional',
      },
      custom: {
        first: z.string(),
        second: z.string(),
      },
    },
    render: ({ title }, { composables }) => <composables.Bar title={title} />,
  },
  layout: {
    render: () => <></>,
  },
});

const wholeSchema = createDefinedResourceLayout({
  resources: ['users', 'posts'],
  options: z.object({
    title: z.string(),
    count: z.number(),
  }),
});
const readWholeSchema = wholeSchema.createReusable({
  props: {
    include: {
      options: true,
    },
  },
  fn: ({ title }) => title,
});

const perOption = createDefinedResourceLayout({
  resources: ['users', 'posts'],
  options: {
    title: z.string(),
    count: z.number(),
  },
});
const readPerOption = perOption.createReusable({
  props: {
    include: {
      options: true,
    },
  },
  fn: ({ title }) => title,
});

describe('prepared validation', () => {
  const root = createRoot(document.createElement('div'));
  let tick = 0;

  bench('call a reusable with a whole-object options schema', () => {
    readWholeSchema({
      title: 'Users',
      count: 1,
    });
  });

  bench('call a reusable with one schema per option', () => {
    readPerOption({
      title: 'Users',
      count: 1,
    });
  });

  bench('re-render Shell with new props', () => {
    tick += 1;
    flushSync(() => {
      root.render(
        <Shell title={`Users ${tick}`} note='Note' first='a' second='b' />,
      );
    });
  });
});

import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

export const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  composables: (create) => ({
    Layout: create({
      name: 'AdminLayout',
      wrapWith: 'div',
    }),
    Header: create({
      name: 'AdminHeader',
      wrapWith: 'header',
    }),
    Content: create({
      name: 'AdminContent',
      wrapWith: 'main',
    }),
  }),
});

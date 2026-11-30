import {
  createDefinedResourceLayout,
  defineResourceLayout,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

// One definition: resources, options and markup together.
const usersArea = defineResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
  layout: {
    props: {
      include: {
        title: true,
      },
    },
    render: ({ title }) => <h1>{title}</h1>,
  },
});

export const UsersPage = usersArea.createResourceLayout({
  resource: 'users',
  title: 'Users',
});

// A shared factory: the same inputs, bound once and reused by many definitions.
const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
});

const settingsArea = factory.defineResourceLayout({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }) => <h2>{title}</h2>,
});

export const SettingsPage = settingsArea.createResourceLayout({
  resource: 'settings',
  title: 'Settings',
});

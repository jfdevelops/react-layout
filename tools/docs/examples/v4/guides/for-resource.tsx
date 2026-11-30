import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: [
    {
      value: 'users',
      subResources: ['admins'],
    },
    'settings',
  ],
  options: {
    title: z.string(),
    description: z.string().optional(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: 'optional',
      },
    },
    render: ({ title, description }) => (
      <header>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </header>
    ),
  },
});

// Bind one resource, then create several pages from it.
const createUsersPage = createResourceLayout.forResource({
  resource: 'users',
});

export const UsersPage = createUsersPage({
  name: 'UsersPage',
  title: 'Users',
});

export const UserDirectoryPage = createUsersPage({
  name: 'UserDirectoryPage',
  title: 'User directory',
  description: 'Everyone with an account',
});

// Defaults fill options that a call leaves out.
const createSettingsPage = createResourceLayout
  .forResource({
    resource: 'settings',
  })
  .setDefaults({
    title: 'Settings',
  });

export const SettingsPage = createSettingsPage({
  name: 'SettingsPage',
});

export const BillingSettingsPage = createSettingsPage({
  name: 'BillingSettingsPage',
  title: 'Billing settings',
});

import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings', 'billing'],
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

// A builder that only accepts the listed resources.
const createAdminPage = createResourceLayout.forResources('users', 'settings');

export const UsersPage = createAdminPage({
  resource: 'users',
  name: 'UsersPage',
  title: 'Users',
});

createAdminPage({
  // @ts-expect-error 'billing' is outside this builder's resources.
  resource: 'billing',
  title: 'Billing',
});

// The object form also sets a name for every page the builder creates.
const createAccountPage = createResourceLayout.forResources({
  resources: ['settings', 'billing'],
  name: (resource) => `${resource}Page`,
});

export const BillingPage = createAccountPage({
  resource: 'billing',
  title: 'Billing',
});

// The builder keeps its own resource accessor.
export const accountResources = createAccountPage.resources();

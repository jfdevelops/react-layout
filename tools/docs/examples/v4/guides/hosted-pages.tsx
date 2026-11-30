import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const admin = createDefinedResourceLayout({
  resources: ['users', 'teams'],
});

const panes = admin.defineResourceSurface({
  resources: ['create', 'detail'],
  host: {
    resources: ['users', 'teams'],
  },
  options: {
    title: z.string(),
  },
  props: {
    include: {
      title: true,
    },
  },
});

const { createResourceLayout } = panes.defineResourceLayout({
  render: ({ title }) => <aside>{title}</aside>,
});

// Direct creation names the host.
export const AddUserPane = createResourceLayout({
  resource: 'create',
  hostedBy: 'users',
  title: 'Add user',
});

// Bind the host once and create several panes.
const createTeamPane = createResourceLayout.forResource({
  resource: 'create',
  hostedBy: 'teams',
});

export const AddTeamPane = createTeamPane({
  title: 'Add team',
});

// The scoped form takes an object with the host.
export const createUserPanes = createResourceLayout.forResources({
  resources: ['create', 'detail'],
  hostedBy: 'users',
});

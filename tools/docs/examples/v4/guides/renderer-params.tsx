import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceConfig } = defineResourceLayout({
  resources: ['users', 'trash'],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  users: {
    component: <p>Users</p>,
    errorComponent: <p>Users failed</p>,
  },
  trash: {
    component: <p>Trash</p>,
    pendingComponent: <p>Loading trash…</p>,
  },
});

const renderPage = pages.createRenderer({
  params: {
    include: {
      // Every variable in the selected path becomes a required parameter.
      path: true,
      // The caller chooses which slot to render.
      keys: true,
    },
    custom: {
      title: z.string().default('Untitled'),
    },
  },
  render: ({ getComponentForPath, path, params }) => {
    const getComponents = getComponentForPath(path);
    const components = getComponents(params);

    return components[params.componentKey];
  },
  factory: {
    props: {
      label: z.string().optional(),
    },
    render: ({ label }, { context }) => ({
      label: label ?? context.title,
      Component: context.Component,
    }),
  },
});

// `$resource` leaves the resource open until the factory is called.
const renderAnyPage = renderPage('$resource');

export const usersFailure = renderAnyPage({
  component: 'errorComponent',
  params: {
    resource: 'users',
    title: 'Users',
  },
  props: {
    label: 'Users failed',
  },
});

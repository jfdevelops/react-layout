import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceConfig } = defineResourceLayout({
  resources: ['trash'],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  trash: {
    component: <p>Trash</p>,
    pendingComponent: <p>Loading trash…</p>,
  },
});

const renderPage = pages.createRenderer({
  params: {
    include: {
      keys: true,
    },
    custom: {
      title: z.string(),
    },
  },
  render: ({ getComponentForPath, path, params }) => {
    const getComponents = getComponentForPath(path);
    const components = getComponents();

    return components[params.componentKey];
  },
  // Use `path.value` where v3 used string methods on `path`.
  displayName: ({ path, params }) =>
    `${path.value.toUpperCase()}${params.componentKey}`,
  factory: {
    props: {
      label: z.string(),
    },
    render: ({ label }, { context }) => ({
      label,
      title: context.title,
      Component: context.Component,
    }),
  },
});

const renderTrash = renderPage('trash');

export const page = renderTrash({
  component: 'component',
  params: {
    title: 'Trash',
  },
  props: {
    label: 'Page',
  },
});

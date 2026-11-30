import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceConfig } = defineResourceLayout({
  resources: [
    {
      value: 'containers',
      subResources: ['overview', 'create'],
    },
    'trash',
  ],
  layout: {
    render: () => <main />,
  },
});

const pages = createResourceConfig({
  containers: {
    component: <p>Containers</p>,
    overview: {
      component: <p>Overview</p>,
    },
    create: {
      component: <p>Create</p>,
    },
  },
  trash: {
    component: <p>Trash</p>,
  },
});

const renderPage = pages.createRenderer({
  render: () => null,
  // Each key matches a path and its descendants; the most specific key wins.
  displayName: {
    containers: ({ path }) =>
      path.create(path.segments.containers.capitalize(), 'Page'),
    'containers.overview': ({ path }) =>
      path.create(
        path.segments.containers.capitalize(),
        path.segments.overview.capitalize(),
        'Page',
      ),
    'containers.create': 'CreateContainersPage',
    // Every other path.
    '*': ({ path }) =>
      path.capitalize({
        join: {
          removeDelimiter: true,
        },
      }),
  },
});

export const TrashPage = renderPage('trash');

export const OverviewPage = renderPage('containers.overview');

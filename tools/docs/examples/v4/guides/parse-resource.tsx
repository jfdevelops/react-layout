import { defineResourceLayout } from '@jfdevelops/react-layout';

const { resources, createResourceLayout, ResourceProvider, useResource } =
  defineResourceLayout({
    resources: ['users', 'settings'],
    layout: {
      render: ({ children }) => <section>{children}</section>,
    },
  });

export const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

function ResourceLabel() {
  // Works in any descendant of a page or a ResourceProvider.
  const resource = useResource();

  return <span>{resource}</span>;
}

export function UsersPanel() {
  return (
    <UsersPage>
      <ResourceLabel />
    </UsersPage>
  );
}

// Outside a page, provide the resource yourself.
export function SettingsLabel() {
  return (
    <ResourceProvider resource='settings'>
      <ResourceLabel />
    </ResourceProvider>
  );
}

// Validate a value that comes from a URL before using it as a resource.
export function readResource(segment: string) {
  return resources.parse(segment);
}

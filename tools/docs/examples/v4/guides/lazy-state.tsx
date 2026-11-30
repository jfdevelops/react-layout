import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { createRenderState, defineResourceLayout } = createDefinedResourceLayout(
  {
    resources: ['users'],
  },
);

const { createResourceLayout } = defineResourceLayout({
  render: {
    default: () => <h1>Users</h1>,
    Loading: () => <p>Loading…</p>,
    // The Audit state's code is downloaded the first time it renders.
    Audit: createRenderState.lazy({
      load: () => import('./lazy-state-audit'),
      fallback: <p>Downloading the audit log…</p>,
    }),
  },
});

export const Users = createResourceLayout({
  resource: 'users',
});

export function AuditRoute() {
  return <Users.Audit label='Audit log' />;
}

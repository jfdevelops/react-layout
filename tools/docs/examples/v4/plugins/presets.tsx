import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createAccessComposable } from '@jfdevelops/react-layout-composable-access';
import { createActionsComposable } from '@jfdevelops/react-layout-composable-actions';
import {
  createHeaderComposable,
  createMetaComposable,
} from '@jfdevelops/react-layout-composable-copy';
import {
  createBreadcrumbComposable,
  createTabsComposable,
} from '@jfdevelops/react-layout-composable-navigation';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    composables: () => ({
      ...createHeaderComposable(({ eyebrow, title, description }) => (
        <header>
          <small>{eyebrow}</small>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
      )),
      ...createMetaComposable(({ title, description, canonical }) => (
        <p data-canonical={canonical}>{`${title} | ${description}`}</p>
      )),
      ...createBreadcrumbComposable(({ segments }) => (
        <nav aria-label='Breadcrumb'>{Object.keys(segments).join(' / ')}</nav>
      )),
      ...createTabsComposable(({ tabs }) => (
        <nav aria-label='Tabs'>{Object.keys(tabs).join(' | ')}</nav>
      )),
      ...createActionsComposable(({ actions }) => (
        <div>
          {Object.entries(actions).map(([id, action]) => (
            <a key={id} href={action.href} data-intent={action.intent}>
              {action.value}
            </a>
          ))}
        </div>
      )),
      ...createAccessComposable(({ roles }) => <p>{roles?.join(', ')}</p>),
    }),
    props: {
      include: {
        title: true,
        description: 'optional',
        eyebrow: 'optional',
        canonical: 'optional',
        segments: true,
        tabs: true,
        actions: true,
        roles: 'optional',
      },
    },
    render: (props, { composables }) => (
      <main>
        <composables.Meta
          title={props.title}
          description={props.description}
          canonical={props.canonical}
        />
        <composables.Breadcrumb segments={props.segments} />
        <composables.Header
          title={props.title}
          description={props.description}
          eyebrow={props.eyebrow}
        />
        <composables.Tabs tabs={props.tabs} />
        <composables.Actions actions={props.actions} />
        <composables.Access roles={props.roles} />
      </main>
    ),
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: 'Manage users',
  segments: {
    users: 'Users',
  },
  tabs: {
    all: {
      value: 'All',
      href: '/users',
      isActive: true,
    },
    invited: 'Invited',
  },
  actions: {
    invite: {
      value: 'Invite user',
      href: '/users/invite',
      intent: 'primary',
    },
  },
  roles: ['admin'],
});

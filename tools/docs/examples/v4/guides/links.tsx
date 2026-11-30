import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLinks } = defineResourceLayout({
  resources: ['users', 'posts', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// `href` defaults to '/', and the hash defaults to the resource name.
export const links = createResourceLinks({
  users: {
    label: 'Users',
    // A string, or a function of the resource.
    href: (resource) => `/directory/${resource}`,
    icon: <span aria-hidden='true'>U</span>,
    activeIcon: <span aria-hidden='true'>U!</span>,
  },
  posts: {
    label: 'Posts',
    href: '/blog',
    hash: 'latest',
  },
  settings: {
    label: 'Settings',
  },
});

// Each entry has the split href, its label and the resource.
export const hrefs = links.map((link) => link.href.full);

export function Navigation() {
  return (
    <nav>
      {links.map((link) => (
        <a key={link.resource} href={link.href.full}>
          {link.icon}
          {link.label}
        </a>
      ))}
    </nav>
  );
}

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { z } from 'zod';
import { createDefinedResourceLayout } from '../../src';

afterEach(cleanup);

it('binds shared options and state maps to a once-mounted shell', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users', 'teams'],
    options: {
      title: z.string(),
    },
    props: {
      include: {
        title: true,
      },
    },
    composables: (create) => ({
      Heading: create({
        name: 'Heading',
        wrapWith: 'h1',
      }),
    }),
  });
  const definition = factory.defineResourceLayout.withShell({
    shell: {
      render: (_props, { children, resources }) => (
        <section aria-label={resources.current}>{children}</section>
      ),
    },
    render: {
      default: {
        render: ({ title }, { composables }) => (
          <composables.Heading>{title}</composables.Heading>
        ),
      },
      Loading: () => <p>Loading</p>,
    },
  });
  const Users = definition.createResourceLayout({
    resource: 'users',
    title: 'Users',
  });
  const { rerender } = render(
    <definition.Shell>
      <Users />
    </definition.Shell>,
  );
  expect(
    screen.getByRole('region', {
      name: 'users',
    }),
  ).toBeTruthy();
  expect(
    screen.getByRole('heading', {
      name: 'Users',
    }),
  ).toBeTruthy();
  rerender(
    <definition.Shell>
      <Users.Loading />
    </definition.Shell>,
  );
  expect(screen.getByText('Loading')).toBeTruthy();
});

it('retains shell creation on a hosted surface', () => {
  const root = createDefinedResourceLayout({
    resources: ['users'],
  });
  const surface = root.defineResourceSurface({
    resources: ['detail'],
    host: {
      resources: '*',
    },
  });
  const definition = surface.defineResourceLayout.withShell({
    shell: {
      render: (_props, { children }) => <main>{children}</main>,
    },
    render: () => <p>Detail</p>,
  });
  const Detail = definition.createResourceLayout({
    resource: 'detail',
    hostedBy: 'users',
  });
  render(
    <definition.Shell>
      <Detail />
    </definition.Shell>,
  );
  expect(screen.getByText('Detail')).toBeTruthy();
});

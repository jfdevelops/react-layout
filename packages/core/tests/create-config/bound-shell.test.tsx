import type { ComponentProps } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, expect, expectTypeOf, it, vi } from 'vitest';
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
  expectTypeOf<keyof ComponentProps<typeof definition.Shell>>().toEqualTypeOf<
    'children' | 'resource'
  >();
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

it('preserves shared loading and retry UI for lazy scoped content in a shell', async () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
  });
  factory.defineLazyDefaults({
    Loading: () => <p>Shared loading</p>,
    Error: ({ retry }) => <button onClick={retry}>Shared retry</button>,
  });
  const definition = factory.defineResourceLayout.withShell({
    shell: {
      render: (_props, { children }) => <main>{children}</main>,
    },
    render: {
      default: () => <p>Page</p>,
    },
  });
  function Content() {
    return <p>Loaded scoped content</p>;
  }
  let rejectLoad: ((error: Error) => void) | undefined;
  const load = vi
    .fn<() => Promise<{ Content: typeof Content }>>()
    .mockImplementationOnce(
      () =>
        new Promise((_resolve, reject) => {
          rejectLoad = reject;
        }),
    )
    .mockResolvedValue({
      Content,
    });
  const scope = definition.createResourceLayout.forResources('users');
  const entry = scope.createResourceComponents({
    resource: 'users',
    lazy: {
      load,
    },
  });
  const Scoped = scope.createComponent({
    resources: {
      users: entry,
    },
    render: (_props, ctx) => <ctx.Users />,
  });
  const Bound = Scoped.asHOF()('users');
  render(
    <definition.Shell>
      <Bound />
    </definition.Shell>,
  );
  expect(screen.getByText('Shared loading')).toBeTruthy();
  await waitFor(() => expect(load).toHaveBeenCalledOnce());
  await act(async () => {
    rejectLoad?.(new Error('offline'));
  });
  fireEvent.click(
    await screen.findByRole('button', {
      name: 'Shared retry',
    }),
  );
  expect(await screen.findByText('Loaded scoped content')).toBeTruthy();
});

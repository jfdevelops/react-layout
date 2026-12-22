import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { defineComposableComponent, defineResourceLayout } from '../../src';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllEnvs();
});

function definePage(option: z.ZodType<string>, preset: z.ZodType<string>) {
  const createHeading = defineComposableComponent({
    name: 'Heading',
    props: {
      title: preset,
    },
  });
  const { createResourceLayout } = defineResourceLayout({
    resources: ['users'],
    options: {
      title: option,
    },
    layout: {
      composables: () => createHeading(({ title }) => <h1>{title}</h1>),
      props: {
        include: {
          title: true,
        },
      },
      render: ({ title }, { composables }) => (
        <composables.Heading title={title} />
      ),
    },
  });

  return function createPage() {
    return createResourceLayout({
      resource: 'users',
      name: 'Users',
      title: 'x',
    });
  };
}

it('warns once when a preset replaces an option definition', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const createPage = definePage(z.string().min(3), z.string());
  const Users = createPage();

  createPage();
  render(<Users />);

  expect(screen.getByRole('heading')).toHaveTextContent('x');
  expect(warn).toHaveBeenCalledTimes(1);
  expect(warn).toHaveBeenCalledWith(
    '[Users]: Option "title" and composable "Heading" declare different definitions for one prop. Only the composable\'s definition validates it. Share one definition, or rename the composable\'s prop.',
  );
});

it('accepts an option and a preset that share one definition', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const title = z.string();

  definePage(title, title)();

  expect(warn).not.toHaveBeenCalled();
});

it('does not warn in production', () => {
  vi.stubEnv('NODE_ENV', 'production');
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});

  definePage(z.string().min(3), z.string())();

  expect(warn).not.toHaveBeenCalled();
});

it('does not warn when options is one object schema', () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const title = z.string();
  const createHeading = defineComposableComponent({
    name: 'Heading',
    props: {
      title,
    },
  });
  const { createResourceLayout } = defineResourceLayout({
    resources: ['users'],
    options: z.object({
      title,
    }),
    layout: {
      composables: () => createHeading(({ title }) => <b>{title}</b>),
      props: {
        include: {
          title: true,
        },
      },
      render: ({ title }) => <h1>{title}</h1>,
    },
  });
  const Users = createResourceLayout({
    resource: 'users',
    name: 'Users',
    title: 'Users',
  });

  render(<Users />);

  expect(screen.getByRole('heading')).toHaveTextContent('Users');
  expect(warn).not.toHaveBeenCalled();
});

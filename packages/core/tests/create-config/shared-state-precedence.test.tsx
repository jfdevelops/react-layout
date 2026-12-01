import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, expect, it } from 'vitest';
import { z } from 'zod';
import { createDefinedResourceLayout } from '../../src';

afterEach(cleanup);

it('lets definition props override inherited factory props through state aliases', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: {
      title: z.string(),
    },
    props: {
      include: {
        title: true,
      },
    },
  });
  const state = factory.createRenderState({
    render: ({ title }) => <h1>{title}</h1>,
  });
  const detail = state.as({
    state: 'Detail',
  });
  const Users = factory
    .defineResourceLayout({
      props: {
        include: {
          title: {
            required: true,
            suppliedVia: 'component',
          },
        },
      },
      render: {
        ...state,
        ...detail,
      },
    })
    .createResourceLayout({
      resource: 'users',
    });
  render(<Users title='Component title' />);
  expect(screen.getByRole('heading').textContent).toBe('Component title');
  cleanup();
  render(<Users.Detail title='Detail title' />);
  expect(screen.getByRole('heading').textContent).toBe('Detail title');
});

it('keeps an explicitly declared state include above definition props', () => {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    options: {
      title: z.string(),
    },
    props: {
      include: {
        title: true,
      },
    },
  });
  const state = factory.createRenderState({
    props: {
      include: {
        title: true,
      },
    },
    render: ({ title }) => <h1>{title}</h1>,
  });
  const Users = factory
    .defineResourceLayout({
      props: {
        include: {
          title: {
            required: true,
            suppliedVia: 'component',
          },
        },
      },
      render: {
        ...state,
      },
    })
    .createResourceLayout({
      resource: 'users',
      title: 'Config title',
    });
  render(<Users />);
  expect(screen.getByRole('heading').textContent).toBe('Config title');
});

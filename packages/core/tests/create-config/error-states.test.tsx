import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Component, useState, type ReactNode } from 'react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { z } from 'zod';
import {
  createDefinedResourceLayout,
  defineResourceLayout,
  defineResourceSurfaces,
  ResourceRenderError,
  type RenderErrorHandler,
} from '../../src';

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

const factory = createDefinedResourceLayout({
  resources: ['plugins'],
});

/** Stands in for a router's own boundary. */
class RouterBoundary extends Component<
  { children: ReactNode },
  { error?: unknown }
> {
  state: { error?: unknown } = {};

  static getDerivedStateFromError(error: unknown) {
    return {
      error,
    };
  }

  render() {
    return this.state.error === undefined ? (
      this.props.children
    ) : (
      <p>Router caught {String((this.state.error as Error).message)}</p>
    );
  }
}

function fail(): never {
  throw new Error('broken');
}

it('shows the listed error state for each state of a family', () => {
  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: () => <p>List</p>,
      Error: () => <p>List failed</p>,
      Detail: fail,
      DetailLoading: fail,
      DetailNotFound: fail,
      DetailError: () => <p>Detail failed</p>,
    },
    errorStates: {
      Detail: 'DetailError',
      DetailLoading: 'DetailError',
      DetailNotFound: 'DetailError',
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
    name: 'Plugins',
  });

  expect((Plugins.Detail as { displayName?: string }).displayName).toBe(
    'Plugins.Detail',
  );

  for (const State of [
    Plugins.Detail,
    Plugins.DetailLoading,
    Plugins.DetailNotFound,
  ]) {
    render(<State />);
    expect(screen.getByText('Detail failed')).toBeTruthy();
    expect(screen.queryByText('List failed')).toBeNull();
    cleanup();
  }
});

it('passes the wrapped error and retry to the listed error state', () => {
  let broken = true;
  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: () => <p>List</p>,
      Detail: () => (broken ? fail() : <p>Plugin</p>),
      DetailError: {
        props: {
          custom: {
            error: z.instanceof(ResourceRenderError),
          },
        },
        render: ({ error }, { retry, state }) => (
          <button type='button' onClick={retry}>
            {state}: {(error.cause as Error).message}
          </button>
        ),
      },
    },
    errorStates: {
      Detail: 'DetailError',
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  render(<Plugins.Detail />);
  broken = false;
  fireEvent.click(screen.getByText('DetailError: broken'));
  expect(screen.getByText('Plugin')).toBeTruthy();
});

it('lets error states use hooks', () => {
  function useAttempts() {
    return useState(1)[0];
  }

  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: fail,
      Error: function ErrorRender() {
        return <p>List attempt {useAttempts()}</p>;
      },
      Detail: fail,
      DetailError: function DetailErrorRender() {
        return <p>Detail attempt {useAttempts()}</p>;
      },
    },
    errorStates: {
      Detail: 'DetailError',
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  render(
    <>
      <Plugins />
      <Plugins.Detail />
      <Plugins.DetailError />
    </>,
  );
  expect(screen.getByText('List attempt 1')).toBeTruthy();
  expect(screen.getAllByText('Detail attempt 1')).toHaveLength(2);
});

it('leaves states that are not listed uncovered', () => {
  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: () => <p>List</p>,
      Error: () => <p>List failed</p>,
      Detail: fail,
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  expect(() => render(<Plugins.Detail />)).toThrow('broken');
});

it('does not treat a state named like an inherited property as listed', () => {
  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: () => <p>List</p>,
      Error: () => <p>List failed</p>,
      constructor: fail,
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });
  const State = Plugins.constructor as unknown as () => ReactNode;

  expect(() => render(<State />)).toThrow('broken');
});

it('covers the default, deferred and lazy states with the listed state', async () => {
  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: fail,
      Error: () => <p>Generic</p>,
      ...factory.createRenderState.defer({
        state: 'Deferred',
        render: fail,
      }),
      Lazy: factory.createRenderState.lazy(async () => ({
        lazyState: factory.createRenderState({
          state: 'Lazy',
          render: fail,
        }),
      })),
      Missing: factory.createRenderState.lazy(async () => {
        throw new Error('offline');
      }),
      Special: () => <p>Special</p>,
    },
    errorStates: {
      default: 'Special',
      Deferred: 'Special',
      Lazy: 'Special',
      Missing: 'Special',
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  for (const State of [
    Plugins,
    Plugins.Deferred,
    Plugins.Lazy,
    Plugins.Missing,
  ]) {
    render(<State />);
    expect(await screen.findByText('Special')).toBeTruthy();
    expect(screen.queryByText('Generic')).toBeNull();
    cleanup();
  }
});

it('rethrows router signals to the boundary outside the layout', () => {
  function signal(): never {
    throw Object.assign(new Error('not found'), {
      isNotFound: true,
    });
  }

  const { createResourceLayout } = factory.defineResourceLayout({
    render: {
      default: signal,
      Error: () => <p>List failed</p>,
      Detail: signal,
      DetailError: () => <p>Detail failed</p>,
    },
    errorStates: {
      Detail: 'DetailError',
    },
    rethrow: (error) =>
      typeof error === 'object' && error !== null && 'isNotFound' in error,
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  for (const State of [Plugins, Plugins.Detail]) {
    render(
      <RouterBoundary>
        <State />
      </RouterBoundary>,
    );
    expect(screen.getByText('Router caught not found')).toBeTruthy();
    cleanup();
  }
});

it('reports failures a listed state handles, but not router signals', async () => {
  const onRenderError = vi.fn<RenderErrorHandler>();
  const signal = new Error('redirect');
  const reporting = createDefinedResourceLayout({
    resources: ['plugins'],
    onRenderError,
  });
  const { createResourceLayout } = reporting.defineResourceLayout({
    render: {
      default: () => {
        throw signal;
      },
      Error: () => <p>List failed</p>,
      Detail: fail,
      ...reporting.createRenderState.defer({
        state: 'Deferred',
        render: fail,
      }),
      DetailError: () => <p>Detail failed</p>,
    },
    errorStates: {
      Detail: 'DetailError',
      Deferred: 'DetailError',
    },
    rethrow: (error) => error === signal,
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  render(
    <RouterBoundary>
      <Plugins />
    </RouterBoundary>,
  );
  expect(screen.getByText('Router caught redirect')).toBeTruthy();
  expect(onRenderError).not.toHaveBeenCalled();

  render(<Plugins.Detail />);
  expect(screen.getByText('Detail failed')).toBeTruthy();
  cleanup();
  render(<Plugins.Deferred />);
  expect(await screen.findByText('Detail failed')).toBeTruthy();
  expect(onRenderError.mock.calls.map(([error]) => error.state)).toEqual([
    'Detail',
    'Deferred',
  ]);
});

it('covers states built in stages and under a shell', () => {
  const { Shell, createResourceLayout } = defineResourceLayout
    .config({
      resources: ['plugins'],
    })
    .withLayout({
      shell: {
        render: (_props, { children }) => <main>{children}</main>,
      },
      layout: {
        render: {
          default: () => <p>List</p>,
          Detail: fail,
          DetailError: () => <p>Detail failed</p>,
        },
        errorStates: {
          Detail: 'DetailError',
        },
      },
    });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  render(
    <Shell>
      <Plugins.Detail />
    </Shell>,
  );
  expect(screen.getByText('Detail failed')).toBeTruthy();
});

it('moves on to the next error state when the fallback fails too', () => {
  const { createResourceLayout } = defineResourceLayout({
    resources: ['plugins'],
    layout: {
      render: {
        default: () => <p>List</p>,
        Error: () => <p>List failed</p>,
        Detail: fail,
        DetailError: fail,
      },
      errorStates: {
        Detail: 'DetailError',
        DetailError: 'Error',
      },
    },
  });
  const Plugins = createResourceLayout({
    resource: 'plugins',
  });

  render(<Plugins.Detail />);
  expect(screen.getByText('List failed')).toBeTruthy();
});

it('keeps error states on surfaces declared in one call', () => {
  const { page } = defineResourceSurfaces({
    page: {
      resources: ['plugins'],
      render: {
        default: () => <p>List</p>,
        Detail: fail,
        DetailError: () => <p>Detail failed</p>,
      },
      errorStates: {
        Detail: 'DetailError',
      },
    },
  });
  const Plugins = page.createResourceLayout({
    resource: 'plugins',
  });

  render(<Plugins.Detail />);
  expect(screen.getByText('Detail failed')).toBeTruthy();
});

it('rejects unknown states and fallbacks that loop', () => {
  const render = {
    default: () => <p>List</p>,
    Detail: () => <p>Plugin</p>,
    DetailError: () => <p>Detail failed</p>,
  };

  function create(errorStates: object) {
    return factory
      .defineResourceLayout({
        render,
        errorStates,
      })
      .createResourceLayout({
        resource: 'plugins',
      });
  }

  expect(() =>
    create({
      Detail: 'Missing',
    }),
  ).toThrow('Unknown render state "Missing" in errorStates');
  expect(() =>
    create({
      Detail: 'DetailError',
      DetailError: 'Detail',
    }),
  ).toThrow('cannot fall back to itself');
  expect(() =>
    create({
      Detail: 'default',
    }),
  ).toThrow('cannot use "default" as its error state');

  // @ts-expect-error The target must be a state of this layout.
  factory.defineResourceLayout({
    render,
    errorStates: {
      Detail: 'Missing',
    },
  });
  // @ts-expect-error A state cannot be its own error state.
  factory.defineResourceLayout({
    render,
    errorStates: {
      Detail: 'Detail',
    },
  });
  // @ts-expect-error Only states of this layout can be listed.
  factory.defineResourceLayout({
    render,
    errorStates: {
      Missing: 'DetailError',
    },
  });
});

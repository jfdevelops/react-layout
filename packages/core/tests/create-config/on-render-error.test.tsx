import {
  Component,
  StrictMode,
  type ComponentType,
  type ReactNode,
} from 'react';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDefinedResourceLayout,
  ResourceRenderError,
  type LazyErrorHandler,
  type RenderErrorHandler,
} from '../../src';

const cause = new Error('broken');

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

class AppBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = {
    failed: false,
  };

  static getDerivedStateFromError() {
    return {
      failed: true,
    };
  }

  render() {
    return this.state.failed ? <p>App boundary</p> : this.props.children;
  }
}

function Broken(): never {
  throw cause;
}

function ErrorState(_: unknown, { retry }: { retry?: () => void }) {
  return <button onClick={retry}>Retry</button>;
}

function createFactory(
  onRenderError?: RenderErrorHandler,
  onLazyError?: LazyErrorHandler,
) {
  return createDefinedResourceLayout({
    resources: ['users'],
    onRenderError,
    onLazyError,
  });
}

describe('onRenderError', () => {
  it('reports each failure the Error state handles', async () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const Page = createFactory(onRenderError)
      .defineResourceLayout({
        render: {
          default: () => <Broken />,
          Error: ErrorState,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    render(
      <StrictMode>
        <Page />
      </StrictMode>,
    );

    expect(onRenderError).toHaveBeenCalledOnce();

    const [error, info] = onRenderError.mock.calls[0]!;

    expect(error).toBeInstanceOf(ResourceRenderError);
    expect(error).toMatchObject({
      resource: 'users',
      state: 'default',
      cause,
    });
    expect(info.componentStack).toContain('Broken');

    fireEvent.click(screen.getByRole('button'));
    await waitFor(() => expect(onRenderError).toHaveBeenCalledTimes(2));
  });

  it('names a deferred state', async () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const factory = createFactory(onRenderError);
    const Page = factory
      .defineResourceLayout({
        render: {
          default: () => <p>Users</p>,
          ...factory.createRenderState.defer({
            state: 'Detail',
            render: () => <Broken />,
          }),
          Error: ErrorState,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    render(<Page.Detail />);
    await screen.findByRole('button');

    expect(onRenderError).toHaveBeenCalledOnce();
    expect(onRenderError.mock.calls[0]![0].state).toBe('Detail');
  });

  it('reports pages of a layout with a shell', () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const Page = createFactory(onRenderError)
      .defineResourceLayout.withShell({
        shell: {
          render: ({ children }: { children?: ReactNode }) => (
            <main>{children}</main>
          ),
        },
        render: {
          default: () => <Broken />,
          Error: ErrorState,
        },
      } as never)
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      } as never) as ComponentType;

    render(<Page />);

    expect(onRenderError).toHaveBeenCalledOnce();
  });

  it('leaves failures that reach the app boundary to the app', () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const factory = createFactory(onRenderError);
    const WithoutError = factory
      .defineResourceLayout({
        render: () => <Broken />,
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });
    const Rethrowing = factory
      .defineResourceLayout({
        render: {
          default: () => <Broken />,
          Error: () => <Broken />,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    render(
      <>
        <AppBoundary>
          <WithoutError />
        </AppBoundary>
        <AppBoundary>
          <Rethrowing />
        </AppBoundary>
      </>,
    );

    expect(screen.getAllByText('App boundary')).toHaveLength(2);
    expect(onRenderError).not.toHaveBeenCalled();
  });

  it.each(['Detail', 'default'] as const)(
    'shows the Error state when a lazy %s state fails to render, and retries',
    async (state) => {
      let shouldFail = true;
      const onRenderError = vi.fn<RenderErrorHandler>();
      const onLazyError = vi.fn<LazyErrorHandler>();
      const factory = createFactory(onRenderError, onLazyError);
      const loaded = factory.createRenderState({
        state,
        render: () => (shouldFail ? <Broken /> : <p>Recovered</p>),
      } as never);
      const load = vi.fn<() => Promise<Record<string, unknown>>>(async () => ({
        loaded,
      }));
      const lazyState = factory.createRenderState.lazy(load as never);
      const Page = factory
        .defineResourceLayout({
          render: {
            default: () => <p>Users</p>,
            [state]: lazyState,
            Error: ErrorState,
          },
        } as never)
        .createResourceLayout({
          resource: 'users',
          name: 'Users',
        } as never) as unknown as ComponentType & { Detail: ComponentType };
      const View = state === 'default' ? Page : Page.Detail;

      render(<View />);
      const retry = await screen.findByRole('button');

      expect(onRenderError).toHaveBeenCalledOnce();
      expect(onRenderError.mock.calls[0]![0]).toMatchObject({
        state,
        cause,
      });

      shouldFail = false;
      fireEvent.click(retry);

      expect(await screen.findByText('Recovered')).toBeInTheDocument();
      expect(load).toHaveBeenCalledOnce();
      expect(onLazyError).not.toHaveBeenCalled();
    },
  );

  it('names a lazy state used inside another state', async () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const factory = createFactory(onRenderError);
    const Imported = factory.createRenderState({
      state: 'Imported',
      render: () => <Broken />,
    });
    const Lazy = factory.createRenderState.lazy(async () => ({
      Imported,
    }));
    const Default = factory.createRenderState({
      composables: () => ({
        Lazy: Lazy.asComposable(),
      }),
      render: (_props, { composables }) => <composables.Lazy />,
    });
    const Page = factory
      .defineResourceLayout({
        render: {
          ...Default,
          Error: ErrorState,
        },
      } as never)
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      } as never) as unknown as ComponentType;

    render(<Page />);
    await screen.findByRole('button');

    expect(onRenderError).toHaveBeenCalledOnce();
    expect(onRenderError.mock.calls[0]![0].state).toBe('Imported');
  });

  it('sends a lazy failure handled by an Error state only to onLazyError', async () => {
    const onRenderError = vi.fn<RenderErrorHandler>();
    const onLazyError = vi.fn<LazyErrorHandler>();
    const factory = createFactory(onRenderError, onLazyError);
    const LazyPage = factory.defineResourceLayout.lazy({
      resource: 'users',
      load: () => Promise.reject(cause),
    }) as unknown as ComponentType;
    const Page = factory
      .defineResourceLayout({
        render: {
          default: () => <LazyPage />,
          Error: ErrorState,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    render(<Page />);
    await screen.findByRole('button');

    expect(onLazyError).toHaveBeenCalledOnce();
    expect(onRenderError).not.toHaveBeenCalled();
  });

  it('keeps the Error state when the handler throws', () => {
    const thrown = new Error('reporter failed');
    const Page = createFactory(() => {
      throw thrown;
    })
      .defineResourceLayout({
        render: {
          default: () => <Broken />,
          Error: ErrorState,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    render(<Page />);

    expect(screen.getByRole('button')).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(
      '[react-layout] onRenderError threw',
      thrown,
    );
  });
});

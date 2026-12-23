import { StrictMode, type ComponentType } from 'react';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createDefinedResourceLayout,
  LazyResourceModuleShapeError,
  LazyResourceStateNotFoundError,
  ResourceModuleLoadError,
  type LazyErrorHandler,
  type LazyHandle,
} from '../../src';

type Kind = 'resource' | 'state' | 'scoped' | 'shell-scoped';
type Load = () => Promise<Record<string, unknown>>;

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => undefined);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function createFactory(onLazyError?: LazyErrorHandler) {
  const factory = createDefinedResourceLayout({
    resources: ['users'],
    onLazyError,
  });

  factory.defineLazyDefaults({
    Error: ({ error, retry }) => (
      <button onClick={retry}>Retry {error.code}</button>
    ),
  });

  return factory;
}

function createLazyView(
  kind: Kind,
  load: Load,
  onLazyError?: LazyErrorHandler,
): { View: ComponentType<any>; handle: LazyHandle } {
  const factory = createFactory(onLazyError);

  if (kind === 'resource') {
    const Page = factory.defineResourceLayout.lazy({
      resource: 'users',
      load,
    });

    return {
      View: Page as unknown as ComponentType<any>,
      handle: Page,
    };
  }

  if (kind === 'state') {
    const Detail = factory.createRenderState.lazy(load);
    const Page = factory
      .defineResourceLayout({
        render: {
          default: () => <p>Shell</p>,
          Detail,
        },
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });

    return {
      View: Page.Detail,
      handle: Detail,
    };
  }

  const definition =
    kind === 'shell-scoped'
      ? factory.defineResourceLayout.withShell({
          shell: {
            render: ({ children }: any) => <main>{children}</main>,
          },
          render: () => <p>Shell</p>,
        } as never)
      : factory.defineResourceLayout({
          render: () => <p>Shell</p>,
        });
  const scope = (
    definition as ReturnType<typeof factory.defineResourceLayout>
  ).createResourceLayout.forResources('users');
  const Bound = scope
    .createComponent({
      resources: {
        users: scope.createResourceComponents({
          resource: 'users',
          lazy: load,
        }),
      },
      render: (_, context) => <context.Users />,
    })
    .asHOF()('users');

  return {
    View: Bound as ComponentType<any>,
    handle: Bound as unknown as LazyHandle,
  };
}

describe.each<Kind>(['resource', 'state', 'scoped', 'shell-scoped'])(
  'onLazyError for %s content',
  (kind) => {
    it('reports each failed attempt once while the Error component handles it', async () => {
      const cause = new Error('offline');
      const onLazyError = vi.fn<LazyErrorHandler>();
      const load = vi.fn<Load>().mockRejectedValue(cause);
      const { View } = createLazyView(kind, load, onLazyError);

      render(
        <StrictMode>
          <View />
        </StrictMode>,
      );

      const retry = await screen.findByRole('button');

      expect(onLazyError).toHaveBeenCalledOnce();
      expect(onLazyError).toHaveBeenCalledWith(
        expect.any(ResourceModuleLoadError),
        {
          resource: 'users',
        },
      );
      expect(onLazyError.mock.calls[0]![0].cause).toBe(cause);

      fireEvent.click(retry);
      await waitFor(() => expect(onLazyError).toHaveBeenCalledTimes(2));
      expect(load).toHaveBeenCalledTimes(2);
    });

    it('reports a preload failure without rendering', async () => {
      const onLazyError = vi.fn<LazyErrorHandler>();
      const { handle } = createLazyView(kind, async () => ({}), onLazyError);

      await expect(handle.preload()).rejects.toBeInstanceOf(
        LazyResourceModuleShapeError,
      );
      expect(onLazyError).toHaveBeenCalledOnce();
      expect(onLazyError.mock.calls[0]![1]).toEqual({
        resource: 'users',
      });
    });
  },
);

describe('onLazyError', () => {
  it('reports a missing member once, outside render', async () => {
    let isRendering = false;
    const onLazyError = vi.fn<LazyErrorHandler>(() => {
      expect(isRendering).toBe(false);
    });
    const factory = createFactory(onLazyError);
    const page = factory
      .defineResourceLayout({
        render: () => <p>Users</p>,
      })
      .createResourceLayout({
        resource: 'users',
        name: 'Users',
      });
    const Page = factory.defineResourceLayout.lazy({
      resource: 'users',
      load: async () => ({
        page,
      }),
    });
    const Missing = (
      Page as unknown as Record<string, ComponentType<Record<string, never>>>
    ).Missing!;

    await Page.preload();
    isRendering = true;
    const view = render(
      <StrictMode>
        <Missing />
      </StrictMode>,
    );
    view.rerender(
      <StrictMode>
        <Missing />
      </StrictMode>,
    );
    isRendering = false;
    expect(onLazyError).not.toHaveBeenCalled();
    await act(async () => undefined);

    expect(onLazyError).toHaveBeenCalledOnce();
    expect(onLazyError.mock.calls[0]![0]).toBeInstanceOf(
      LazyResourceStateNotFoundError,
    );
  });

  it('reports a retry that fails with the same error object', async () => {
    const error = new ResourceModuleLoadError('users', new Error('offline'));
    const onLazyError = vi.fn<LazyErrorHandler>();
    const { View } = createLazyView(
      'resource',
      () => Promise.reject(error),
      onLazyError,
    );

    render(<View />);
    fireEvent.click(await screen.findByRole('button'));

    await waitFor(() => expect(onLazyError).toHaveBeenCalledTimes(2));
  });

  it('keeps the original failure when the handler throws', async () => {
    const thrown = new Error('reporter failed');
    const { View } = createLazyView(
      'resource',
      () => Promise.reject(new Error('offline')),
      () => {
        throw thrown;
      },
    );

    render(<View />);

    expect(
      await screen.findByText('Retry resourceModuleLoad'),
    ).toBeInTheDocument();
    expect(console.error).toHaveBeenCalledWith(
      '[react-layout] onLazyError threw',
      thrown,
    );
  });

  it('omits the resource for a state preloaded before a layout uses it', async () => {
    const onLazyError = vi.fn<LazyErrorHandler>();
    const Detail = createFactory(onLazyError).createRenderState.lazy(() =>
      Promise.reject(new Error('offline')),
    );

    await expect(Detail.preload()).rejects.toBeInstanceOf(
      ResourceModuleLoadError,
    );
    expect(onLazyError.mock.calls[0]![1]).toEqual({
      resource: undefined,
    });
  });

  it('is not called for a successful load', async () => {
    const onLazyError = vi.fn<LazyErrorHandler>();
    const { handle } = createLazyView(
      'scoped',
      async () => ({
        Content: () => <p>Loaded</p>,
      }),
      onLazyError,
    );

    await handle.preload();
    expect(onLazyError).not.toHaveBeenCalled();
  });
});

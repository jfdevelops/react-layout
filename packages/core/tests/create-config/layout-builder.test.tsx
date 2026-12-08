import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useEffect, useState } from 'react';
import { afterEach, describe, expect, expectTypeOf, it, vi } from 'vitest';
import { z } from 'zod';
import { defineResourceLayout } from '../../src';

afterEach(cleanup);

describe('defineResourceLayout.config', () => {
  it('finalizes plain and shell layouts without requiring context', () => {
    const base = defineResourceLayout.config({
      resources: ['users'],
      namespace: true,
      name: 'Directory',
    });
    const plain = base({
      layout: {
        render: () => <span>plain</span>,
      },
    });
    const shell = base.withLayout({
      shell: {
        render: (_props, { children }) => <aside>{children}</aside>,
      },
    });
    const Plain = plain.createResourceLayout({
      resource: 'users',
    });
    const Shelled = shell.createResourceLayout({
      resource: 'users',
    });

    expect(Plain.Root.displayName).toBe('Directory');
    expect(plain).not.toHaveProperty('useContext');
    expect(shell).not.toHaveProperty('useContext');
    expect(base).toHaveProperty('withContext');
    expect(plain).not.toHaveProperty('withContext');
    render(
      <>
        <Plain.Root />
        <shell.Shell>
          <Shelled.Root>shell</Shelled.Root>
        </shell.Shell>
      </>,
    );
    expect(screen.getByText('plain')).toBeInTheDocument();
    expect(screen.getByText('shell')).toBeInTheDocument();
  });

  it('owns one context instance per plain layout and keeps it while inputs change', () => {
    const mounted = vi.fn<() => void>();
    const build = defineResourceLayout
      .config({
        resources: ['users', 'posts'],
        options: {
          title: z.string(),
        },
      })
      .withContext({
        props: {
          include: {
            title: {
              required: true,
              suppliedVia: 'component',
            },
          },
          custom: {
            initialCount: z.string().transform(Number),
          },
        },
        render: function useCounter(
          { title, initialCount },
          { resources, name },
        ) {
          const [count, setCount] = useState(initialCount);
          useEffect(mounted, []);

          return {
            title,
            count,
            setCount,
            resource: resources.current,
            name,
          };
        },
      });
    const definition = build({
      layout: {
        render: ({ children }, { context }) => {
          expectTypeOf(context.count).toEqualTypeOf<number>();

          return (
            <section>
              <span data-testid={context.title}>
                {context.resource}:{context.name}:{context.count}
              </span>
              <Counter />
              {children}
            </section>
          );
        },
      },
    });
    const Page = definition.createResourceLayout.forResource({
      resource: 'users',
      name: 'UsersPage',
    })();

    function Counter() {
      const { count, setCount, title } = definition.useContext();

      return (
        <button type='button' onClick={() => setCount(count + 1)}>
          {title}
        </button>
      );
    }

    const { rerender, unmount } = render(
      <>
        <Page title='first' initialCount='2' />
        <Page title='second' initialCount='7' />
      </>,
    );
    fireEvent.click(
      screen.getByText('first', {
        selector: 'button',
      }),
    );
    expect(screen.getByTestId('first')).toHaveTextContent('users:UsersPage:3');
    expect(screen.getByTestId('second')).toHaveTextContent('users:UsersPage:7');
    rerender(
      <>
        <Page title='updated' initialCount='9' />
        <Page title='second' initialCount='7' />
      </>,
    );
    expect(screen.getByTestId('updated')).toHaveTextContent(
      'users:UsersPage:3',
    );
    expect(mounted).toHaveBeenCalledTimes(2);
    unmount();
    render(<Page title='remounted' initialCount='9' />);
    expect(screen.getByTestId('remounted')).toHaveTextContent(
      'users:UsersPage:9',
    );
    expect(mounted).toHaveBeenCalledTimes(3);
  });

  it('exposes context inputs on every public render state and namespace root', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
        namespace: true,
      })
      .withContext({
        props: {
          custom: {
            label: z.string(),
          },
        },
        render: function useValue({ label }) {
          return {
            label,
          };
        },
      })({
      layout: {
        render: {
          default: (_props, { context }) => (
            <span>{context.label}:default</span>
          ),
          Loading: (_props, { context }) => (
            <span>{context.label}:loading</span>
          ),
          Empty: {
            props: {
              custom: {
                explanation: z.string(),
              },
            },
            render: ({ explanation }, { context }) => (
              <span>
                {context.label}:{explanation}
              </span>
            ),
          },
        },
      },
    });
    const Page = definition.createResourceLayout({
      resource: 'users',
    });
    const { rerender } = render(<Page.Root label='shared' />);

    expect(screen.getByText('shared:default')).toBeInTheDocument();
    rerender(<Page.Loading label='shared' />);
    expect(screen.getByText('shared:loading')).toBeInTheDocument();
    rerender(<Page.Empty label='shared' explanation='empty' />);
    expect(screen.getByText('shared:empty')).toBeInTheDocument();
  });

  it('reuses the plain provider in an automatic Error state', () => {
    const mounted = vi.fn<() => void>();
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        props: {
          custom: {
            label: z.string(),
          },
        },
        render: function useValue({ label }) {
          useEffect(mounted, []);

          return {
            label,
          };
        },
      })({
      layout: {
        render: {
          default: () => {
            throw new Error('page failed');
          },
          Error: (_props, { context }) => <span>{context.label}:failed</span>,
        },
      },
    });
    const Page = definition.createResourceLayout({
      resource: 'users',
    });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});

    try {
      render(<Page label='shared' />);
      expect(screen.getByText('shared:failed')).toBeInTheDocument();
      expect(mounted).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
    }
  });

  it('shares parsed root-schema outputs between context and page exactly once', () => {
    const parse = vi.fn<(input: string) => number>(Number);
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
        options: z
          .object({
            count: z.string().default('4').transform(parse),
          })
          .strict(),
      })
      .withContext({
        props: {
          include: {
            count: {
              required: true,
              suppliedVia: 'component',
            },
          },
          custom: {
            label: z.string(),
          },
        },
        render: function useValue({ count, label }) {
          return {
            count,
            label,
          };
        },
      })({
      layout: {
        props: {
          include: {
            count: {
              required: true,
              suppliedVia: 'component',
            },
          },
        },
        render: ({ count }, { context }) => (
          <span>
            {context.label}:{count}:{context.count}
          </span>
        ),
      },
    });
    const Page = definition.createResourceLayout({
      resource: 'users',
    });

    render(<Page label='shared' />);
    expect(screen.getByText('shared:4:4')).toBeInTheDocument();
    expect(parse).toHaveBeenCalledTimes(1);
  });

  it('reads config includes from the plain layout factory', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
        options: {
          title: z.string(),
        },
      })
      .withContext({
        props: {
          include: {
            title: true,
          },
        },
        render: function useValue({ title }) {
          return {
            title,
          };
        },
      })({
      layout: {
        render: (_props, { context }) => <span>{context.title}</span>,
      },
    });
    const Page = definition.createResourceLayout({
      resource: 'users',
      title: 'Factory title',
    });

    render(<Page />);
    expect(screen.getByText('Factory title')).toBeInTheDocument();
  });

  it('reuses immutable stages without sharing finalized context identities', () => {
    const base = defineResourceLayout.config({
      resources: ['users'],
    });
    const configured = base.withContext({
      render: function useValue() {
        return 'shared';
      },
    });
    const first = configured({
      layout: {
        render: () => <span>first</span>,
      },
    });
    const second = configured.withLayout({
      shell: {
        render: (_props, { children }) => <>{children}</>,
      },
    });

    expect(base).toHaveProperty('withContext');
    expect(configured).not.toHaveProperty('withContext');
    expect(configured).not.toHaveProperty('useContext');
    expect(first.useContext).not.toBe(second.useContext);
    expect(first).not.toHaveProperty('withLayout');
    expect(second).not.toHaveProperty('withLayout');
  });

  it('forwards context inputs through a scoped Root component', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        props: {
          custom: {
            initialCount: z.string().default('0').transform(Number),
          },
        },
        render: function useCounter({ initialCount }) {
          return {
            count: initialCount,
          };
        },
      })({
      layout: {
        render: ({ children }, { context }) => (
          <section>
            {context.count}
            {children}
          </section>
        ),
      },
    });
    const Directory = definition.createResourceLayout
      .forResources('users')
      .createComponent({
        props: {
          include: {
            initialCount: true,
          },
        },
        resources: {
          users: {
            render: () => <span>content</span>,
          },
        },
        render: ({ initialCount }, context) => (
          <context.Root>
            <context.Users initialCount={initialCount} />
          </context.Root>
        ),
      });

    render(<Directory resource='users' initialCount='4' />);
    expect(screen.getByText('content').parentElement).toHaveTextContent(
      '4content',
    );
  });

  it('provides context to standalone lazy fallbacks using the original inputs', () => {
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        props: {
          custom: {
            label: z.string().transform((value) => value.length),
          },
        },
        render: function useValue({ label }) {
          return {
            label,
          };
        },
      })({
      layout: {
        render: {
          default: () => <span>page</span>,
          Loading: (_props, { context }) => (
            <span>{context.label}:loading</span>
          ),
        },
      },
    });

    function Content() {
      return <span>loaded</span>;
    }

    const Directory = definition.createResourceLayout
      .forResources('users')
      .createComponent({
        props: {
          include: {
            label: true,
          },
        },
        resources: {
          users: {
            lazy: () => new Promise<{ Content: typeof Content }>(() => {}),
          },
        },
        render: ({ label }, context) => <context.Users label={label} />,
      });

    render(<Directory resource='users' label='shared' />);
    expect(screen.getByText('6:loading')).toBeInTheDocument();
  });

  it('reuses the existing plain provider for a nested scoped loading state', () => {
    const mounted = vi.fn<() => void>();
    const definition = defineResourceLayout
      .config({
        resources: ['users'],
      })
      .withContext({
        render: function useCounter() {
          const [count, setCount] = useState(1);
          useEffect(mounted, []);

          return {
            count,
            setCount,
          };
        },
      })({
      layout: {
        render: {
          default: ({ children }, { context }) => (
            <section>
              <button
                type='button'
                onClick={() => context.setCount((count) => count + 1)}
              >
                increment
              </button>
              {children}
            </section>
          ),
          Loading: (_props, { context }) => (
            <span>{context.count}:loading</span>
          ),
        },
      },
    });

    function Content() {
      return <span>loaded</span>;
    }

    const Directory = definition.createResourceLayout
      .forResources('users')
      .createComponent({
        resources: {
          users: {
            lazy: () => new Promise<{ Content: typeof Content }>(() => {}),
          },
        },
        render: (_props, context) => (
          <context.Root>
            <context.Users />
          </context.Root>
        ),
      });

    render(<Directory resource='users' />);
    expect(screen.getByText('1:loading')).toBeInTheDocument();
    expect(mounted).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByText('increment'));
    expect(screen.getByText('2:loading')).toBeInTheDocument();
    expect(mounted).toHaveBeenCalledTimes(1);
  });
});

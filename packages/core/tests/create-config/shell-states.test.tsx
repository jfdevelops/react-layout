import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState, type ReactNode } from 'react';
import { afterEach, expect, it, vi } from 'vitest';
import { createDefinedResourceLayout } from '../../src';

afterEach(cleanup);

/** A list that stays mounted as the shell, with one item as its page. */
function createListAndDetail(onListMount = () => {}) {
  const { defineResourceLayout } = createDefinedResourceLayout({
    resources: ['plugins'],
  });

  function List({ open, children }: { open: boolean; children: ReactNode }) {
    const [query, setQuery] = useState(() => {
      onListMount();

      return '';
    });

    return (
      <div data-testid='list' data-open={open}>
        <input
          aria-label='Search'
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
        {children}
      </div>
    );
  }

  const { Shell, createResourceLayout } = defineResourceLayout.withShell({
    shell: {
      render: (_props, { children, resources }) => (
        <List open={resources.current !== undefined}>{children}</List>
      ),
    },
    render: {
      default: () => <p>Plugin</p>,
      Loading: () => <p>Loading plugin</p>,
      Error: () => <p>Plugin failed</p>,
      NotFound: () => <p>No such plugin</p>,
    },
  });

  return {
    Shell,
    Plugin: createResourceLayout({
      resource: 'plugins',
    }),
  };
}

function isOpen() {
  return screen.getByTestId('list').dataset.open;
}

it.each(['Loading', 'Error', 'NotFound'] as const)(
  'reports the resource to the shell from the %s state',
  (state) => {
    const { Shell, Plugin } = createListAndDetail();
    const State = Plugin[state];

    render(
      <Shell>
        <State />
      </Shell>,
    );

    expect(isOpen()).toBe('true');
  },
);

it('keeps the list mounted while the detail moves between states', () => {
  const onListMount = vi.fn<() => void>();
  const { Shell, Plugin } = createListAndDetail(onListMount);
  const { rerender } = render(<Shell>{null}</Shell>);

  expect(isOpen()).toBe('false');
  fireEvent.change(screen.getByLabelText('Search'), {
    target: {
      value: 'maps',
    },
  });

  for (const State of [Plugin.Loading, Plugin, Plugin.NotFound]) {
    rerender(
      <Shell>
        <State />
      </Shell>,
    );
    expect(isOpen()).toBe('true');
  }

  rerender(<Shell>{null}</Shell>);
  expect(isOpen()).toBe('false');
  expect(screen.getByLabelText<HTMLInputElement>('Search').value).toBe('maps');
  expect(onListMount).toHaveBeenCalledTimes(1);
});

it('keeps the page reported after a state it references unmounts', () => {
  const { createRenderState, defineResourceLayout } =
    createDefinedResourceLayout({
      resources: ['plugins'],
    });
  const frame = createRenderState({
    state: 'Frame',
    render: () => <p>Frame</p>,
  });
  const { Shell, createResourceLayout } = defineResourceLayout.withShell({
    shell: {
      render: (_props, { children, resources }) => (
        <div data-testid='list' data-open={resources.current !== undefined}>
          {children}
        </div>
      ),
    },
    render: {
      ...frame.createRenderState({
        render: function Page(_props, { composables }) {
          const [shown, setShown] = useState(true);

          return (
            <>
              <button type='button' onClick={() => setShown(false)}>
                Hide
              </button>
              {shown && <composables.Ref />}
            </>
          );
        },
      }),
    },
  });
  const Plugin = createResourceLayout({
    resource: 'plugins',
  });

  render(
    <Shell>
      <Plugin />
    </Shell>,
  );
  fireEvent.click(screen.getByText('Hide'));

  expect(screen.queryByText('Frame')).toBeNull();
  expect(isOpen()).toBe('true');
});

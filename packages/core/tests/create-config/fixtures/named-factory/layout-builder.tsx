import { defineResourceLayout } from '@jfdevelops/react-layout';
import { useState } from 'react';
import { expectTypeOf } from 'vitest';
import { z } from 'zod';

const base = defineResourceLayout.config({
  resources: ['users', 'posts'],
  options: {
    title: z.string(),
  },
});
const configured = base.withContext({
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
  render: function useCounter({ title, initialCount }, { resources }) {
    expectTypeOf(title).toEqualTypeOf<string>();
    expectTypeOf(initialCount).toEqualTypeOf<number>();
    expectTypeOf(resources.current).toEqualTypeOf<
      'users' | 'posts' | undefined
    >();
    const [count, setCount] = useState(initialCount);

    return {
      title,
      count,
      setCount,
    };
  },
});
const plain = configured({
  layout: {
    props: {
      custom: {
        pageOnly: z.boolean(),
      },
    },
    render: (props, { context }) => {
      expectTypeOf(props.pageOnly).toEqualTypeOf<boolean>();
      expectTypeOf(context.count).toEqualTypeOf<number>();
      // @ts-expect-error Context inputs do not become layout render props.
      void props.initialCount;

      return <>{context.title}</>;
    },
  },
});
const Page = plain.createResourceLayout.forResource({
  resource: 'users',
})();
<Page title='Users' initialCount='2' pageOnly />;
// @ts-expect-error Context custom inputs are required on each plain layout.
<Page title='Users' pageOnly />;
// @ts-expect-error Context includes supplied by components are required there.
<Page initialCount='2' pageOnly />;
// @ts-expect-error Inputs use their schema input types.
<Page title='Users' initialCount={2} pageOnly />;
// @ts-expect-error Page custom props remain required.
<Page title='Users' initialCount='2' />;
expectTypeOf<
  ReturnType<typeof plain.useContext>['count']
>().toEqualTypeOf<number>();

const states = configured({
  layout: {
    render: {
      default: (_props, { context }) => <>{context.title}</>,
      Loading: (_props, { context }) => <>{context.count}</>,
      Empty: {
        props: {
          custom: {
            reason: z.string(),
          },
        },
        render: ({ reason }, { context }) => {
          expectTypeOf(context.count).toEqualTypeOf<number>();
          expectTypeOf(reason).toEqualTypeOf<string>();

          return (
            <>
              {context.title}:{reason}
            </>
          );
        },
      },
    },
  },
});
const StatefulPage = states.createResourceLayout.forResource({
  resource: 'posts',
})();
<StatefulPage title='Posts' initialCount='2' />;
<StatefulPage.Loading title='Posts' initialCount='2' />;
<StatefulPage.Empty title='Posts' initialCount='2' reason='empty' />;
// @ts-expect-error Public state components also require context inputs.
<StatefulPage.Loading />;
// @ts-expect-error State-local custom props remain required.
<StatefulPage.Empty title='Posts' initialCount='2' />;

const shell = configured.withLayout({
  layout: {
    render: (_props, { context }) => <>{context.title}</>,
  },
  shell: {
    render: (_props, { context, children }) => (
      <>
        {context.count}
        {children}
      </>
    ),
  },
});
<shell.Shell title='People' initialCount='2' />;
const ShellPage = shell.createResourceLayout.forResource({
  resource: 'users',
})({
  title: 'Create-time title',
});
<ShellPage />;
// @ts-expect-error Shared props belong on Shell in this finalization path.
<ShellPage initialCount='2' />;

const noContext = base({
  layout: {
    render: () => <div />,
  },
});
const noContextShell = base.withLayout({
  shell: {
    render: () => <div />,
  },
});
// @ts-expect-error A definition without context has no shared-context hook.
void noContext.useContext;
// @ts-expect-error A shell definition without context has no shared-context hook.
void noContextShell.useContext;
// @ts-expect-error Builders do not expose finalized definition helpers.
void configured.createResourceLayout;
// @ts-expect-error A configured context cannot be replaced by another context stage.
void configured.withContext;
// @ts-expect-error Finalized definitions cannot be finalized a second time.
void plain.withLayout;

const namespaced = defineResourceLayout.config({
  resources: ['users'],
  namespace: true,
  name: 'Directory',
})({
  layout: {
    render: () => <div />,
  },
});
const Namespace = namespaced.createResourceLayout({
  resource: 'users',
});
expectTypeOf(Namespace.Root.displayName).toEqualTypeOf<'Directory'>();
<Namespace.Root />;

const neverContext = defineResourceLayout
  .config({
    resources: ['users'],
  })
  .withContext({
    render: function useUnavailable() {
      throw new Error('unavailable');
    },
  })({
  layout: {
    render: () => <div />,
  },
});
expectTypeOf<
  ReturnType<typeof neverContext.useContext>
>().toEqualTypeOf<never>();

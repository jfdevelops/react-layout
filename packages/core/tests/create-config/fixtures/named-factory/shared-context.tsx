import { useState } from 'react';
import { z } from 'zod';
import { expectTypeOf } from 'vitest';
import { defineResourceLayout } from '@jfdevelops/react-layout';

const definition = defineResourceLayout
  .config({
    resources: ['users', 'posts'],
    options: {
      title: z.string().default('Settings'),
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
        count: z.string().transform(Number),
        enabled: z.boolean().default(true),
      },
    },
    render: function useSettings(
      { title, count, enabled },
      { resources, resource, name, inProps },
    ) {
      expectTypeOf(title).toEqualTypeOf<string>();
      expectTypeOf(count).toEqualTypeOf<number>();
      expectTypeOf(enabled).toEqualTypeOf<boolean>();
      expectTypeOf(resource).toEqualTypeOf<'users' | 'posts' | undefined>();
      expectTypeOf(resources.current).toEqualTypeOf<
        'users' | 'posts' | undefined
      >();
      expectTypeOf(name).toEqualTypeOf<string>();
      expectTypeOf(inProps).toEqualTypeOf<Record<string, unknown>>();
      const [value, setValue] = useState(count);

      return {
        title,
        value,
        setValue,
        enabled,
      };
    },
  })
  .withLayout({
    shell: {
      props: {
        custom: {
          shellOnly: z.string(),
        },
      },
      render: ({ shellOnly }, { context, children }) => {
        expectTypeOf(context.value).toEqualTypeOf<number>();
        expectTypeOf(shellOnly).toEqualTypeOf<string>();
        // @ts-expect-error Only properties returned by the producer are shared.
        void context.missing;

        return (
          <>
            {context.title}
            {children}
          </>
        );
      },
    },
    layout: {
      render: (_props, { context }) => {
        expectTypeOf(context.value).toEqualTypeOf<number>();

        return <>{context.title}</>;
      },
    },
  });

<definition.Shell count='2' shellOnly='shell' />;
// @ts-expect-error The context's required custom input is required on Shell.
<definition.Shell shellOnly='shell' />;
// @ts-expect-error Shell accepts the schema input, not its transformed output.
<definition.Shell count={2} shellOnly='shell' />;
// @ts-expect-error Existing shell custom inputs remain required.
<definition.Shell count='2' />;
expectTypeOf<
  ReturnType<typeof definition.useContext>['value']
>().toEqualTypeOf<number>();

const withoutContext = defineResourceLayout.withLayout({
  resources: ['users'],
  shell: {
    render: () => <div />,
  },
});
// @ts-expect-error A context hook exists only when context is configured.
void withoutContext.useContext;

const states = defineResourceLayout
  .config({
    resources: ['users'],
  })
  .withContext({
    render: function useValue() {
      return {
        label: 'shared',
      };
    },
  })
  .withLayout({
    shell: {
      render: (_props, { context, children }) => (
        <>
          {context.label}
          {children}
        </>
      ),
    },
    layout: {
      render: {
        default: (_props, { context }) => {
          expectTypeOf(context.label).toEqualTypeOf<string>();

          return <>{context.label}</>;
        },
        Loading: {
          render: (_props, { context }) => {
            expectTypeOf(context.label).toEqualTypeOf<string>();

            return <>{context.label}</>;
          },
        },
        Empty: (_props, { context }) => <>{context.label}</>,
      },
    },
  });
expectTypeOf<ReturnType<typeof states.useContext>>().toEqualTypeOf<{
  label: string;
}>();
const Page = states.createResourceLayout.forResource({
  resource: 'users',
})();
<states.Shell>
  <Page.Empty />
</states.Shell>;

function useTitle({ title }: { title?: string }) {
  return {
    title,
  };
}

const contextLast = defineResourceLayout
  .config({
    resources: ['users'],
    options: {
      title: z.string().default('Settings'),
    },
  })
  .withContext({
    props: {
      include: {
        title: 'optional',
      },
    },
    render: useTitle,
  })
  .withLayout({
    shell: {
      render: (_props, { context, children }) => (
        <>
          {context.title}
          {children}
        </>
      ),
    },
    layout: {
      render: (_props, { context }) => <>{context.title}</>,
    },
  });
expectTypeOf<ReturnType<typeof contextLast.useContext>>().toEqualTypeOf<{
  title: string | undefined;
}>();

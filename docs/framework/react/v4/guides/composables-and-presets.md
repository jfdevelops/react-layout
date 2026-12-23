---
title: Use composables and presets
description: Declare slots, add preset composables, rename and extend them, define your own and compose a page into a layout.
order: 40
---

A composable is a named slot such as `Layout`, `Title` or `Breadcrumb` that every page fills in the same way. A preset composable also carries its props, so a page supplies the values and your render callback supplies the markup. [Composables](../concepts/composables.md) explains the model.

In this guide you will:

- declare slots and wrap your own components
- add preset composables from companion packages
- combine presets that share a prop
- rename and extend a preset, and take a type from it
- define your own composable
- let callers change a composable's defaults
- turn a page into a composable layout
- use the lower-level composable helpers

## Declare slots

`layout.composables` receives a resource-aware `create` function. Each call returns a slot with a stable component name. `wrapWith` takes your own component or an HTML tag name. `name` is a string, or a callback that receives `{ resource, name, capitalize }` so each resource gets its own display name.

```tsx example=v4/guides/composable-slots.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import type { ReactNode } from 'react';

function PageFrame({ children }: { children?: ReactNode }) {
  return <div className='page-frame'>{children}</div>;
}

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  layout: {
    composables: (create) => ({
      // Wrap your own component, or an HTML tag name.
      Layout: create({
        name: 'PageLayout',
        wrapWith: PageFrame,
      }),
      Content: create({
        name: 'PageContent',
        wrapWith: 'main',
      }),
      // A name callback gives each resource its own display name.
      Sidebar: create({
        name: ({ resource, capitalize }) => `${capitalize(resource)}Sidebar`,
        wrapWith: 'aside',
      }),
    }),
    render: (_props, { composables }) => (
      <composables.Layout>
        <composables.Sidebar>Filters</composables.Sidebar>
        <composables.Content>Page content</composables.Content>
      </composables.Layout>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
});
```

A slot without `wrapWith` renders its children only. A slot you wrap with a component passes that component's props through, minus `children`.

## Add a preset

Install the preset package you need, then spread its factory into `composables`. Each factory takes a render callback that receives the preset's props.

```npm
npm i @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy
```

```pnpm
pnpm add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy
```

```yarn
yarn add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy
```

```bun
bun add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy
```

The preset's props appear in `props.include`, so the code that creates the page supplies `title`, `description` and `segments` once. Your render callback reads them from `props` and passes them to the preset.

```tsx example=v4/composable-presets.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  createHeaderComposable,
  createMetaComposable,
} from '@jfdevelops/react-layout-composable-copy';
import { createBreadcrumbComposable } from '@jfdevelops/react-layout-composable-navigation';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    composables: () => ({
      ...createHeaderComposable(({ title, description }) => (
        <header>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
      )),
      ...createMetaComposable(({ title, description }) => (
        <p>{`${title} | ${description}`}</p>
      )),
      ...createBreadcrumbComposable(({ segments }) => (
        <nav>{Object.keys(segments).join(' / ')}</nav>
      )),
    }),
    props: {
      include: {
        title: true,
        description: true,
        segments: true,
      },
    },
    render: (props, { composables }) => (
      <main>
        <composables.Meta title={props.title} description={props.description} />
        <composables.Breadcrumb segments={props.segments} />
        <composables.Header
          title={props.title}
          description={props.description}
        />
      </main>
    ),
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  name: 'Users',
  title: 'Users',
  description: 'Manage users',
  segments: {
    users: 'Users',
  },
});
```

[Preset composables](../plugins/presets.md) lists every preset package, its factories and its props.

## Presets that share a prop

Presets in one layout that declare the same prop receive the same page value, so they must share one definition. `Header` and `Meta` both extend the copy contract, which is why the example above supplies `title` and `description` once. Two different definitions for one prop throw a `ConflictingPresetPropError` when the page is created. Fix it by renaming one prop or by sharing one definition. See [ConflictingPresetPropError](../errors/conflicting-preset-prop.md).

An entry in an `options` map and a preset can also declare the same prop. The preset's definition is then the only one that validates the value, so rules on the option, such as a minimum length, never run. In development, a different definition for the same prop logs a warning. Use one definition for both, or `rename` the preset's prop.

A preset whose props are all optional can be rendered without props. It then uses the values supplied when the page was created.

## Rename and extend

Every factory made by `defineComposableComponent` accepts `rename` and has `extend`.

- `rename` gives a prop a new name (`{ items: 'steps' }`), or a new name and definition (`{ title: { name: 'heading', schema } }`).
- `extend` derives a new factory with its own `name`, props or wrapper.

An invalid rename throws an `InvalidPropRenameError`. See [InvalidPropRenameError](../errors/invalid-prop-rename.md).

```tsx example=v4/composable-rename-and-types.tsx
import { reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { createHeaderComposable } from '@jfdevelops/react-layout-composable-copy';
import { createNavigationComposable } from '@jfdevelops/react-layout-composable-navigation/contract';

export const createStepsComposable = createNavigationComposable.extend({
  name: 'Steps',
  rename: {
    items: 'steps',
  },
});

export const header = createHeaderComposable({
  rename: {
    title: {
      name: 'heading',
      schema: reactNode(),
    },
  },
  render: ({ heading }) => <h1>{heading}</h1>,
});

const itemsSchema = createNavigationComposable.getSchema('items');
const hrefSchema = createNavigationComposable.getSchema('items.[string].href');

export type NavigationItems = typeof itemsSchema.infer;
export type Href = typeof hrefSchema.infer;
```

## Take a type from a definition

`getSchema(path)` returns the definition at a path that starts with a prop name, and `infer` on the result is the value type. Inside definitions built from the built-in validators the path goes deeper: an object key is a segment, `[string]` is any key of a record, and `[number]` is any item of an array. The editor suggests the next segment after each dot.

- `infer` exists only in types and is `undefined` at runtime.
- A factory also holds its definitions under its name, for example `createNavigationComposable.Navigation.props`. When the name collides with a factory member or a function property, the member wins and the named alias is omitted. Use `factory.props` or `factory.getSchema` then.
- Paths stop at external schemas and custom validator functions, because Standard Schema exposes validation but not child definitions. You can still fetch and validate those leaves whole. A path that cannot be followed throws an `InvalidSchemaPathError`.

## Define your own composable

`defineComposableComponent` takes a `name`, `props` and an optional `wrapWith`. A prop is a Standard Schema or a validator function, so a composable needs no schema library. A validator receives `{ value, error }`, returns the validated value, and throws `error('message')` to reject one. `createPropValidator` makes a reusable one. Only composables accept bare validator functions; in layout `props.custom` wrap a validator with `createPropValidator`.

```tsx example=v4/guides/define-composable.tsx
import {
  builtIn,
  createPropValidator,
  defineComposableComponent,
} from '@jfdevelops/react-layout';

const text = createPropValidator(({ value, error }) => {
  if (typeof value !== 'string') {
    throw error('Expected text');
  }

  return value;
});

// A composable that declares the props it needs.
export const createNoticeComposable = defineComposableComponent({
  name: 'Notice',
  props: {
    title: text,
    description: text.optional(),
    tags: builtIn.array(builtIn.string).optional(),
    isDismissible: ({ value }) => value === true,
  },
});

// Calling the factory with a render callback returns `{ Notice }`.
export const notice = createNoticeComposable(
  ({ title, description, isDismissible, children }) => (
    <aside>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {isDismissible ? <button type='button'>Dismiss</button> : null}
      {children}
    </aside>
  ),
);
```

The thrown error becomes the `cause` of the `PropError` that reports the value. `props` takes the same shape as `props.custom`. A string on any prop other than `children` throws an `InvalidComposablePropsError`. See [InvalidComposablePropsError](../errors/invalid-composable-props.md).

## Let callers change a definition

When a definition depends on values a caller may change, use `defineComposableComponent.defineContext({ ... }).handler(...)`. Each context entry has a default `value` and an optional `handler` that decides how a supplied value is applied. A caller passes a value, or a function of the default, beside the other options.

```tsx example=v4/guides/composable-context.tsx
import {
  builtIn,
  createPropValidator,
  defineComposableComponent,
} from '@jfdevelops/react-layout';

// `tones` has a default that callers may change where they use the factory.
export const createNoticeComposable = defineComposableComponent
  .defineContext({
    tones: {
      value: ['info', 'warning'],
    },
  })
  .handler(({ tones }) => ({
    name: 'Notice',
    props: {
      message: builtIn.string,
      tone: createPropValidator(({ value, error }) => {
        if (typeof value !== 'string' || !tones.includes(value)) {
          throw error(`Expected one of ${tones.join(', ')}`);
        }

        return value;
      }).optional(),
    },
  }));

// Use the default tones.
export const defaultNotice = createNoticeComposable(({ message, tone }) => (
  <p data-tone={tone}>{message}</p>
));

// Add a tone by receiving the defaults and returning the new list.
export const extendedNotice = createNoticeComposable({
  tones: (defaults) => [...defaults, 'success'],
  render: ({ message, tone }) => <p data-tone={tone}>{message}</p>,
});
```

The action presets use this for their `intents`. See [Preset composables](../plugins/presets.md#actions).

## Turn a page into a composable layout

`makeComposable` is on every page whose layout defines composables. It returns the page's `Layout` composable with the other composables attached as members, named by `name`. A route can then render one layout and fill the slots it needs.

```tsx example=v4/guides/make-composable.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    composables: (create) => ({
      Layout: create({
        name: 'PageLayout',
        wrapWith: 'section',
      }),
      Header: create({
        name: 'PageHeader',
        wrapWith: 'header',
      }),
      Content: create({
        name: 'PageContent',
        wrapWith: 'div',
      }),
    }),
    render: (_props, { composables }) => (
      <composables.Layout>
        <composables.Header>Users</composables.Header>
        <composables.Content>Everyone with an account</composables.Content>
      </composables.Layout>
    ),
  },
});

const UsersPage = createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

// `Layout` becomes the root, with the other composables attached to it.
const UsersDetail = UsersPage.makeComposable({
  name: 'UsersDetail',
});

export function UsersDetailRoute() {
  return (
    <UsersDetail>
      <UsersDetail.Header>User detail</UsersDetail.Header>
      <UsersDetail.Content>Ada Lovelace</UsersDetail.Content>
    </UsersDetail>
  );
}
```

The layout must define a composable named `Layout`. Without one, `makeComposable` throws a `TypeError`, and a layout with no composables has no `makeComposable` at all. A [scoped component](./scoped-components.md) bound with `asHOF()` has it too, with its resource already set.

## Lower-level helpers

`@jfdevelops/react-layout` exports the functions it builds composables from. You need them when you build tooling or your own abstraction on top of composables.

| Export | What it does |
| --- | --- |
| `createComposableComponent({ name, wrapWith?, inProps?, outProps? })` | Creates one composable directly, outside a layout. `name` is a string. `inProps` and `outProps` declare props to validate and the value its children callback receives. |
| `createLayoutComposableFactory({ resource, name, capitalize })` | Returns the `create` function a layout passes to `composables`, resolved for one resource. |
| `resolveLayoutComposables(factory, context)` | Calls a `composables` callback with a `create` for that context and returns its record. |
| `collectComposablePresetEntries(composables)` | Lists the presets in a record as `{ key, props }`. Throws a `ConflictingPresetPropError` for conflicting props. |
| `resolveComposablePresetProps(composables, values, context?)` | Validates the values for every preset's props and returns them by preset key. |
| `LayoutComposablePresetProvider` | A context provider that supplies those values to preset components. |
| `makeComposable<Props>()({ components, name })` | The function behind `Page.makeComposable`. It returns a function that builds the composed layout. |

```tsx
import { createComposableComponent } from '@jfdevelops/react-layout';

const Layout = createComposableComponent({
  name: 'Layout',
  wrapWith: 'section',
});
```

A composable made this way works in a `composables` record next to the ones `create` makes.

## Next steps

- [Preset composables](../plugins/presets.md) lists each preset package.
- [Add props and validate them](./props-and-validation.md)
- [Inspect layouts during development](./develop-and-debug.md) shows composables in the inspector.

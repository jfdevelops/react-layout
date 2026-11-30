---
title: Add props and validate them
description: Declare options and props, describe React content with an adapter, validate without a schema library and handle validation errors.
order: 20
---

Options and props are described with schemas, and the page validates them each time it renders. This guide covers the common tasks. [Options and props](../concepts/props.md) explains the model, including where values come from.

In this guide you will:

- give a prop a default or transform it
- pass a component as a prop
- describe React content with an adapter
- validate without a schema library
- reuse the prop schemas of another page
- handle a `PropError`
- validate values outside a layout

## Give a prop a default or transform it

Use your schema library. The page passes your render callback the schema's output, so a default or a transform shows up in the callback's type.

```tsx
options: {
  pageSize: z.number().default(20),
  count: z.string().transform(Number),
},
```

With `pageSize` included as `true`, a page that omits it renders with `20`, and a callback that reads `count` receives a `number`.

> **Note:** With an options map, an include marked `'optional'` that the caller leaves out is not validated at all, so its default does not run and the callback receives `undefined`. A default applies to a required include, such as `true`. With one object schema, the whole object is validated and field defaults run.

To transform or refine across several fields, give `options` one object schema instead of a map. See [Options and props](../concepts/props.md#options).

## Require children

Every page accepts optional `children`. To require them, declare the shorthand in `custom`.

```tsx
props: {
  custom: {
    children: 'required',
  },
},
```

Only `children` accepts the string `'required'`. Any other prop that is a string throws a `LayoutConfigurationError`. To type children, give `children` a schema, which replaces the default.

## Pass a component as a prop

`componentSlot` declares an option whose value is a component, and describes the props that component receives. A slot declared as `actions` is supplied as `Actions` and rendered as `props.Actions`.

```tsx example=v4/guides/component-slot.tsx
import { componentSlot, defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    actions: componentSlot({
      props: {
        label: z.string(),
      },
    }),
  },
  layout: {
    props: {
      include: {
        title: true,
        actions: true,
      },
    },
    render: (props) => (
      <section>
        <h1>{props.title}</h1>
        <props.Actions label='Invite user' />
      </section>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  Actions: ({ label }) => <button type='button'>{label}</button>,
});
```

`componentSlot({ optional: true })` allows the slot to be omitted. A slot works in options and in `custom`. `isComponentSlot(value)` tells you whether a definition is a slot.

## Describe React content

A schema library does not know about `ReactNode`. An adapter package adds `reactNode()` and `reactElement()` for your library. Install the one that matches it. This page uses Zod. [Adapters](../plugins/adapters.md) lists all four.

```npm
npm i @jfdevelops/react-layout-adapter-zod
```

```pnpm
pnpm add @jfdevelops/react-layout-adapter-zod
```

```yarn
yarn add @jfdevelops/react-layout-adapter-zod
```

```bun
bun add @jfdevelops/react-layout-adapter-zod
```

`reactNode()` accepts anything React can render: strings, numbers, booleans, `null`, elements and arrays of nodes. It rejects a top-level `undefined`. `reactElement()` accepts an element such as `<Icon />` and rejects a component function, so pass `<Icon />`, not `Icon`.

To allow a value to be left out, use your library's optional wrapper, or mark the include `'optional'`.

```tsx example=v4/guides/react-values-zod.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { reactElement, reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    description: reactNode(),
    icon: reactElement().optional(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        icon: 'optional',
      },
      custom: {
        footer: reactNode().optional(),
      },
    },
    render: ({ title, description, icon, footer }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
        <footer>{footer}</footer>
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});
```

The other libraries follow the same pattern.

- Valibot: wrap with `v.optional(reactNode())`.
- ArkType: the helpers return a Standard Schema, not an ArkType `Type`, so ArkType methods such as `.optional()` and `.array()` are not available on them. Put the helper in an options map and mark the include `'optional'` when it may be omitted.
- Effect: the helpers return a Standard Schema converted from an Effect schema. A schema you compose yourself with `Schema.Struct` must go through `Schema.toStandardSchemaV1` before React Layout accepts it.

```tsx example=v4/guides/react-values-valibot.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-valibot';
import * as v from 'valibot';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: v.string(),
    description: reactNode(),
    icon: v.optional(reactElement()),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        icon: 'optional',
      },
      custom: {
        footer: v.optional(reactNode()),
      },
    },
    render: ({ title, description, icon, footer }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
        <footer>{footer}</footer>
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});
```

```tsx example=v4/guides/react-values-arktype.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-arktype';
import { type } from 'arktype';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: type('string'),
    description: reactNode(),
    icon: reactElement(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        // The helpers have no `.optional()`, so mark the include optional.
        icon: 'optional',
      },
    },
    render: ({ title, description, icon }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});
```

```tsx example=v4/guides/react-values-effect.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import {
  reactElement,
  reactNode,
} from '@jfdevelops/react-layout-adapter-effect';
import { Schema } from 'effect';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: Schema.toStandardSchemaV1(Schema.String),
    description: reactNode(),
    icon: reactElement(),
  },
  layout: {
    props: {
      include: {
        title: true,
        description: true,
        icon: 'optional',
      },
    },
    render: ({ title, description, icon }) => (
      <main>
        <h1>
          {icon}
          {title}
        </h1>
        {description}
      </main>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: <p>Manage users</p>,
});
```

## Validate without a schema library

The built-in validators need no schema library. They are Standard Schemas, so they work wherever a schema does.

| Validator | Accepts |
| --- | --- |
| `builtIn.string`, `number`, `boolean`, `unknown` | A string, a number other than `NaN`, a boolean, any value. |
| `builtIn.callable` | A function, which includes a component. |
| `builtIn.literal(...values)` | One of the listed values. |
| `builtIn.array(item)` | An array whose items match `item`. |
| `builtIn.tuple(...items)` | An array with exactly one item per schema, in order. |
| `builtIn.record(item)` | An object whose values match `item`, under any keys. |
| `builtIn.object(shape)` | An object with the given keys. |
| `builtIn.union(...schemas)` | A value that matches any of the schemas. |

Each has `.optional()`. `createPropValidator` makes your own from a function. The function receives `{ value, error }`, returns the validated value and throws `error('message')` to reject one. The thrown error becomes the `cause` of the `PropError`.

```tsx example=v4/guides/built-in-validators.tsx
import {
  builtIn,
  createPropValidator,
  defineResourceLayout,
  PropError,
  validateProps,
} from '@jfdevelops/react-layout';

// A reusable validator that explains why a value was rejected.
const slug = createPropValidator(({ value, error }) => {
  if (typeof value !== 'string' || !/^[a-z0-9-]+$/.test(value)) {
    throw error('Use lowercase letters, numbers and hyphens');
  }

  return value;
});

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: builtIn.string,
    tags: builtIn.array(builtIn.string).optional(),
    slug,
  },
  layout: {
    props: {
      include: {
        title: true,
        tags: 'optional',
        slug: true,
      },
      custom: {
        isCompact: createPropValidator(({ value }) => value === true),
      },
    },
    render: ({ title, tags, slug: pageSlug, isCompact }) => (
      <h1 data-slug={pageSlug} data-compact={isCompact}>
        {title} {tags?.join(', ')}
      </h1>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  slug: 'users',
});

// Validate values with the same schemas outside a layout.
export function readPageProps(input: Record<string, unknown>) {
  try {
    return validateProps(
      {
        title: builtIn.string,
        slug,
      },
      input,
    );
  } catch (error) {
    if (error instanceof PropError) {
      // The path names the failing prop, such as "slug".
      return {
        failedAt: error.path,
      };
    }

    throw error;
  }
}
```

Inline validator functions, without `createPropValidator`, are accepted by `defineComposableComponent` props only. In layout `props.custom`, wrap them with `createPropValidator`.

## Reuse the prop schemas of another page

`createPropsFromComponent(Page)` returns the prop schemas of a page, with `pick` and `omit` for choosing some of them. Pass the result as `custom` to another layout.

```tsx example=v4/guides/props-from-component.tsx
import {
  createPropsFromComponent,
  defineResourceLayout,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

const source = defineResourceLayout({
  resources: ['users'],
  layout: {
    props: {
      custom: {
        title: z.string(),
        pageSize: z.number().optional(),
      },
    },
    render: ({ title }) => <h1>{title}</h1>,
  },
});

export const UsersPage = source.createResourceLayout({
  resource: 'users',
  name: 'UsersPage',
});

// Reuse only the schemas you need on another page.
const target = defineResourceLayout({
  resources: ['users'],
  layout: {
    props: {
      custom: createPropsFromComponent(UsersPage).pick('title'),
    },
    render: ({ title }) => <h2>{title}</h2>,
  },
});

export const UserDetailPage = target.createResourceLayout({
  resource: 'users',
  name: 'UserDetailPage',
});
```

## Handle a PropError

A failed validation throws a `PropError`. Its message begins `Invalid prop "name": `, where `name` is the path to the failing value, such as `items.0.label` for a nested value. It also has `path`, `resource`, `layoutName`, `received`, `expected` and `issues`, and a `cause` only when the validator threw one, such as a `PropValidatorError`. The schema library's own failure is in `issues`.

A `PropError` thrown while a page renders reaches React's error handling like any render error. To show something else, declare an `Error` state. See [Render states](../concepts/states.md#errors). `PropError` is not a `ReactLayoutError`.

## Validate outside a layout

The functions the pages use are exported, so you can validate other values the same way.

| Function | Use |
| --- | --- |
| `validateProps(shape, props, context?)` | Validates each key in `shape` and returns the props with schema outputs. A key missing from `props` is validated as `undefined`, so optional schemas and defaults work. Keys not in `shape` pass through. Throws a `PropError`. The optional `context` names a `layoutName` and `resource` for the error. |
| `isStandardSchema(value)` | `true` when a value is a Standard Schema. |
| `resolvePropDefinitionValues(record)` | Returns a copy of a record where every entry that is a schema becomes `undefined`. Used to read the plain values from a mix of schemas and values. |
| `isComponentSlot(value)` | `true` when a definition came from `componentSlot`. |

The built-in validators example above ends with `validateProps` used outside a layout.

## Read and reuse schema definitions

`createDefinedResourceLayout` and created render states expose `options` and `props` accessors. Use them to share validators or derive types from a declared contract instead of maintaining duplicate interfaces.

| Accessor | Definitions returned |
| --- | --- |
| `factory.options` | Available option schemas, including options not selected by shared props. |
| `factory.props` | The shared include selection merged with shared custom prop schemas. |
| `state.options` | The option schemas bound to the state's factory. |
| `state.props` | The state's effective include selection and custom schemas, including shared and inherited props. |

Call an accessor or `.raw()` to read its schema map. `.raw(select)` transforms that map, and `.pick('title', 'description')` returns another accessor narrowed to those keys. The selected schemas keep their inferred types. Custom schemas override included schemas with the same name. An include override of `'optional'` wraps its schema to accept `undefined`; the original option schema remains available through `options`. The built-in `children` schema is included in effective `props`.

```ts
const titleSchema = factory.options.raw().title;
const selectedSchemas = factory.options.pick('title', 'description').raw();
const stateSchemas = frame.props.raw();
```

Here `factory` and `frame` are the definitions from [Render states](./render-states.md#derive-from-a-created-state-directly). Accessors return validator definitions; they do not expose creation-time values or current component props. Their results are intended for reading and reuse, so do not mutate the schema map.

Schema accessors and `props.include: 'all'` can enumerate option maps, option callbacks returning maps, and inspectable Zod, Valibot, or ArkType object schemas. Standard Schema itself does not expose object fields. If an object schema hides its field definitions, use a map of individual prop schemas; enumeration raises `LayoutConfigurationError` instead of returning an incomplete contract. Existing explicit include maps remain available for opaque object schemas.

Reading preset schemas evaluates the composables definition without rendering its components. Keep composables definitions pure. For a state derived from a code-split reference, preload its lazy state entry or render it before reading `props`; unresolved metadata raises `LayoutConfigurationError`. Eager and deferred states expose their schemas immediately. The raw handle returned by `createRenderState.lazy` keeps its loading API; derive a state with `fromState` to use schema accessors.

## Next steps

- [Add render states](./render-states.md)
- [Adapters](../plugins/adapters.md) lists every adapter export
- [PropError](../errors/prop.md) and [PropValidatorError](../errors/prop-validator.md)

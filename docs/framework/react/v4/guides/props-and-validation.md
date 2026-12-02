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
- reuse the schemas of a factory or state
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

## Reuse the schemas of a factory or state

A shared factory and every state made with the factory's `createRenderState` have `options` and `props`. They return the schemas you declared, with their types, not values. Use them to share a validator or take a type without declaring it again. Added in 4.4.0.

| Accessor | Returns |
| --- | --- |
| `factory.options` | Every option schema, including options that no `include` selects. |
| `factory.props` | The factory's shared `include` selection and its `custom` props, plus `children`. |
| `state.options` | The option schemas of the state's factory. |
| `state.props` | The state's effective props: shared, inherited, included and custom, plus `children`. |

Call an accessor, or its `.raw()`, to get the map of schemas. `.raw(select)` returns whatever `select` returns for that map. `.pick('title', 'description')` returns another accessor with only those keys, and the editor suggests the keys.

```tsx example=v4/guides/schema-accessors.tsx
import { z } from 'zod';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const factory = createDefinedResourceLayout({
  resources: ['users', 'teams'],
  options: {
    title: z.string(),
    description: z.string(),
  },
  props: {
    include: {
      description: 'optional',
    },
  },
});

// The schemas you declared, with their types.
export const titleSchema = factory.options.raw().title;
export const pageSchemas = factory.options.pick('title', 'description').raw();
export type Title = z.infer<typeof titleSchema>;

// The shared props include `description` as `'optional'`, so this schema accepts `undefined`.
export const descriptionSchema = factory.props.raw().description;

export const notice = factory.createRenderState({
  state: 'Notice',
  props: {
    custom: {
      message: z.string(),
    },
  },
  render: ({ message }) => <p>{message}</p>,
});

export const messageSchema = notice.props.raw().message;
export type Message = z.infer<typeof messageSchema>;

// Another state reuses the schema without declaring it again.
export const reminder = factory.createRenderState({
  state: 'Reminder',
  props: {
    custom: notice.props.pick('message').raw(),
  },
  render: ({ message }) => <aside>{message}</aside>,
});
```

What the results contain:

- A `custom` schema replaces an included schema with the same name.
- An include of `'optional'` or `{ required: false, ... }` returns the schema wrapped to accept `undefined`. `options` returns the original schema.
- `children` is in every `props` result.
- The result is a map of schemas, so you can pass it as another state's `props.custom`.
- Nothing is read until you call an accessor, and each call reads again.

> **Warning:** Do not change the returned map. When `options` is a map, the accessor returns the object you declared, so a change affects every page made from the factory.

### Limits

- When `options` is an object schema, the accessors and `include: 'all'` need to list its fields. These forms work: Zod `z.object(...)`, optionally wrapped by `.optional()` or a similar wrapper; Valibot `v.object(...)` and `v.strictObject(...)`; and an ArkType object type with at least one key. Any other form throws, including `v.looseObject`, `v.objectWithRest`, a Zod schema with `.transform()` or `.pipe()`, and an ArkType type that is not a single object. With an object schema that cannot be listed, `options` and `props` throw a `LayoutConfigurationError` on every read, and `include: 'all'` throws when the state is created. Rendering with an explicit include map still works. Use a map of schemas when you need the accessors.
- Reading preset props calls your `composables` callback without rendering anything, so keep it free of side effects.
- A state derived from a lazy state, and any alias of it, throws a `LayoutConfigurationError` from `options` and `props` until its own entry has loaded. Loading the source is not enough, and an alias needs its own entry loaded too. Call `preload()` on the entry of the state you read, for example `await derived.default.preload()` or `await alias.Detail.preload()`, or render it first. Eager and deferred states answer right away.
- The value `createRenderState.lazy` returns has no accessors. Derive a state from it with `createRenderState.fromState`. See [Derive a state](./render-states.md#derive-a-state).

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

## Next steps

- [Add render states](./render-states.md)
- [Adapters](../plugins/adapters.md) lists every adapter export
- [PropError](../errors/prop.md) and [PropValidatorError](../errors/prop-validator.md)

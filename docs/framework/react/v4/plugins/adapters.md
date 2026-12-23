---
title: Adapters
description: Reference for the schema adapter packages, with reactNode, reactElement, createResourceSchema and the tools for writing your own adapter.
order: 10
---

An adapter gives your schema library `reactNode()` and `reactElement()` schemas for React values, and `createResourceSchema` for resource keys. Install the adapter that matches your library when options or props hold JSX. Strings, numbers and objects need no adapter. [Add props and validate them](../guides/props-and-validation.md#describe-react-content) shows how to use them in a layout.

## Packages

| Package | Schema library | Peers |
| --- | --- | --- |
| `@jfdevelops/react-layout-adapter-zod` | Zod | `react`, `zod ^4.0.0` |
| `@jfdevelops/react-layout-adapter-valibot` | Valibot | `react`, `valibot ^1.0.0` |
| `@jfdevelops/react-layout-adapter-arktype` | ArkType | `react`, `arktype ^2.2.8 \|\| ^3.0.0` |
| `@jfdevelops/react-layout-adapter-effect` | Effect | `react`, `effect ^4.0.0` |
| `@jfdevelops/react-layout-adapters` | None. Shared tools for writing an adapter. | `react` |

Each schema-specific package depends on `@jfdevelops/react-layout-adapters`, so you install only the one you use, together with its schema library.

```npm
npm i @jfdevelops/react-layout-adapter-zod zod
```

```pnpm
pnpm add @jfdevelops/react-layout-adapter-zod zod
```

```yarn
yarn add @jfdevelops/react-layout-adapter-zod zod
```

```bun
bun add @jfdevelops/react-layout-adapter-zod zod
```

```npm
npm i @jfdevelops/react-layout-adapter-valibot valibot
```

```pnpm
pnpm add @jfdevelops/react-layout-adapter-valibot valibot
```

```yarn
yarn add @jfdevelops/react-layout-adapter-valibot valibot
```

```bun
bun add @jfdevelops/react-layout-adapter-valibot valibot
```

```npm
npm i @jfdevelops/react-layout-adapter-arktype arktype
```

```pnpm
pnpm add @jfdevelops/react-layout-adapter-arktype arktype
```

```yarn
yarn add @jfdevelops/react-layout-adapter-arktype arktype
```

```bun
bun add @jfdevelops/react-layout-adapter-arktype arktype
```

```npm
npm i @jfdevelops/react-layout-adapter-effect effect
```

```pnpm
pnpm add @jfdevelops/react-layout-adapter-effect effect
```

```yarn
yarn add @jfdevelops/react-layout-adapter-effect effect
```

```bun
bun add @jfdevelops/react-layout-adapter-effect effect
```

The Zod, Valibot, ArkType and Effect commands above are alternatives. Run the one for your library.

## reactNode

Import: `import { reactNode } from '@jfdevelops/react-layout-adapter-zod'` (or the package for your library).

Signature: `reactNode()` returns a schema for a React node. It takes no arguments, and each call returns a new schema.

| Value | Accepted |
| --- | --- |
| A string, number or boolean | Yes. |
| `null` | Yes. |
| A React element or portal | Yes. |
| An array or other iterable of nodes | Yes, when every item is a node. Nested `undefined` and `null` items are valid. A one-shot iterator is rejected, so turn it into an array first. |
| `undefined` at the top level | No. Use the schema library's optional wrapper. |
| A bigint or a promise-like value | Only with React 19 or newer. |
| A function | No. |

The failure message is `Expected a React node` for Zod and Valibot. Zod and Valibot results are native schemas. The Effect result is a Standard Schema converted from an Effect schema. The ArkType result is typed as `ReactNodeSchema`, a Standard Schema interface, so ArkType methods such as `.optional()` and `.array()` are not available on it in TypeScript.

## reactElement

`reactElement()` returns a schema for a React element, checked with `React.isValidElement`. It accepts `<Icon />` and fragments. It rejects a component function such as `Icon`, strings and `undefined`. Failure messages and result types follow `reactNode`. The ArkType result is typed as `ReactElementSchema`.

## createResourceSchema

`createResourceSchema(input, options?)` builds a native schema of resource keys from the resources you declared. The inferred type keeps the literals. It was added in adapters 1.1.0, with core 4.2.0.

| Part | Details |
| --- | --- |
| `input` | A `resources` accessor from a definition or factory, an array of definitions, a selection such as `resources.pick('users')`, or an accessor method such as `resources.pick`. |
| `options.format` | `'union'` (default) for one resource key, or `'array'` for an array of keys. |
| `options.nested` | `'exclude'` (default) for top-level keys only, `'names'` to add nested names, or `'paths'` to add dot paths. |
| `options.args` | The arguments to pass when `input` is an accessor method. Required when the method needs arguments. |

Both nesting modes include every declared depth and the parent names. Only declared names are included. The result is a native schema: a Zod enum, a Valibot picklist, an ArkType `type`, or a Standard Schema for Effect.

```tsx example=v4/plugins/resource-schema.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-zod';

const { resources } = defineResourceLayout({
  resources: [
    'dashboard',
    {
      value: 'settings',
      subResources: ['profile', 'billing'],
    },
  ],
  layout: {
    render: () => <main />,
  },
});

// z.infer: 'dashboard' | 'settings'
export const topLevel = createResourceSchema(resources);

// Include nested resources by name or by dot path.
export const names = createResourceSchema(resources, {
  nested: 'names',
});

export const paths = createResourceSchema(resources, {
  nested: 'paths',
});

// An array of resources instead of one.
export const list = createResourceSchema(resources, {
  format: 'array',
});

// A selection from the accessor.
export const picked = createResourceSchema(resources.pick('dashboard'));

// Call an accessor method with its arguments.
export const omitted = createResourceSchema(resources.omit, {
  args: ['dashboard'],
});

export const parsed = paths.parse('settings.billing');
```

The other libraries use the same arguments.

```tsx example=v4/plugins/resource-schema-valibot.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-valibot';
import * as v from 'valibot';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A native Valibot picklist of the resource keys.
export const resourceSchema = createResourceSchema(resources);

export const parsed = v.parse(resourceSchema, 'settings');
```

```tsx example=v4/plugins/resource-schema-arktype.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-arktype';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A native ArkType type of the resource keys.
export const resourceSchema = createResourceSchema(resources);

export const parsed = resourceSchema.assert('settings');
```

```tsx example=v4/plugins/resource-schema-effect.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createResourceSchema } from '@jfdevelops/react-layout-adapter-effect';

const { resources } = defineResourceLayout({
  resources: ['dashboard', 'settings'],
  layout: {
    render: () => <main />,
  },
});

// A Standard Schema of the resource keys, converted from an Effect schema.
export const resourceSchema = createResourceSchema(resources);

export const validate = resourceSchema['~standard'].validate;
```

## Write your own adapter

For a schema library without an adapter, use `@jfdevelops/react-layout-adapters`.

```npm
npm i @jfdevelops/react-layout-adapters
```

```pnpm
pnpm add @jfdevelops/react-layout-adapters
```

```yarn
yarn add @jfdevelops/react-layout-adapters
```

```bun
bun add @jfdevelops/react-layout-adapters
```

`createAdapter({ node, element })` takes two functions. Each receives a type guard for `ReactNode` or `ReactElement` and returns your library's Standard Schema for it. The result is `{ reactNode, reactElement }`. The callbacks run when a helper is called, so each call builds a new schema. Configure messages and optionality with your library.

```ts example=v4/plugins/custom-adapter.ts
import { createAdapter } from '@jfdevelops/react-layout-adapters';
import { z } from 'zod';
import type { ReactElement, ReactNode } from 'react';

// Wrap the React checks in your schema library's constructors.
export const { reactNode, reactElement } = createAdapter({
  node: (check) => z.custom<Exclude<ReactNode, undefined>>(check),
  element: (check) => z.custom<ReactElement>(check),
});
```

`createResourceSchemaAdapter<Types>({ union, array })` builds `createResourceSchema` for your library. `Types` describes the schema types your library makes for a set of literals, `union` builds a schema from a list of strings, and `array` wraps one in an array. Selection, nesting and the `args` option are handled for you.

```ts example=v4/plugins/resource-schema-adapter.ts
import {
  createResourceSchemaAdapter,
  type ResourceSchemaTypes,
} from '@jfdevelops/react-layout-adapters';
import { z } from 'zod';

// Describe the schema types your library produces for a set of literals.
interface NativeResourceSchemas extends ResourceSchemaTypes {
  readonly union: z.ZodEnum<Record<this['value'], this['value']>>;
  readonly array: z.ZodArray<this['union']>;
}

// Supply the two constructors; selection and nesting are handled for you.
export const createResourceSchema =
  createResourceSchemaAdapter<NativeResourceSchemas>({
    union: (values) => z.enum(values),
    array: (schema) => z.array(schema),
  });
```

`getResourceSchemaValues(input, options?)` returns the list of literal values a resource schema would accept, without building a schema. `schemaTypeNameSymbol` is a symbol that the adapters set on a schema to give it a display name, so the devtools show `ReactNode` or `ReactElement` instead of `unknown`. The package also exports the types `ResourceSchemaTypes`, `ResourceSchemaAdapterOptions`, `CreateResourceSchema`, `ResourceSchemaInput`, `ResourceSchemaOptions`, `ResourceSchemaFormat`, `ResourceSchemaNested`, `ResourceSchemaArguments`, `ResourceSchemaResult`, `ResourceSchemaValue`, `ResourceSchemaOptionValue`, `ResourceSchemaDefinitions` and `SchemaResource`.

## Next steps

- [Add props and validate them](../guides/props-and-validation.md)
- [Options and props](../concepts/props.md)

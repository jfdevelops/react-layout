---
title: TypeScript
description: What React Layout infers from your definitions, where you state a type yourself, and how to take types back out.
order: 50
---

You rarely write type arguments with React Layout. Resource keys, props, component names and state names are inferred from your definitions. This page explains what is inferred, the rules the inference follows and the few places you write a type yourself.

The library's CI checks the published factory types against TypeScript 5.9 and 6.

## What is inferred

| Inferred | From |
| --- | --- |
| Resource keys | The `resources` list. A `resource` that is not declared is a type error, and paths complete one segment at a time. |
| Option and prop types | Your schemas. Callers pass each schema's input type, and render callbacks receive its output type. |
| Component names | The `name` you set. Without one, resource `'users'` gives the exact literal type `'UsersLayout'`. |
| State names | Inline render maps give the union of their keys. |
| Composables | The `composables` callback, including each preset's props. |
| Required props | Includes and custom props. A missing required prop is a type error and a runtime error. |

```tsx example=v4/concepts/typescript.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { createNavigationComposable } from '@jfdevelops/react-layout-composable-navigation/contract';
import { z } from 'zod';

const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
});

const { createResourceLayout } = factory.defineResourceLayout({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }) => <h1>{title}</h1>,
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

// The component name is an exact literal, so no type argument is needed.
export const name: 'UsersLayout' = Users.displayName;

createResourceLayout({
  // @ts-expect-error 'billing' is not one of the declared resources.
  resource: 'billing',
  title: 'Billing',
});

// Bind the state names a shared state can be called from.
const createState = factory.createRenderState.forStates(
  'default',
  'Loading',
  'Error',
);

export const Frame = createState({
  state: 'Frame',
  render: (_props, { state }) => <p>Rendering {state}</p>,
});

// Take a prop's type out of a composable contract.
const itemsSchema = createNavigationComposable.getSchema('items');

export type NavigationItems = typeof itemsSchema.infer;
```

## Let TypeScript infer

Most large builder types declare their type parameters as invariant, so assigning one instantiation to another fails even when the shapes look compatible. Inferred usage works. Do not write type arguments by hand, and do not store a builder or a page in a variable annotated with a hand-written type. Take a type from the value with `typeof` instead.

## State names across files

An inline render map knows all its state names. A state created with `createRenderState` in its own file does not know which layout will call it, so it types the calling state as `string`. When a shared state should know the exact set, create it with `createRenderState.forStates(...names)`. The call has no effect at runtime. It only fixes the union that `context.state` is typed as, as the example above shows.

## Take a type out

Preset composables and built-in validators record their structure, so you can read the type of one prop. `getSchema(path)` on a composable factory returns the definition at a path, and `typeof schema.infer` is the value type. The path starts with a prop name. After a built-in object, a key is a segment, `[string]` is any key of a record, and `[number]` is any item of an array. The editor suggests the next segment after each dot.

`infer` exists only in types and is `undefined` at runtime. Paths stop at external schemas such as a Zod object, because Standard Schema describes validation but not child definitions.

A shared factory and a state made with `createRenderState` return their schemas through `options` and `props`, with their types. `factory.options.raw().title` is the schema you declared, so your schema library's inference, such as `z.infer<typeof titleSchema>`, gives the value type. See [Reuse the schemas of a factory or state](../guides/props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).

`getSchemaAtPath(schema, path)` does the same for a built-in validator you hold directly, and throws an `InvalidSchemaPathError` for a path it cannot follow. See [Use composables and presets](../guides/composables-and-presets.md#take-a-type-from-a-definition).

## Type utilities

These small types are exported for building on the library.

| Type | Use |
| --- | --- |
| `Show<T>` | Flattens an object type so editors display it as one object. |
| `ShowCallable<T>` | Like `Show`, but keeps the call signature of a callable type. |
| `UnionToIntersection<U>` | Turns a union into an intersection. |
| `MergeIntersection<T>` | Flattens an intersection into one object type. |
| `BaseComponent<Name, Props>` | A component type with a literal `displayName`. |

## A limit with composables in state entries

Declare the composables a state uses in the layout-level `composables` callback, not inside a state entry's own `composables`. TypeScript cannot infer the callback's return type inside the reverse-mapped state entries of an inline render map. If a state needs `create` or its own dependencies, declare it with `createRenderState`, which has no such limit.

## Editor suggestions for sub-resource keys

The `isSubResourceKey` helper accepts either a `path` or a `resource`. In TypeScript 5.9 the editor still offers root suggestions for the `path` property. TypeScript 6 follows the typed prefix. The complete path is validated either way.

## Next steps

- [Options and props](./props.md) explains input and output types.
- [Add render states](../guides/render-states.md#share-chrome-across-states) uses `forStates`.
- [API reference](../reference/index.md) lists every exported type.

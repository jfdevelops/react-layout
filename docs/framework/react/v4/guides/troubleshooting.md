---
title: Troubleshooting
description: How errors are reported, and the symptom, cause and fix for the common errors and type errors.
order: 150
---

Find the heading that matches what you see. Each entry gives the cause and the fix, and links to the error's own page when it has one.

## How errors are reported

Most errors React Layout throws extend `ReactLayoutError`, which extends `Error`. A `ReactLayoutError` has:

- `code`, a short identifier such as `invalidResource`;
- `scope`, the area it belongs to, such as `resource`;
- `context`, the values that describe the failure, such as the resource and the valid resources;
- `renderMessage(renderer?)`, which returns the message, or your own text built from the scope and context;
- `toJSON()`, which returns the name, code, scope, message and a JSON-safe context.

Some errors are not part of that hierarchy:

| Error | Why it is separate |
| --- | --- |
| `PropError`, `PropValidatorError`, `InvalidSchemaPathError` | They come from the validator package. |
| `ConflictingPresetPropError`, `InvalidComposablePropsError`, `InvalidPropRenameError` | They come from the composables package. |
| `ResourceModuleLoadError`, `ResourceRenderError` | They describe a failed import or render and extend `Error`. |
| `TypeError` | Thrown for async schemas, option schemas that do not produce an object, and renderer arguments of the wrong shape. |

## Definitions and resources

### A `resource` is a type error, or a lookup throws `InvalidResourceError`

The resource is not in the `resources` list. Add it to the definition or fix the spelling. See [InvalidResourceError](../errors/invalid-resource.md). Sub-resources use dot paths such as `users.managers`. `resources.parse` accepts top-level keys only.

### `useResource` throws `MissingResourceProviderError`

The component is not rendered inside a page created by that definition. Render it under a created page, or wrap it in the definition's `ResourceProvider`. See [MissingResourceProviderError](../errors/missing-resource-provider.md).

### A definition throws `InvalidConfigError` for a sub-resource

A sub-resource uses a reserved name: `component`, `errorComponent`, `pendingComponent`, `notFoundComponent`, `detail` or `new`. Rename it. See [InvalidConfigError](../errors/invalid-config.md).

### `LayoutConfigurationError` when creating a page

A contract was broken while declaring or creating layouts, such as an empty resource list, a reserved state name or a scoped name that collides. Read the message to find the contract. See [LayoutConfigurationError](../errors/layout-configuration.md).

### `InvalidPartError` or `InvalidPartTypeError` from a naming convention

A naming part has an undeclared key or the wrong kind of value. Declare the part with `defineLayoutName.defineParts(...)`, pass a value of the declared kind, or set `strict: false`. See [Name generated components](./naming.md).

## Props and validation

### `Invalid prop "title": …`

A `PropError`. Read `error.path`, `error.layoutName`, `error.resource` and `error.issues` to find the prop. A missing required prop reports the same way. Supply the value, or make the schema optional or give it a default. See [PropError](../errors/prop.md).

### A page throws when it renders, not when I create it

Values for ordinary options are checked each time the page renders, including the ones you gave at creation. A wrong value shows up on the first render. Values for preset composable props are checked at creation. See [Options and props](../concepts/props.md#when-validation-runs).

### An option's schema does not run

When `options` is a map, a preset composable that declares a prop with the same name replaces the option's definition. The console shows `Option "title" and composable "Heading" declare different definitions for one prop` in development. Share one definition between them, or `rename` the preset's prop. When `options` is one object schema, that schema always runs. See [Presets that share a prop](./composables-and-presets.md#presets-that-share-a-prop).

### A schema default does not apply

With an options map, an include marked `'optional'` that nobody supplies is not validated, so its default does not run. Use a required include, such as `true`, handle `undefined` in the render callback, or give `options` one object schema, which applies field defaults.

### An async schema throws a `TypeError`

Validation is synchronous. Validate async data before rendering, and use schemas that do not return promises. See [TypeError](../errors/type.md).

### `reactNode()` rejects `undefined`

An adapter's `reactNode()` rejects a top-level `undefined`. Use the schema library's optional wrapper for a prop that may be omitted, or mark the include `'optional'`. `null` is a valid node.

### `children` is required but the page does not render children

`props.custom.children: 'required'` is checked at runtime and by types. Pass children, or remove the shorthand to keep them optional.

### An option object schema throws `TypeError`

An object schema given as `options` must produce an object. A transform that returns something else throws `React Layout options schemas must produce an object.`

### "Cannot enumerate this option schema"

Your `options` is an object schema whose fields cannot be listed, and you read `options` or `props` on a factory or state, or used `include: 'all'`. Only these forms can be listed: Zod `z.object(...)`, optionally wrapped by `.optional()` or a similar wrapper; Valibot `v.object(...)` and `v.strictObject(...)`; and an ArkType object type with at least one key. Other forms throw, such as `v.looseObject`, `v.objectWithRest`, a Zod schema with `.transform()` or `.pipe()`, and an ArkType type that is not a single object. Use a map of schemas for `options`. An explicit include map still renders with the object schema, but the accessors keep throwing. See [Reuse the schemas of a factory or state](./props-and-validation.md#reuse-the-schemas-of-a-factory-or-state) and [`LayoutConfigurationError`](../errors/layout-configuration.md).

## Render states

### My `Error` state shows for the page but not for `Page.Loading`

The `Error` state catches failures in the default state and in deferred and lazy states. It does not wrap other named states. Wrap those in your own error boundary. See [Render states](../concepts/states.md#errors).

### A state name throws `LayoutConfigurationError`

The name is reserved, such as `name`, `props`, `resource`, `call` or `Root` with `namespace: true`. A state made with `createRenderState` also cannot be named `as`, `options`, `props`, `createRenderState` or `asComposable`. Choose another name.

### Reading a state's props throws "Preload the lazy render state"

The state derives from a lazy state, and its own entry has not loaded yet, so its schemas are not known. Loading the source is not enough, and an alias needs its own entry loaded too. Call `preload()` on the entry of the state you read, for example `await derived.default.preload()` or `await alias.Detail.preload()`, or render it first. See [Reuse the schemas of a factory or state](./props-and-validation.md#reuse-the-schemas-of-a-factory-or-state).

## Composables

### Two presets disagree: `ConflictingPresetPropError`

Presets in one layout that declare the same prop must share one definition. Use `rename` on one preset to give its prop a new name, or make both extend one contract. See [ConflictingPresetPropError](../errors/conflicting-preset-prop.md).

### `InvalidPropRenameError` or `InvalidComposablePropsError`

A `rename` entry is reserved, duplicated or unknown, or a composable prop is a string other than the `children: 'required'` shorthand. See [InvalidPropRenameError](../errors/invalid-prop-rename.md) and [InvalidComposablePropsError](../errors/invalid-composable-props.md).

### `makeComposable` throws a `TypeError`

`makeComposable` uses the composable named `Layout` as the root. Add a `Layout` composable to the layout. A layout with no composables has no `makeComposable`.

### `getSchema` throws `InvalidSchemaPathError`

The path does not resolve, or it enters an external schema or a custom validator function. Paths stop at those leaves. Fetch the leaf and validate it whole. See [InvalidSchemaPathError](../errors/invalid-schema-path.md).

## Resource config and routing

### `getComponent` throws `InvalidComponentError`

The slot is not configured on that node. Add it to the config, or choose a configured slot. Path getters from `createGetComponent` return `null` for an unconfigured slot instead. See [InvalidComponentError](../errors/invalid-component.md).

### A lookup throws `InvalidPathError`, `InvalidSubResourceError` or `MissingPathVariableError`

The path does not exist in the config, the sub-resource is not configured, or a variable such as `$resource` was not supplied. See [InvalidPathError](../errors/invalid-path.md), [InvalidSubResourceError](../errors/invalid-sub-resource.md) and [MissingPathVariableError](../errors/missing-path-variable.md).

### `'component' does not exist in type` when calling a renderer

Without a `factory`, selecting a path returns the configured component, not a function. Add a `factory` to `createRenderer` to call the selection with `{ component, params, props }`.

### `params` rejects `componentKey`

The key belongs in `component`. Move it out of `params`. See [Migrating from v3 to v4](./migration.md).

### The `displayName` callback breaks on `path.toUpperCase()`

`path` is an object. Use `path.value`, or `path.capitalize()`.

## Lazy loading

### `LazyResourceModuleShapeError`

The lazy module must have exactly one named export created by the library. `received` holds the count it found. Export one component or state, or split the module. See [LazyResourceModuleShapeError](../errors/lazy-resource-module-shape.md).

### `LazyResourceStateNotFoundError`

A lazy page was asked for a state its module does not have. See [LazyResourceStateNotFoundError](../errors/lazy-resource-state-not-found.md).

### The lazy `Error` shows `ResourceModuleLoadError`

The import failed. The `cause` holds the original error. Call `retry` to import again. See [ResourceModuleLoadError](../errors/resource-module-load.md).

### My lazy `Error` does not show for a render exception

Lazy defaults handle lazy failures only. Give the layout an `Error` state for render failures. See [ResourceRenderError](../errors/resource-render.md).

### Calling `defineLazyDefaults` throws

Lazy defaults must be defined before a lazy page is created, in every build. A repeated call throws in production and replaces the defaults in development. Move the call earlier, and call it once.

### `Page.loading` or `Page.then` is `undefined`

State access on a lazy page needs a capitalized name. Awaiting a lazy component does not treat it as a thenable.

## Hosted surfaces

### `hostedBy` is required, or it is rejected

Hosted factories require `hostedBy`. Root factories reject it. Create the layout through `defineResourceSurface` when you need a host, and through `defineResourceLayout` when you do not. A value outside `host.resources` is rejected unless `host.resources` is `'*'`.

## Devtools

### The inspector is empty

Pass the full factory result as `source`, not one created component. Definitions made outside the factory, and modules that were never imported, do not appear. Lazy declarations appear before they are imported.

### The inspector renders nothing

The default import is empty when `process.env.NODE_ENV` is `'production'`. Use the `/production` entry, or `reactLayoutDevtools({ production: true })` with the Vite plugin, to keep it on purpose.

### Source links or state previews are missing

They need `@jfdevelops/react-layout-devtools-vite` in a development Vite build. They are not added in production builds or server-side transforms.

## Packages and versions

### Peer dependency warnings from an adapter

Adapters need `react` 18 or newer and their schema library in the supported range: Zod `^4.0.0`, Valibot `^1.0.0`, ArkType `^2.2.8 || ^3.0.0` and Effect `^4.0.0`. See [Installation](../installation.md#companion-packages).

### An Effect schema is not accepted

A schema you compose yourself is not a Standard Schema. Convert it with `Schema.toStandardSchemaV1(...)`.

### A type error you cannot explain

See [TypeScript](../concepts/typescript.md) for the inference rules, invariant builder types and editor differences between TypeScript versions.

## Next steps

- [API reference](../reference/index.md)
- [Migrating from v3 to v4](./migration.md)

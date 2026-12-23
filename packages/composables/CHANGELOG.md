# @jfdevelops/react-layout-composables

## 1.2.2

### Patch Changes

- 1e39801: Update `@jfdevelops/create-error` to 0.3.0.
- Updated dependencies [1e39801]
  - @jfdevelops/react-layout-validator@1.2.1

## 1.2.1

### Patch Changes

- 3c3c4fe: Use a shared `CapitalizeFn` interface for capitalization callbacks. It preserves literal return types and centralizes the overload contract used by layout naming and renderer paths.

  Shared selection helpers remain bundled implementation details. The private internals package is unversioned and is not published or tagged.

## 1.2.0

### Minor Changes

- 62d8112: Add `getSchema(path)` to factories created by `defineComposableComponent`. The path starts with a prop, `actions`, optionally followed by a path into a built-in definition: `actions.[string].href`. Only the next segment is suggested by the editor, and the returned definition is typed, with its value type as `typeof schema.infer`. A factory built with `defineContext` returns the definitions made from its default values.

  Path checking follows recorded schema children and rejects paths into external schemas and custom validator functions.

- d710f10: A factory created by `defineComposableComponent` holds its definition under its name: `createActionsComposable.Actions.props` are the prop definitions, each usable as a validator, and `typeof createActionsComposable.Actions.infer.actions` is a prop's value type. `infer` exists only in types and is `undefined` at runtime. An extended factory is read under its own name. The type is exported as `ComposableDefinition`.

  Names that collide with factory methods or inherited function properties remain valid component names. In those cases the factory API takes precedence and the named definition alias is omitted; the definitions remain available through `factory.props`.

### Patch Changes

- Updated dependencies [caeb573]
- Updated dependencies [e8bf8ef]
- Updated dependencies [62d8112]
- Updated dependencies [708be93]
  - @jfdevelops/react-layout-validator@1.2.0

## 1.1.0

### Minor Changes

- 7eb2eaa: Add `defineComposableComponent.defineContext({ ... }).handler(...)` for composables whose definition depends on values a caller may change. Each context entry has a default `value` and an optional `handler` that decides how a supplied value is applied. `handler` on the builder receives the values and returns the definition. A caller passes a value, or a function of the default, beside the other options (a value that is itself a function is supplied only as a function of the default): `createNotice({ tones: (defaults) => [...defaults, 'loud'], render })`.
- 9e37bf5: A prop of `defineComposableComponent` can now be a validator function instead of a Standard Schema. The function receives `{ value, error }`: the supplied value as `unknown` and an `error` helper. It returns the validated value, whose type is the prop type, and rejects it with `throw error('Expected text')`. `error` creates a `PropValidatorError`. The thrown error is the `cause` of the `PropError` that reports the value. `createPropValidator` turns a validator function into a reusable definition, and `.optional()` on its result accepts a missing value.

  A composable's `props` is now typed with the same `CustomPropsObject` as `props.custom`, so `children: 'required'` is accepted. A string on any other prop throws `InvalidComposablePropsError`.

  The composables package and `@jfdevelops/react-layout` re-export `builtIn`, `createPropValidator` and `PropValidatorError`.

- d6ea68f: Add `rename` and `extend` to factories created by `defineComposableComponent`. `rename` gives a default prop a new name (`{ items: 'tabs' }`) or a new name and definition (`{ title: { name: 'heading', schema } }`). `extend` derives a new factory with its own name, props, or wrapper. An invalid rename throws `InvalidPropRenameError`.

  Preset composables in one layout that declare the same prop must now share one definition. Two different definitions for one prop throw `ConflictingPresetPropError` when the layout is created; previously the last definition silently won.

  The composables package now validates its error contexts with the built-in validators and no longer depends on arktype.

### Patch Changes

- Updated dependencies [1707339]
- Updated dependencies [9e37bf5]
  - @jfdevelops/react-layout-validator@1.1.0

## 1.0.0

### Major Changes

- 65da0eb: Release every React Layout package as part of the coordinated major release for the Standard Schema prop system and updated public types.
- a418ac4: Consolidate types that were duplicated across the codebase.

  - `Show`, `ShowCallable`, `UnionToIntersection`, `BaseComponent`, and `capitalize` now have one definition, shared by `@jfdevelops/react-layout` and `@jfdevelops/react-layout-composables`.
  - **Breaking:** the composables `Show` previously reduced a callable type to its bare call signature. It is now the same plain mapped type as in core; use `ShowCallable` to keep a call signature.
  - `LayoutIncludeProps` is defined once and replaces the hand-written `IncludedProps<MergedLayoutInProps<…>>` constraints.
  - `NonEmptyResources` and `NestedSubResourceDefinitions` each have a single definition next to `ResourceDefinition`.

- a418ac4: Add `@jfdevelops/react-layout-internals`, the single home for types and helpers shared across React Layout packages (`Show`, `ShowCallable`, `UnionToIntersection`, `BaseComponent`, `capitalize`). It is a private workspace package. Core and composables bundle its helpers and types into their published output and keep re-exporting the public types. It is an implementation detail with no stability guarantee; do not import it directly.

  The layout, render-state, and lazy-default `props` shapes now share one `PropsContract` interface, with `TypedPropsContract` for checked custom props, instead of repeating `{ include?, custom? }` inline.

- c60ad4f: Remove `createProp` and the legacy prop-definition system. Props are described only with Standard Schema definitions (Zod, Valibot, ArkType, Effect, or any other Standard Schema library) and the React adapters.

  **Removed**

  - `createProp`, `createPrimitivePropBuilder`, `isPropDefinitionShape`, and every builder class and type exported by `@jfdevelops/react-layout-validator` (`BaseProp`, `StringProp`, `ObjectProp`, `ComponentProp`, `LegacyPropDefinition`, and the rest).
  - Values carried by a definition. A literal definition no longer supplies its own value; give the schema a default.

  **Changed**

  - `@jfdevelops/react-layout-validator` now exports `PropDefinition`, `PropDefinitions`, `ResolveProps`, `ResolveInputProps`, `InputDefinitions`, `DefinitionVisibility`, `validateProps`, `validateDefinition`, `resolvePropDefinitionValues`, `isStandardSchema`, and `PropError`. `AnyBuiltPropDefinition` is now `PropDefinition`; `BuiltPropShape` is `PropDefinitions`; `ResolveLayoutProps`, `ResolveLayoutPropsAsDefined`, and `ResolvedBuiltPropShape` are `ResolveProps`; `ResolveLayoutInputProps` and `ResolvedInputShape` are `ResolveInputProps`. It no longer has a React peer dependency.
  - A failed prop reports the schema's own message as `Invalid prop "<path>": <message>`, including for a missing required prop.
  - Whether an object keeps undeclared keys is decided by your schema library.
  - A defined composable uses an explicitly passed prop, even `undefined`, instead of falling back to the provider value.
  - The breadcrumb composable's default `segments` definition is an ArkType-backed schema exported as `BreadcrumbSegmentsSchema`. `@jfdevelops/react-layout-composables` no longer re-exports `createProp`.
  - Devtools display schema types, vendor names, and required/optional metadata when available without validating values. Unsupported metadata falls back to `unknown`.
  - `@jfdevelops/react-layout-internals` exports `NonEmptyReadonlyArray`.

  See "Migrating from `createProp`" in `docs/standard-schema.md`.

  Component slots are available through `componentSlot`. Callback options and nested reusable selections remain supported. Use `createPropsFromComponent(Component).pick(...)` or `.omit(...)` to reuse component prop schemas.

### Patch Changes

- 27941fc: Keep property documentation on its property in published declarations. The declaration bundler moved every single-line `/** … */` member comment onto the line of the member before it, so editors showed no docs (or the wrong docs) on hover. Member comments are now written in block form, which the bundler preserves.
- Updated dependencies [65da0eb]
- Updated dependencies [27941fc]
- Updated dependencies [c60ad4f]
  - @jfdevelops/react-layout-validator@1.0.0

## 0.6.0

### Minor Changes

- 766e29b: Accept whole object schemas as options and synchronous Standard Schema field definitions alongside legacy prop validators,
  including schema constants, inferred caller inputs and render outputs, defaults,
  transforms, and contextual schema issues. Add native React node and element
  schemas through separate opt-in Zod, Valibot, and ArkType adapter packages. Deprecate
  the custom createProp builder in preparation for removal in the next major release.

  Expose the named createAdapter factory from the schema-library independent
  adapters package for constructing native React node and element schemas.

### Patch Changes

- Updated dependencies [766e29b]
  - @jfdevelops/react-layout-validator@0.5.0

## 0.5.1

### Patch Changes

- 0e7c7d3: Bump `@jfdevelops/create-error` to 0.2.1 and drop the local type-export patch now that the published package re-exports the needed types.
- Updated dependencies [0e7c7d3]
  - @jfdevelops/react-layout-validator@0.4.1

## 0.5.0

### Minor Changes

- f9ebf87: Add `createProp.array(itemDefinition)` with inferred element types, optional arrays, unions, and indexed validation errors. Re-export `createProp` from the composables package.
- dbd131a: Add an object overload to factories returned by `defineComposableComponent`, allowing per-instance prop extensions and overrides, names, wrappers, and render callbacks. Preserve the existing render-callback overload and factory defaults.
- 9638939: Expose optional React children in render props and generated component calls by default. Reserve `props.custom.children: 'required'` for controlling the built-in content slot, with validation. Forward actual children to defined-composable render callbacks and the shell's first render argument.

### Patch Changes

- Updated dependencies [f9ebf87]
  - @jfdevelops/react-layout-validator@0.4.0

## 0.4.0

### Minor Changes

- 6af59d5: Add persisted development composable outlines, labelled by owning layout, with hover and selection linking to the inspector. Instrument intrinsic roots without adding layout wrappers; skip roots without a DOM element.

### Patch Changes

- e2f7c2b: Highlight the toolbar's current layout on hover or keyboard focus, and add a per-item highlight button to the inspector. Targeted page highlights work independently of composable outlines and follow mounted roots as the app changes. Mark existing layout roots only in development, without adding DOM wrappers.

## 0.3.1

### Patch Changes

- ea3f501: Restore breadcrumb segments inference and props.include suggestions when presets come from a separately installed composables version. Recognize preset metadata across distinct declaration symbols for the shared runtime key.

  Accept the public base-prop shape across validator versions without requiring the same protected class identity.

  Preserve shared include inference when a packaged breadcrumb is spread alongside locally created composables.

- Updated dependencies [ea3f501]
  - @jfdevelops/react-layout-validator@0.3.1

## 0.3.0

### Minor Changes

- 5bc1c23: Add an opt-in Vite development plugin that supplies source locations and enables per-instance render-state previews. Show declaration and registration files with Open in editor actions in the inspector. Add typed defineLayoutPreview fixtures, Auto controls, forced-state indicators, recoverable preview errors, and cleanup when the last inspector disconnects. Production builds and server-side transforms are not instrumented.

## 0.2.8

### Patch Changes

- Updated dependencies [b67e590]
  - @jfdevelops/react-layout-validator@0.3.0

## 0.2.7

### Patch Changes

- 715f3f8: Use `@jfdevelops/create-error` with ArkType-backed Standard Schemas to provide named, typed errors throughout the React Layout packages.
- Updated dependencies [715f3f8]
  - @jfdevelops/react-layout-validator@0.2.7

## 0.2.6

### Patch Changes

- Updated dependencies [bf71123]
  - @jfdevelops/react-layout-validator@0.2.6

## 0.2.5

### Patch Changes

- Updated dependencies [54f9024]
  - @jfdevelops/react-layout-validator@0.2.5

## 0.2.4

### Patch Changes

- acc2ae3: Use one structured `PropError` with precise prop paths, layout names, and resources for missing or invalid props.
- Updated dependencies [acc2ae3]
  - @jfdevelops/react-layout-validator@0.2.4

## 0.2.3

### Patch Changes

- Disable tsdown auto-generated exports so `package.json` types conditions are preserved when publishing.
- Updated dependencies
  - @jfdevelops/react-layout-validator@0.2.3

## 0.2.2

### Patch Changes

- Restore `types` export condition and `.d.mts` types entry for correct TypeScript resolution under `moduleResolution: "bundler"`.
- Updated dependencies
  - @jfdevelops/react-layout-validator@0.2.2

## 0.2.1

### Patch Changes

- 6b29ea9: Add `types` condition to package exports for correct TypeScript resolution under `moduleResolution: "bundler"`. Also corrects the top-level `types` field to point to `.d.mts` instead of `.d.cts`.
- Updated dependencies [6b29ea9]
  - @jfdevelops/react-layout-validator@0.2.1

## 0.2.0

### Minor Changes

- 6dfc052: Split validators, composables, and breadcrumb preset into dedicated packages.

### Patch Changes

- Updated dependencies [6dfc052]
  - @jfdevelops/react-layout-validator@0.2.0

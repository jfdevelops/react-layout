# @jfdevelops/react-layout

## 4.9.0

### Minor Changes

- 73660d4: Add `createResourceConfig.forStates` to build resource config entries for several pages from the same states.

## 4.8.0

### Minor Changes

- 97fc1d5: Add `createResourceConfig.fromPage` to build a resource config entry from the states a page has.
- d080484: Add `errorStates` to name the state shown when another state fails to render, and `rethrow` to pass router signals such as redirects through layout error boundaries.

### Patch Changes

- 0c7b7e5: Let `createReusable` select options named like inherited object properties, such as `constructor`, which previously failed with an ambiguous property error.
- 441dce5: Keep a page reported to its `Shell` when a state rendered inside that page unmounts.

## 4.7.0

### Minor Changes

- b3729b9: Add an `onLazyError` option to `createDefinedResourceLayout` that is called once for each failed lazy load, so apps can report failures that an `Error` component handles.
- 781820d: Add an `onRenderError` option to `createDefinedResourceLayout` that is called when a layout's `Error` state handles a render failure, so apps can report errors that never reach their own error boundary.

### Patch Changes

- bdec3ac: Show a layout's `Error` state when the content of a `createRenderState.lazy` state fails to render, matching default and deferred states.

## 4.6.0

### Minor Changes

- f7fe3aa: Core no longer depends on arktype. Its error contexts, `children` shorthand, component slots and resource checks use the library's built-in validators, which removes about 48 KB (gzipped) from a production bundle. Messages for these checks now read like `Expected a ReactNode` or `Expected one of users, posts`. To keep using ArkType schemas, install `arktype` and `@jfdevelops/react-layout-adapter-arktype` yourself.
- 5b05ab3: Warn in development when an entry in `options` and a preset composable declare the same prop with different definitions. The preset's definition replaces the option's, so the option's rules never run. Share one definition, or `rename` the preset's prop.

### Patch Changes

- 1e39801: Update `@jfdevelops/create-error` to 0.3.0.
- 7ce3056: Prepare shell, shared context, custom prop and whole-schema reusable validation once instead of on every render or call. Fix a component slot prop that disappeared when a page with a whole-object `options` schema rendered again.
- Updated dependencies [1e39801]
  - @jfdevelops/react-layout-validator@1.2.1
  - @jfdevelops/react-layout-composables@1.2.2

## 4.5.0

### Minor Changes

- 71d3ca5: Add the immutable `defineResourceLayout.config(config).withContext(context)` builder flow. Finalize a plain layout by calling the builder, or use `.withLayout()` to add a shell. Context props and return values are inferred before consuming render callbacks, with an internal provider owned by each plain layout instance or the persistent shell. Finalized definitions with context expose a typed `useContext()` hook for descendant components. Context is optional, and both finalization paths also work directly from `.config()`.

## 4.4.1

### Patch Changes

- fe42c98: Preserve ReactNode types in reusable helper inputs and results so custom React content remains assignable to JSX children.

## 4.4.0

### Minor Changes

- d6d40c1: Add state-bound createRenderState derivation and as() aliases with optional rendering and display names, include: 'all' for render-state builders, and typed options and effective props schema accessors on shared factories and created states.

### Patch Changes

- 6d3296a: Fix host and render-state include completions and expose withShell on bound layout factories, including hosted surfaces.

## 4.3.0

### Minor Changes

- 899a5fb: Add `resources.parse(value)` to validate unknown input and return a typed resource key, throwing `InvalidResourceError` for invalid values. Resource selections returned by `pick` and `omit` also expose `parse`.

## 4.2.0

### Minor Changes

- 4ad676e: Add createResourceSchema to each schema adapter, using a shared createResourceSchemaAdapter factory and supporting literal union and array schemas, independent nested-resource handling, and typed arguments for resource methods.

### Patch Changes

- b871a4e: Expose resource accessors on scoped layout factories and layout building blocks.
- Updated dependencies [4ad676e]
  - @jfdevelops/react-layout-adapter-arktype@1.1.0
  - @jfdevelops/react-layout-composables@1.2.1

## 4.1.0

### Minor Changes

- 8fbd52f: Support typed display-name path mappings, segment helpers, and literal-preserving path.create(...parts). Add path.capitalize({ join }) with independent delimiter removal and segment capitalization flags or a typed custom join callback, while retaining both callback and mapping display names. Share string concatenation types and runtime implementation through internals.

### Patch Changes

- @jfdevelops/react-layout-composables@1.2.1

## 4.0.0

### Major Changes

- 4b21676: Replace positional renderer factory arguments with one options object containing independent `component`, `params`, and `props` fields:

  ```tsx
  const renderUsers = renderPage("users");
  const Page = renderUsers({
    component: "component",
    params: { count: "1" },
    props: { label: "Users" },
  });
  ```

  Migrate `factory(componentKey, props)` to `factory({ component: componentKey, props })`. For parameter objects, move `componentKey` into `component` and place the remaining path/custom parameters under `params`. `component` accepts only a configured component key or `'*'`.

  Using `component: '*'` returns the factory result for every configured component slot, keyed by its component key. Path/custom parameters and factory props apply to each result. Fields are optional when their declared inputs are optional or defaulted; the options object can be omitted when every field is optional.

- 4b21676: The `displayName` callback now receives a typed path object. Replace direct string operations on `path` with `path.value`. Template interpolation and `path.toString()` still produce the original path string; the `render` callback continues receiving its string path.

  `path.is(prefix)` matches the exact path and dot-separated descendants, narrowing `path.value`. `path.capitalize()` capitalizes the current path; passing a valid path capitalizes that literal. Passing `'*'` returns the current path capitalized, with its string type widened to the union of all capitalized valid paths. The callback also exposes the existing top-level `capitalize` helper. Path arguments complete one segment at a time.

  Selections with configured descendants expose `forResource(relativePath)`, preserving their renderer, factory, and scoped overrides. For example, `renderPage('users').forResource('detail')` selects the same renderer as `renderPage('users.detail')`. Leaf selections omit `forResource` from both their type and runtime object.

  Descendant selection on a Component returned by a factory remains component-only and does not run that factory again.

### Patch Changes

- 4fb0d99: Complete resource paths one segment at a time in `getComponent`, `createGetComponent`, `getComponentForPath`, `forPaths`, and `isSubResourceKey`, while continuing to validate the complete supplied path. Fully specified paths keep their inferred return types.

  TypeScript 5.9 still offers root suggestions for the `path` property inside `isSubResourceKey` options; TypeScript 6 follows that property's typed prefix.

- 3c3c4fe: Use a shared `CapitalizeFn` interface for capitalization callbacks. It preserves literal return types and centralizes the overload contract used by layout naming and renderer paths.

  Shared selection helpers remain bundled implementation details. The private internals package is unversioned and is not published or tagged.

- Updated dependencies [3c3c4fe]
  - @jfdevelops/react-layout-composables@1.2.1

## 3.3.0

### Minor Changes

- 62d8112: Add `getSchema(path)` to factories created by `defineComposableComponent`. The path starts with a prop, `actions`, optionally followed by a path into a built-in definition: `actions.[string].href`. Only the next segment is suggested by the editor, and the returned definition is typed, with its value type as `typeof schema.infer`. A factory built with `defineContext` returns the definitions made from its default values.

  Path checking follows recorded schema children and rejects paths into external schemas and custom validator functions.

- d710f10: A factory created by `defineComposableComponent` holds its definition under its name: `createActionsComposable.Actions.props` are the prop definitions, each usable as a validator, and `typeof createActionsComposable.Actions.infer.actions` is a prop's value type. `infer` exists only in types and is `undefined` at runtime. An extended factory is read under its own name. The type is exported as `ComposableDefinition`.

  Names that collide with factory methods or inherited function properties remain valid component names. In those cases the factory API takes precedence and the named definition alias is omitted; the definitions remain available through `factory.props`.

### Patch Changes

- Updated dependencies [caeb573]
- Updated dependencies [62d8112]
- Updated dependencies [d710f10]
- Updated dependencies [e8bf8ef]
- Updated dependencies [62d8112]
- Updated dependencies [708be93]
  - @jfdevelops/react-layout-validator@1.2.0
  - @jfdevelops/react-layout-composables@1.2.0

## 3.2.0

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
- Updated dependencies [7eb2eaa]
- Updated dependencies [9e37bf5]
- Updated dependencies [d6ea68f]
  - @jfdevelops/react-layout-validator@1.1.0
  - @jfdevelops/react-layout-composables@1.1.0

## 3.1.0

### Minor Changes

- 35c0493: Add reusable resource renderers with inferred schema parameters, scoped path selection, immutable render overrides, and arbitrary factory outputs. Unify builder parameter options while retaining deprecated compatibility methods.

## 3.0.0

### Major Changes

- 65da0eb: Release every React Layout package as part of the coordinated major release for the Standard Schema prop system and updated public types.
- a418ac4: Consolidate types that were duplicated across the codebase.

  - `Show`, `ShowCallable`, `UnionToIntersection`, `BaseComponent`, and `capitalize` now have one definition, shared by `@jfdevelops/react-layout` and `@jfdevelops/react-layout-composables`.
  - **Breaking:** the composables `Show` previously reduced a callable type to its bare call signature. It is now the same plain mapped type as in core; use `ShowCallable` to keep a call signature.
  - `LayoutIncludeProps` is defined once and replaces the hand-written `IncludedProps<MergedLayoutInProps<…>>` constraints.
  - `NonEmptyResources` and `NestedSubResourceDefinitions` each have a single definition next to `ResourceDefinition`.

- 65da0eb: Give React component custom props optional ReactNode children by default, including the schemas retained for component prop reuse. Reusable helpers and option schemas receive no implicit children. Explicit component children schemas replace the default without losing their input/output types, validation, defaults, or transforms.

  Merge scoped custom declarations before applying implicit defaults so unrelated resource declarations cannot overwrite an explicit children schema.

- a418ac4: Make the public generic types cheaper to type-check. Checking the core package and its tests takes about 45% fewer type instantiations and roughly half the check time.

  - The large builder and result types (`DefinedResourceLayout`, `BoundDefineResourceLayout`, `CreateDefinedResourceLayoutResult`, `CreateRenderState`, `CreateViewMapRenderStatesOptions`, `DefinedResourceLayoutFromStates`, `RenderStateReferences`, `FromStateDefinition`, and the resource/scoped layout builders) declare the variance of their type parameters, so TypeScript no longer measures it structurally.
  - **Breaking:** most of those parameters are declared invariant. Assigning one of these types to the same type with different type arguments, which could previously succeed structurally, is now an error. Inferred usage is unaffected.
  - Internal implementation casts no longer compare two large generic types.
  - **Breaking:** `Show` is now a plain mapped type and no longer preserves call signatures. Use the new `ShowCallable` for types that may be callable.
  - `MergedLayoutInProps` resolves the inferred options once instead of twice.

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

- a418ac4: Give the definition and context types shared bases, and one generic name per slot.

  - New `RenderDefinition<Props, Composables, Render>` interface. `LayoutDefinition`, `ShellLayoutDefinition`, `TypedInlineRenderState`, and the render-state definitions now extend it, so they are interfaces with one documented `props`, `composables`, and `render`.
  - **Breaking:** `RenderStateContext` takes its parameters as `<Resources, Composables, States>`, matching the layout and shell render contexts. It was `<Composables, Resources, States>`, and `Resources` no longer has a default.
  - Every `createResourceLayout` call shape builds on one `{ resource, name?, props? }` base.
  - The resource-selection helpers have a single definition.
  - Type parameters use one name per slot: `Options`, `IncludeProps`, `CustomProps`, and `Resources`. Positions are unchanged.

### Minor Changes

- 7f503fe: Remove the deprecated `defineLazyDefaults.createErrorComponent` alias and the `CreateLazyErrorComponent` type. Use `defineLazyDefaults.createRenderState({ state: 'Error', render })`, which accepts the same render callback or code-keyed handlers.
- 96b8647: Rebuild the layout option types as interfaces over shared bases.

  - New `ResourceLayoutScope` (`namespace`, `resources`, `options`) and `ResourceLayoutConfig` (adds `name`) interfaces, exported alongside `CreateViewMapOptions`.
  - `CreateViewMapOptions`, `CreateViewMapRenderStatesOptions`, `CreateViewMapInlineRenderStatesOptions`, and `CreateDefinedResourceLayoutOptions` are now interfaces extending `ResourceLayoutConfig`; `CreateResourceLayoutWithLayoutOptions` extends `ResourceLayoutScope`.
  - `CreateDefinedResourceLayoutOptions['props']` reuses `LayoutProps`.
  - `CreateViewMapInlineRenderStatesOptions` no longer passes its `Namespace` argument into the `Render` slot, so `namespace` is typed correctly.

- a418ac4: `defineResourceLayout.withLayout` now accepts `name`, the default naming convention that `defineResourceLayout` already supported. The option was honored at runtime but missing from the types; created layouts now infer their names from it.

### Patch Changes

- 7a0ea53: Render created layouts with less work. Include behavior is resolved once per created component instead of on every render, included props are resolved in a single pass, and state composables share one definitions object when the options are not a single object schema. In the new client-render benchmark (`pnpm --filter @jfdevelops/react-layout bench`) mounting and re-rendering a layout are each about 8% faster.
- 27941fc: Keep property documentation on its property in published declarations. The declaration bundler moved every single-line `/** … */` member comment onto the line of the member before it, so editors showed no docs (or the wrong docs) on hover. Member comments are now written in block form, which the bundler preserves.
- a418ac4: Share more duplicated shapes.

  - Layout and shell render contexts extend one internal base for `composables`, `inProps`, and `name`; `ShellRenderContext` is now an interface.
  - Devtools core exports `DevtoolsView`, `DevtoolsFilters`, and `DevtoolsTreeOptions`. `DevtoolsConfig` and `DevtoolsPreferences` are both built from them instead of repeating the fields.
  - The devtools overlay, outlines, and explorer viewport share one `ElementBounds` shape.

- Updated dependencies [65da0eb]
- Updated dependencies [a418ac4]
- Updated dependencies [a418ac4]
- Updated dependencies [27941fc]
- Updated dependencies [c60ad4f]
- Updated dependencies [c60ad4f]
- Updated dependencies [a418ac4]
  - @jfdevelops/react-layout-adapter-arktype@1.0.0
  - @jfdevelops/react-layout-composables@1.0.0
  - @jfdevelops/react-layout-devtools-core@1.0.0
  - @jfdevelops/react-layout-validator@1.0.0

## 2.7.0

### Minor Changes

- da5a3e4: Add typed hosted surface families and the defineResourceSurfaces bag API, with conditional hostedBy selection and runtime host validation.

## 2.6.0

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
  - @jfdevelops/react-layout-composables@0.6.0
  - @jfdevelops/react-layout-validator@0.5.0

## 2.5.1

### Patch Changes

- 0e7c7d3: Bump `@jfdevelops/create-error` to 0.2.1 and drop the local type-export patch now that the published package re-exports the needed types.
- Updated dependencies [0e7c7d3]
  - @jfdevelops/react-layout-composables@0.5.1
  - @jfdevelops/react-layout-validator@0.4.1

## 2.5.0

### Minor Changes

- 3efeff2: Add resources.single() to reusable resource selector arguments. Returning this descriptor requires and validates one configured resource path (including dot-delimited nested subresources) from the caller while preserving array inputs and automatic resource transformations.

## 2.4.0

### Minor Changes

- 66b8477: Add typed reusable selectors over resolved option values and the resource accessor. Accept selected option sources in a single call argument, merge included and selected results into one callback argument, deduplicate identical selections, and support explicit overlap precedence. Export shared props and reusable signature types with expanded helper hovers.

## 2.3.0

### Minor Changes

- 9638939: Expose optional React children in render props and generated component calls by default. Reserve `props.custom.children: 'required'` for controlling the built-in content slot, with validation. Forward actual children to defined-composable render callbacks and the shell's first render argument.
- 20882b5: Expose `createReusable` from `createDefinedResourceLayout` for ordinary typed logic functions. Select shared option definitions recursively, preserve unions and optional fields, add custom validators, and infer arbitrary synchronous or asynchronous return values.

### Patch Changes

- Updated dependencies [f9ebf87]
- Updated dependencies [dbd131a]
- Updated dependencies [9638939]
  - @jfdevelops/react-layout-validator@0.4.0
  - @jfdevelops/react-layout-composables@0.5.0

## 2.2.0

### Minor Changes

- 6af59d5: Add persisted development composable outlines, labelled by owning layout, with hover and selection linking to the inspector. Instrument intrinsic roots without adding layout wrappers; skip roots without a DOM element.

### Patch Changes

- e2f7c2b: Highlight the toolbar's current layout on hover or keyboard focus, and add a per-item highlight button to the inspector. Targeted page highlights work independently of composable outlines and follow mounted roots as the app changes. Mark existing layout roots only in development, without adding DOM wrappers.
- 5302263: Allow development hot reloads to replace lazy defaults and read the current defaults when existing lazy layouts render. Preserve production registration guards and resource-specific overrides.
- fc04a8a: Render lazy members synchronously once their shared module has loaded, avoiding a second loading fallback when a route swaps Loading for its page. Cache member mappings without remounting loaded children, and clear the module and member caches on retry.
- Updated dependencies [6af59d5]
- Updated dependencies [b6c6728]
- Updated dependencies [e2f7c2b]
  - @jfdevelops/react-layout-composables@0.4.0
  - @jfdevelops/react-layout-devtools-core@0.4.0

## 2.1.0

### Minor Changes

- 0eeda7e: Expose the current state in layout, lazy-default, and scoped render contexts. Preserve the calling state through shared composables and lazy references, infer inline state unions, and add forStates to bind independently declared shared shells to their calling-state union.
- 118301d: Add defineLazyDefaults.createRenderState with Loading/Error-specific props, validated include/custom props, and factory composables. Keep createErrorComponent as a deprecated composable-aware alias.

### Patch Changes

- 716b7e5: Allow render states to omit children inherited from shared layout props, including lazy route states and fallbacks.
- 44a222e: Only synthesize uppercase compound component statics on scoped wrappers, excluding React inspection keys and keeping runtime and type exclusions aligned.

## 2.0.0

### Major Changes

- 6dcbc54: Report lazy resource load status (`unresolved`, `loading`, `resolved`, `error`) to devtools, and show the failed load's error and `cause` chain in the node details.

  Unify lazy resources, render states, and scoped components around a cached loader with `preload()`, `status`, fallback overrides, retry, and inspection. Add `lazy` content to scoped component shells to avoid circular content imports. Preserve `createRenderState.lazy(load)` and also accept `{ load, fallback }`.

  **Breaking:** lazy error boundaries now handle only the closed `LazyResourceError` union. Ordinary page render errors propagate to an enclosing route boundary instead of a configured lazy `Error` component. Lazy proxy compound states must start with a capital letter; lowercase and React/Promise statics no longer synthesize state components.

  Lazy defaults receive the factory's resource path union in `resource`, plus typed errors discriminated by `code`. Add type-only `defineLazyDefaults.errors` and `createErrorComponent` (render callback or optional code handlers with fallback, including custom props). Import error messages include the original cause; configuration failures use distinct shape and missing-state errors that retain `LayoutConfigurationError` compatibility.

  Remove the deprecated include settings `visibility` and `passthrough`; use `required` and `suppliedVia`. Legacy settings now produce a configuration error. Remove the deprecated layout render-context `resource` property; read `resources.current` instead. Naming callbacks and resource/error props retain their non-deprecated `resource` fields. Migrate examples, tests, autocomplete, and devtools guidance to the supported API.

### Minor Changes

- cde571f: Expose `makeComposable` on components returned by `createComponent(...).asHOF()(resource)` when the layout defines composables. The helper supplies the bound resource, preserves typed composable parts, and uses the scope's default name when no name is supplied. Bound components and their helpers retain their cached identity. Without composables the helper remains undefined. `makeComposable` is reserved as a scoped component name.

### Patch Changes

- Updated dependencies [6dcbc54]
  - @jfdevelops/react-layout-devtools-core@0.3.0

## 1.6.1

### Patch Changes

- 27d8c03: Require a single configuration object containing pattern and optional strict in defineLayoutName and namingFn. Update all naming usages, editor-completion checks, and documentation to use the object form.

## 1.6.0

### Minor Changes

- 01965c6: Allow layout names to be omitted and derive an exact resource-based name when no naming default is configured. Preserve factory, definition, and component overrides across direct creation, scoped builders, and namespaces.

  Use distinct placeholder types for naming parts and resource tokens, so literal text and supplied part values cannot be mistaken for substitution markers.

  Add defineLayoutName.defineParts(...names).namingFn(pattern) and schema-based string/number parts. Restore IntelliSense for supplying default and custom parts, including callback returns, while retaining literal component names.

  Reflect omitted numeric parts as empty text in the pattern input type, requiring narrowing before number-only operations while preserving exact names for interpolated values.

  Validate supplied naming parts at runtime for objects and callbacks. Export InvalidPartError for undeclared keys and InvalidPartTypeError for incorrect value kinds, including structured error context.

  Add a strict option, enabled by default. Setting strict to false disables part-key and value checking in TypeScript and at runtime for naming conventions; unchecked results are typed as string.

  Accept naming configuration as a single { pattern, strict } object in defineLayoutName and namingFn, while retaining the strict callback-only shorthand.

## 1.5.1

### Patch Changes

- 6eb947e: Fix factory-level naming callbacks being inferred as undefined and causing composable types to fall back to an empty object. Preserve naming context, packaged breadcrumb props, reused render-state props, and generated component props through the complete factory-to-JSX flow.

## 1.5.0

### Minor Changes

- 56e781b: Add required and suppliedVia to props.include behavior objects. Keep visibility and passthrough as deprecated aliases until the next major version. Allow mixed spellings during migration, with the new names taking precedence when both are present.

### Patch Changes

- ea3f501: Restore breadcrumb segments inference and props.include suggestions when presets come from a separately installed composables version. Recognize preset metadata across distinct declaration symbols for the shared runtime key.

  Accept the public base-prop shape across validator versions without requiring the same protected class identity.

  Preserve shared include inference when a packaged breadcrumb is spread alongside locally created composables.

- Updated dependencies [ea3f501]
  - @jfdevelops/react-layout-composables@0.3.1
  - @jfdevelops/react-layout-validator@0.3.1

## 1.4.1

### Patch Changes

- 811cdef: Restore props.include IntelliSense for empty objects in defined resource layout factories and bound layouts. Preserve props contributed by spread composables in shared and state-map layout contracts.

## 1.4.0

### Minor Changes

- 5bc1c23: Add an opt-in Vite development plugin that supplies source locations and enables per-instance render-state previews. Show declaration and registration files with Open in editor actions in the inspector. Add typed defineLayoutPreview fixtures, Auto controls, forced-state indicators, recoverable preview errors, and cleanup when the last inspector disconnects. Production builds and server-side transforms are not instrumented.

### Patch Changes

- b55ca99: Preserve declaration source metadata through defineResourceLayout.withLayout.
- Updated dependencies [37d6484]
- Updated dependencies [120a747]
- Updated dependencies [5bc1c23]
  - @jfdevelops/react-layout-devtools-core@0.2.0
  - @jfdevelops/react-layout-composables@0.3.0

## 1.3.0

### Minor Changes

- 4767a1c: Add optional graph devtools with a framework-independent inspection core, an animated floating React inspector, and embeddable content for TanStack Devtools. Track mounted layouts and states, lazy declarations, resources, composables, and explicit state references. Add shared prop contracts and reusable resource-specific naming defaults with local overrides.

### Patch Changes

- Updated dependencies [4767a1c]
  - @jfdevelops/react-layout-devtools-core@0.1.0

## 1.2.0

### Minor Changes

- ec45889: Add createRenderState.fromState({ ref, ... }) to inherit a created state's props and expose it as composables.Ref. Inherit all props by default, select subsets with props.include, and add or override validators with props.custom. Support eager, deferred, and lazy refs, including chained derivation. Preserve optional and component-valued props when forwarding inherited values. The optional lazy: true flag defers Ref rendering without deferring the derived state.

### Patch Changes

- 201ba42: Expose the existing resource accessor in createRenderState render callback context with the builder's bound resource types.

## 1.1.0

### Minor Changes

- 015dc6f: Add `asComposable({ props: { include } })` to eager, deferred, and lazy render-state builders. Layout-level composables callbacks receive typed state references as their second argument, including forward references. Selected props inherit the containing state's values, while explicit JSX props override them. Bound layouts can merge local state-reference composables with their shared factory composables.
- 015dc6f: Add optional `namespace` defaults to resource-layout definitions and shared factories. `namespace: true` returns a plain object containing `Root` and the named states, avoiding native function members in namespace autocomplete. Defaults inherit through resource factories and can be overridden per definition or component creation; the default remains false.

### Patch Changes

- e014633: Load namespace resource exports through their marked Root component, preserving lazy root and state prop types. Preserve required and optional local preset prop keys on state references without introducing circular callback inference, and retain inferred layout preset types in state-local composables callbacks.
- 015dc6f: Use separate function and object render overloads, infer built-in and custom states from one render-map generic, and suggest state keys in empty render objects. Keep each state's props separate from the default component's props and validate custom state entries.

## 1.0.1

### Patch Changes

- c329583: Type the callback shorthand of `createRenderState` and `createRenderState.defer` with the bound props and shared `composables` context, and suggest built-in state names (`default`, `Loading`, `Error`, `NotFound`) when autocompleting `state`.

## 1.0.0

### Major Changes

- e0b418b: Replace the chained `createDefinedResourceLayout` builder with a single configuration object, flatten its bound layout definitions, normalize the public resources accessor, and add spreadable `createResourceConfig.forResource` fragments.

## 0.25.0

### Minor Changes

- b67e590: Add typed resource layout render states, resource/option-bound building blocks,
  deferred and lazy state loading, lazy resource component proxies with retryable
  loading and error defaults, and `createProp.fromComponent(...).pick/omit`.

### Patch Changes

- Updated dependencies [b67e590]
  - @jfdevelops/react-layout-validator@0.3.0
  - @jfdevelops/react-layout-composables@0.2.8

## 0.24.3

### Patch Changes

- ae636fa: Preserve inferred resource-link icon types when iterating direct links, grouped links, and resolved grouped links.

## 0.24.2

### Patch Changes

- c2e712f: Preserve the typed `findResource` helper after resolving grouped resource-link icons with a current resource.

## 0.24.1

### Patch Changes

- fcea8ea: Accept a resource key when resolving grouped resource-link icons while continuing to pass the full resources accessor to functional icons. Add a typed `defineIcon.input(...).render(...)` builder for reusable icon renderers with caller-provided input. `createResourceLinks.withGroups` requires at least one group.

## 0.24.0

### Minor Changes

- d110a86: Make grouped resource links callable so functional icons can be resolved from a current resource, while preserving array methods on the group collection. Add `createResourceLinks.defineIcon` for reusable, typed icon renderers. Resource maps now expose typed `isValidResource` and `get` helpers.

## 0.23.0

### Minor Changes

- a6c7011: Return a definition-scoped `ResourceProvider` and `useResource` hook from
  `defineResourceLayout`. Created resource layouts automatically provide their
  current resource to descendant React components. `useResource` throws a
  `MissingResourceProviderError` when called outside its provider.

  Add `findResource(resource)` to grouped resource links for finding the group
  that contains a resource. Its argument rejects unknown resources, and its
  return type reflects whether that resource is present in the grouped-links
  result.

  Allow resource links and link groups to define an optional `activeIcon`.

## 0.22.2

### Patch Changes

- 715f3f8: Use `@jfdevelops/create-error` with ArkType-backed Standard Schemas to provide named, typed errors throughout the React Layout packages.
- Updated dependencies [715f3f8]
  - @jfdevelops/react-layout-composables@0.2.7
  - @jfdevelops/react-layout-validator@0.2.7

## 0.22.1

### Patch Changes

- 63e1614: Add typed resource map helpers to `createResourceLinks` and `withGroups`, including runtime validation against declared resources.

## 0.22.0

### Minor Changes

- 397763c: `createResourceLinks.withGroups()` no longer generates a random group id
  (`crypto.randomUUID()` / `Math.random()`). The id is now derived
  deterministically from the group's `label` and its link resource keys (falling
  back to its position only as a last resort), so it stays stable across calls
  with the same input — and `withGroups()` is now safe to call from module scope.

  This matters because nav/config arrays are commonly defined as module-level
  constants, and some runtimes (e.g. Cloudflare Workers) disallow generating
  random values outside a request handler — calling `withGroups()` at module
  scope on those runtimes threw `Disallowed operation called within global
scope`.

  Also adds an optional `id` on each group for callers who concatenate groups
  from more than one `withGroups()` call (e.g. a module-owned nav section next
  to a feature-owned one) and want to guarantee no collisions regardless of
  shape.

## 0.21.0

### Minor Changes

- 83b8346: Add `defineResourceLayout.withLayout` for a once-mounted application shell.

  `withLayout` returns everything `defineResourceLayout` does plus a `Shell`
  component. Mount `Shell` once around your router `<Outlet />`: it renders the
  `shell` block and stays mounted across resource navigation, so a persistent
  sidebar, header, or breadcrumb container keeps its state and DOM while pages
  mount and unmount inside it.

  - `shell` mirrors the `layout` block (`props`, `composables`, `render`); its
    render context matches a per-resource `render`'s (`composables`, `resources`,
    `name`) plus `children` (the outlet), with `resource` / `resources.current`
    typed as possibly-`undefined`.
  - Pages created by `createResourceLayout` report their resource to an ancestor
    `Shell` automatically. Shell composables keep a stable identity across
    navigation (their chrome is never remounted); their display names still track
    the reported resource.
  - Resource reports are scoped to the owning definition, so a page or pane from a
    different `defineResourceLayout` rendered in the outlet cannot change
    `resources.current`.
  - `Shell` always accepts an optional `resource` prop that overrides the reported
    value — for tests, stories, or routes that render non-library content.
  - Under `withLayout`, the per-resource `layout.render` is optional: omit it and
    the generated page renders its own `children` into the shell's outlet.

## 0.20.0

### Minor Changes

- bfc559e: Refine the `resources` accessor on `defineResourceLayout` and its `render` context.

  - `resources.pick(...)` / `resources.omit(...)` now require at least one key and return a `ResourceSelection` thunk: call it (`resources.pick('posts')()`) for the matching definitions, or use its `isResource` guard to narrow a value against just that selection.
  - `pick` / `omit` now keep widened resource definitions (`string[]`, `ResourceDefinition[]`) instead of collapsing them to `never[]`.
  - Export `ResourceSelection` and `ResourceDefinitionValue` types.

## 0.19.0

### Minor Changes

- c109b97: Add resource access helpers to `defineResourceLayout`.

  - The `render` context now exposes a `resources` accessor. `resources.current` replaces the render context's now-deprecated `resource`, which will be removed next major.
  - `defineResourceLayout` now returns a `resources` accessor: `resources()` returns the raw resources, `resources.pick(...names)` returns only the picked resources, `resources.omit(...names)` returns the resources except the omitted ones, and `resources.isResource(value)` narrows an unknown value to a resource key.
  - Added `defineResourceLayout.defineResources(...values)` for declaring a strongly-typed `resources` array without an `as const` assertion.

## 0.18.1

### Patch Changes

- 92173b4: Fix `include` entries declared as `{ passthrough: 'component', visibility: 'optional' }` so they again accept create-time defaults on `createResourceLayout` / `forResources` factories, matching the shorthand `'optional'` behavior. The call site still overrides the create-time value. Required component passthrough is unchanged and remains absent from the factory options.

## 0.18.0

### Minor Changes

- aedeeff: Deepen `getComponent` for nested sub-resources. Sub-resources are keyed directly on their parent in `createResourceConfig` (the `subResources` wrapper is gone), nested `subResource` params use `{ value, subResource }`, and `getComponent` accepts both options and deep config path overloads. Add `ComponentTypes<T>` to infer the union of component selectors defined in a created resource config.
- aedeeff: Add the `forPaths` API on created resource configs: `createGetComponent(path)`, `forPaths(...)`, `isSubResourceKey`, and `subResources`. Paths support `$resource` / `$subResource` / `$component` variables with a builder for `addPathParams`, `addComponentKeyParams`, `addParams`, `render`, `setDisplayName`, and `asHOF`.
- 8263bf1: Add a typed `ReactLayoutError` hierarchy (`InvalidPathError`, `InvalidResourceError`, `InvalidSubResourceError`, `InvalidComponentError`, `MissingPathVariableError`, `InvalidConfigError`) so layout lookups fail with structured, actionable errors instead of bare `Error` strings.

## 0.17.5

### Patch Changes

- 0c7f4e2: Treat `include: 'optional'` as optional throughout resource layout factories and created component call sites. Include entries can now explicitly select config or component passthrough with independent required or optional visibility.

## 0.17.4

### Patch Changes

- 4090203: Preserve captured props and scoped components when reusable resource entries are passed to createComponent.
- 3d4d7ce: Preserve callable properties when Show expands function intersection types.

## 0.17.3

### Patch Changes

- bf71123: Add unified include, custom, and defined props to resource component entries, including direct creation from forResources.
- Updated dependencies [bf71123]
  - @jfdevelops/react-layout-validator@0.2.6
  - @jfdevelops/react-layout-composables@0.2.6

## 0.17.2

### Patch Changes

- 54f9024: Add regression coverage for named props on `createComponent` components bound
  with `asHOF`, and correct the factory-pattern guidance for included layout
  props. Reuse shared required and optional helpers across the layout and
  included prop resolvers.
- Updated dependencies [54f9024]
  - @jfdevelops/react-layout-validator@0.2.5
  - @jfdevelops/react-layout-composables@0.2.5

## 0.17.1

### Patch Changes

- acc2ae3: Use one structured `PropError` with precise prop paths, layout names, and resources for missing or invalid props.
- Updated dependencies [acc2ae3]
  - @jfdevelops/react-layout-composables@0.2.4
  - @jfdevelops/react-layout-validator@0.2.4

## 0.17.0

### Minor Changes

- 43a8435: Ship the `build-react-layouts` agent skill with architecture, factory, routing,
  and navigation best practices.

## 0.16.0

### Minor Changes

- b020b5b: Add `defineResourceLayout.forResources(...resources)` to bind resources before layout options (with optional extra `resources`), make `options` optional on `defineResourceLayout`, and add `createComponent.setProps` so shared include/custom props can be fixed once and merged into resource components / call sites.

### Patch Changes

- 7a2de5f: Allow scoped/createComponent render to return a component type; infer call-site props (including top-level createComponent) and compound statics from that return type.

## 0.15.1

### Patch Changes

- 29f757d: Fix scoped component reverse-mapping so declarations with `props` no longer
  infer `render` as `unknown`.

## 0.15.0

### Minor Changes

- e99cc0b: Add `components` to resource entries for registering components scoped to a
  single resource.

  Each entry under `resources` may declare `components`, keyed by component name.
  Every value is an object with an optional `props` and a `render`:

  ```tsx
  const Directory = createResourceLayout
    .forResources("users", "admins")
    .createComponent({
      props: { include: { title: true } },
      resources: {
        users: {
          title: "Users",
          components: {
            Toolbar: {
              render: ({ title }) => <nav>{title}</nav>,
            },
            Footer: {
              props: { label: createProp.string() },
              render: ({ label }) => <footer>{String(label)}</footer>,
            },
          },
          render: ({ resource }, components) => (
            <>
              <components.Toolbar />
              <span>{resource}</span>
            </>
          ),
        },
        admins: { title: "Admins", render: () => <AdminsTable /> },
      },
      render: ({ resource }, context) => (
        <context.Root>
          {resource === "users" ? <context.Users /> : <context.Admins />}
          <context.Users.Footer label="end" />
        </context.Root>
      ),
    });
  ```

  A scoped component is available in three places:

  - as the second argument to its own resource's `render` (keyed by name, with
    call-site prop types)
  - on the main render context under its resource — `context.Users.Toolbar`
  - as a static on the component returned by `asHOF()` —
    `Directory.asHOF()('users').Toolbar`

  Its `render` receives the scoped component's props with `resource` narrowed to
  that resource, plus the other components registered for it (excluding itself).
  Components are created once per resource and cached, so their identity is
  stable across renders.

  Names are tracked per resource: `context.Admins.Toolbar` is a type error when
  `admins` registered no components. Declared `props` are validated at render and
  typed at the call site, so `context.Users.Footer` requires `label`, while a
  component with no declared props is callable with no arguments. They are also
  typed on the props argument inside that component's own `render`.

  A scoped component cannot use a name that collides with the component object's
  own statics (`props`, `resource`, `displayName`) or with `Function.prototype`
  members (`name`, `length`, `call`, …); doing so throws at create time.

## 0.14.0

### Minor Changes

- fecbac3: Add `asHOF()` to scoped components for binding one resource up front.

  `createComponent` returns a component whose `resource` is chosen at every call
  site. `asHOF()` returns a factory that binds a resource once, so the resulting
  component accepts every remaining prop and nothing else:

  ```tsx
  const Directory = createResourceLayout
    .forResources("users", "admins")
    .createComponent({
      props: { include: { title: true } },
      resources: {
        users: { title: "Users", render: () => <UsersTable /> },
        admins: { title: "Admins", render: () => <AdminsTable /> },
      },
      render: ({ resource }, context) => (
        <context.Root>
          {resource === "users" ? <context.Users /> : <context.Admins />}
        </context.Root>
      ),
    });

  const createDirectory = Directory.asHOF();
  const UsersDirectory = createDirectory("users");

  <UsersDirectory title="Users" />;
  ```

  `resource` is removed from the bound component's props, and the bound resource is
  available as a type-only `resource` property. Every other prop keeps its
  optionality, so required included props stay required.

  Each resource is bound once and cached: `createDirectory('users')` returns the
  same component type on every call, including across separate `asHOF()` calls, so
  rebinding during a render never remounts the subtree. Binding a resource outside
  the scope throws.

  The unbound component is unchanged and can still be used directly.

## 0.13.0

### Minor Changes

- 4aafb58: Add `context.Root` to scoped components, move per-resource content under a
  `resources` key, and infer every call site.

  ## Render the resource layout from inside the component

  Each entry in `resources` carries that resource's create-time layout options
  next to its `render`. The render context exposes `Root`, the layout for the
  component's current `resource`, built from those options. The page shell and its
  props live in one place instead of being repeated per route:

  ```tsx
  const CalendarPage = createResourceLayout
    .forResources("appointments", "availability")
    .createComponent({
      props: { include: { actions: true } },
      resources: {
        appointments: {
          segments: { title: "Appointments" },
          render: () => <AppointmentsTable />,
        },
        availability: {
          segments: { title: "Availability" },
          render: () => <AvailabilityTable />,
        },
      },
      render: ({ resource }, context) => (
        <context.Root actions={<ViewToggle />}>
          {resource === "appointments" ? (
            <context.Appointments />
          ) : (
            <context.Availability />
          )}
        </context.Root>
      ),
    });
  ```

  `context.Root` accepts the layout's custom props. The layout is created once per
  resource and cached, so its identity is stable across rerenders and state inside
  it survives.

  An entry must supply the layout's required create-time props, exactly as
  `createResourceLayout` does — they are how `Root` builds the layout, so omitting
  one is a compile error rather than a validation failure when `Root` renders.

  Each entry also accepts an optional `name` that overrides the layout name used by
  `Root`. It falls back to the scope's configured default name, then to the
  capitalized resource.

  Rendering `context.Root` requires an entry for the component's current
  `resource`; there are no layout options to build from otherwise, so it throws a
  message naming the missing entry.

  ## The render context only contains defined resources

  Previously the context was typed from every resource passed to `forResources`,
  so a resource with no entry was still typed as a component and rendered `null`.
  It is now typed from the keys written in `resources`:

  ```tsx
  const Directory = createResourceLayout
    .forResources("users", "admins")
    .createComponent({
      resources: {
        users: { render: () => <UsersTable /> },
      },
      render: (_props, context) => (
        <context.Root>
          <context.Users />
          {/* context.Admins is a type error — admins has no entry */}
        </context.Root>
      ),
    });
  ```

  The component's `resource` prop still accepts every resource in the scope.

  ## Call sites are fully inferred

  The scoped component's generic is now the `resource` prop itself, so explicit
  type arguments are never needed:

  ```tsx
  // Before
  <Directory<typeof UsersPage> resource='users' title='Users' />

  // After
  <Directory resource='users' title='Users' />
  ```

  ### Breaking changes

  - Per-resource entries move from the top level of the `createComponent` options
    to a `resources` key.
  - `context` no longer exposes resources without an entry in `resources`. Add an
    entry for any resource whose context component you reference.
  - Passing a concrete layout component as an explicit type argument
    (`<Directory<typeof UsersPage> …>`) is no longer supported. Remove the type
    argument; `resource` is inferred.
  - A resource whose capitalized name is `Root` now throws, because that key is
    reserved by the render context.
  - An entry listed under `resources` for a resource outside the scope now throws
    at create time.
  - The capitalized-name collision check now only considers resources with an
    entry, so scopes containing colliding resources are fine as long as at most
    one of them defines a render.

## 0.12.1

### Patch Changes

- 3cf9755: Keep scoped resource render components stable across parent rerenders so their
  stateful descendants are preserved. Reject resource selections whose
  capitalized render-context keys collide instead of silently using the wrong
  resource render.

## 0.12.0

### Minor Changes

- 7cc669b: Add resource-specific renders and an automatic resource prop to scoped
  components.

  ## Define custom renders by resource

  Each resource selected by `forResources` can define its own render entry on the
  `createComponent` options. The main render callback receives those renders as
  capitalized components in its second argument:

  ```tsx
  const createResourcePage = createResourceLayout.forResources(
    "users",
    "documents"
  );

  const ResourcePage = createResourcePage.createComponent({
    props: {
      include: {
        title: true,
        actions: "optional",
      },
    },
    users: {
      render: ({ resource }) => <span>{`Custom ${resource} content`}</span>,
    },
    documents: {
      render: ({ resource }) => <span>{`Custom ${resource} content`}</span>,
    },
    render: ({ actions, children, resource, title }, context) => {
      const CustomRender =
        resource === "users" ? context.Users : context.Documents;

      return (
        <section>
          <h1>{title}</h1>
          {actions}
          {children}
          <CustomRender />
        </section>
      );
    },
  });
  ```

  `context.Users` and `context.Documents` are zero-prop components. Each custom
  render receives the shared component props with `resource` narrowed to that
  render's resource literal.

  ## Use the automatic resource prop

  Like `children`, `resource` is always available in the main render without a
  manual prop definition. At the call site, the concrete resource component
  generic narrows the required resource value:

  ```tsx
  const UsersPage = createResourcePage({
    resource: "users",
    name: "UsersPage",
    title: "Users",
  });

  <ResourcePage<typeof UsersPage> resource="users" title="Users">
    User content
  </ResourcePage>;
  ```

  Passing `resource='documents'` with `typeof UsersPage` is rejected by
  TypeScript, as are custom render keys outside the selected resource scope.

## 0.11.0

### Minor Changes

- 6662837: Add scoped resource components with resource-component generics and optional
  included props.

  ## Create one component for multiple resource layouts

  `forResources` factories now expose `createComponent`. Props selected with
  `include` become props on the shared component, including custom props already
  defined for the resource layout:

  ```tsx
  const createDirectoryLayout = createResourceLayout.forResources(
    "users",
    "admins"
  );

  const Directory = createDirectoryLayout.createComponent({
    props: {
      include: {
        title: true,
        actions: "optional",
      },
    },
    render: ({ actions, children, title }) => (
      <section>
        <h1>{title}</h1>
        {actions}
        {children}
      </section>
    ),
  });
  ```

  Use `true` for a required included prop or `'optional'` to include it as an
  optional prop. `children` is always optional in both the render callback and at
  the component call site, so it never needs to be declared manually.

  ## Bind calls to a concrete resource component

  Resource layout components now retain their resource as type-only metadata.
  Pass the concrete component type to the shared component to verify that it
  belongs to the selected resource scope:

  ```tsx
  const UsersPage = createDirectoryLayout({
    resource: "users",
    name: "UsersPage",
    title: "Users",
  });

  <Directory<typeof UsersPage> title="Users">User content</Directory>;
  ```

  For example, a component created for `posts` is rejected when `Directory` was
  scoped to only `users` and `admins`.

  The scoped factory also exposes a type-only `resources` property for extracting
  the selected resource union. Its runtime value is `undefined`:

  ```tsx
  type DirectoryResource = typeof createDirectoryLayout.resources;
  // 'users' | 'admins'
  ```

## 0.10.0

### Minor Changes

- 1757999: Add type-safe resource layout factories for one or more resources.

  ## Create layouts for multiple resources

  Use `createResourceLayout.forResources` to create a layout factory scoped to a subset of the configured resources:

  ```tsx
  const createAccountLayout = createResourceLayout.forResources(
    "users",
    "admins"
  );

  const UsersPage = createAccountLayout({
    resource: "users",
    name: "UsersPage",
  });
  ```

  Configure a shared default-name callback when selecting resources:

  ```tsx
  const createAccountLayout = createResourceLayout.forResources({
    resources: ["users", "admins"],
    name: (resource) => `${resource}Page`,
  });

  const UsersPage = createAccountLayout({ resource: "users" });
  // UsersPage.displayName is typed as 'UsersPage' | 'AdminsPage'
  ```

  The `name` option can also map selected resources to individual strings or callbacks:

  ```tsx
  const createAccountLayout = createResourceLayout.forResources({
    resources: ["users", "admins"],
    name: {
      users: (resource) => `${resource.toLowerCase()}Directory`,
      admins: "AdminsDirectory",
    },
  });
  ```

  Resource-keyed configuration is supported as well:

  ```tsx
  const createAccountLayout = createResourceLayout.forResources({
    users: {
      name: (resource) => `${resource}Page`,
    },
    admins: {
      name: "AdminsPage",
    },
  });
  ```

  The returned factory has the same callable API as `createResourceLayout`, plus its scoped `forResource` and conditional `makeComposable` members. Resources outside the selection are rejected by TypeScript, and the nested name map only accepts selected resource keys.

  ## Expanded single-resource factories

  `createResourceLayout.forResource` now supports matching resource, callback, name-map, and resource-keyed forms:

  ```tsx
  const createUsersPage = createResourceLayout.forResource("users");

  const createUsersDirectory = createResourceLayout.forResource({
    resource: "users",
    name: (resource) => `${resource}Directory`,
  });

  const createMappedUsersDirectory = createResourceLayout.forResource({
    resource: "users",
    name: {
      users: (resource) => `${resource.toLowerCase()}Directory`,
    },
  });

  const createKeyedUsersDirectory = createResourceLayout.forResource({
    users: {
      name: (resource) => `${resource}Directory`,
    },
  });
  ```

  Name callbacks receive the capitalized resource literal, while `toLowerCase()` retains the lowercase resource literal. Callback return values are also preserved as literal display-name types without requiring `as const`.

  ## Optional builder options

  Resource builders can now be called without an empty object when no required props remain:

  ```tsx
  const createUsersDirectory = createResourceLayout.forResource({
    resource: "users",
    name: (resource) => `${resource}Directory`,
  });

  const UsersDirectory = createUsersDirectory();
  ```

  When a layout still has required props, its builder continues to require an options argument.

## 0.9.0

### Minor Changes

- d8b66a7: Allow `createResourceLinks` and `createResourceLinks.withGroups` to use arbitrary property names while preserving each key's literal type in `href` and `hash` callbacks.

## 0.8.2

### Patch Changes

- d886b27: Rename `createResourceLinks.withGroup` to `withGroups`, add a generated `id` to each returned group, and improve grouped link autocomplete when mapping over results.

## 0.8.1

### Patch Changes

- 7e136fc: Make `createResourceLinks.withGroup` group `label` optional and default to `null`. Preserve `resource` and `icon` on hashed grouped link types.

## 0.8.0

### Minor Changes

- a7cbc20: Add `createResourceLinks.withGroup` for building grouped navigation links with full IDE autocomplete support.

## 0.7.0

### Minor Changes

- fe26a4f: Update `createResourceLinks` to include `resource` on each returned link and support an optional `icon` in link config.

## 0.6.0

### Minor Changes

- 4a7450b: Update `createResourceLinks` to return structured href metadata with separate `given`, `full`, and optional `hash` values. Resource link config now supports independent `href` and `hash` options, including resource-aware functions, and the implementation has been extracted into its own module.

## 0.5.2

### Patch Changes

- Disable tsdown auto-generated exports so `package.json` types conditions are preserved when publishing.
- Updated dependencies
  - @jfdevelops/react-layout-composables@0.2.3
  - @jfdevelops/react-layout-validator@0.2.3

## 0.5.1

### Patch Changes

- Restore `types` export condition and `.d.mts` types entry for correct TypeScript resolution under `moduleResolution: "bundler"`.
- Updated dependencies
  - @jfdevelops/react-layout-composables@0.2.2
  - @jfdevelops/react-layout-validator@0.2.2

## 0.5.0

### Minor Changes

- fd041b3: Add `createResourceLinks` to `defineResourceLayout` for building navigation links from resource config. Links are normalized with a `/#` prefix, and anchor links support custom `href` values as strings or resource-aware functions.
- 6b8c043: Add top-level `createResourceLayout.makeComposable` for creating a `ComposableResourceLayout` directly with `CreateResourceLayoutMakeComposableOptions` (required `name` and `resource`, optional layout props). Matches `createResourceLayout(...).makeComposable()` and is only available when the layout defines composables.

## 0.4.1

### Patch Changes

- 6b29ea9: Add `types` condition to package exports for correct TypeScript resolution under `moduleResolution: "bundler"`. Also corrects the top-level `types` field to point to `.d.mts` instead of `.d.cts`.
- Updated dependencies [6b29ea9]
  - @jfdevelops/react-layout-composables@0.2.1
  - @jfdevelops/react-layout-validator@0.2.1

## 0.4.0

### Minor Changes

- 6dfc052: Split validators, composables, and breadcrumb preset into dedicated packages.
- 3d7f627: add ability to define reusable composables

### Patch Changes

- Updated dependencies [6dfc052]
  - @jfdevelops/react-layout-validator@0.2.0
  - @jfdevelops/react-layout-composables@0.2.0

## 0.3.0

### Minor Changes

- 1db7504: Adds `forResource` factory function to aid in the creation of layout for a single resource
- f4ed819: - adds `setDefaults` to layout factories created with `forResource`
  - default layout option values are set in a single call
  - non-JSX props accept plain values, with optional `Updater` overrides when creating a layout
  - `JSX.Element` props accept render functions that receive their defined element props
  - fixes included `JSX.Element` props to surface as render functions in `LayoutRenderProps`

### Patch Changes

- 73a782d: - adds the `forResource` helper to `getComponent` for creating reusable resource scoped `getComponent` helpers
  - the config is now returned from `createResourceConfig`
- fbdaaa0: adds createResourceConfig function for dynamic resource retrieval

## 0.2.0

### Minor Changes

- 9550541: Add `capitalize` utility for naming composable components

## 0.1.1

### Patch Changes

- 66f66eb: Switch library builds to `tsdown` and add Changesets-based release management for the package.

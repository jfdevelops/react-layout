# @jfdevelops/react-layout-adapter-arktype

## 1.2.0

### Minor Changes

- 2eb58d0: Support ArkType 3. The `arktype` peer range is now `^2.2.8 || ^3.0.0`.

## 1.1.0

### Minor Changes

- 4ad676e: Add createResourceSchema to each schema adapter, using a shared createResourceSchemaAdapter factory and supporting literal union and array schemas, independent nested-resource handling, and typed arguments for resource methods.

### Patch Changes

- Updated dependencies [4ad676e]
  - @jfdevelops/react-layout-adapters@1.1.0

## 1.0.0

### Major Changes

- 65da0eb: Release every React Layout package as part of the coordinated major release for the Standard Schema prop system and updated public types.

### Patch Changes

- Updated dependencies [65da0eb]
- Updated dependencies [c60ad4f]
  - @jfdevelops/react-layout-adapters@1.0.0

## 0.1.1

### Patch Changes

- 0b40790: Expose opaque Standard Schema interfaces for React nodes and elements instead of ArkType internal types to avoid excessive type instantiation in consumer mapped generics. Runtime schemas remain native ArkType schemas and node fields remain required by default.
- 60a43df: Require React node fields by default across adapters. Reject top-level undefined and infer required node fields; callers can explicitly opt into optional schemas. Nested undefined children and null nodes remain valid.
- Updated dependencies [60a43df]
  - @jfdevelops/react-layout-adapters@0.1.1

## 0.1.0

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
  - @jfdevelops/react-layout-adapters@0.1.0

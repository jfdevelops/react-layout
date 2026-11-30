---
title: LayoutConfigurationError
description: A layout, resource or helper was declared in a way the library cannot use.
order: 10
---

`LayoutConfigurationError` is thrown when a declaration breaks a contract that the library checks when you define, create or render layouts. Its message says which contract.

## Identify the error

- Code: `layoutConfiguration`. Scope: `configuration`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- The context is `{ message, scope }`, and the error message is the context message.
- `LazyResourceModuleShapeError` and `LazyResourceStateNotFoundError` extend it, so `instanceof LayoutConfigurationError` is also true for them.

## When it is thrown

- A definition has an empty `resources` list: `No resources provided`.
- A render state uses a reserved name, such as `name`, `props` or `resource`, or `Root` when `namespace` is on: `Render state name "…" is reserved`.
- `createResourceLayout.forResource` is called without a resource: `"resource" is required when calling "forResource"`.
- A string other than `children: 'required'` is used for a prop in `props.custom`: `Only custom.children accepts the required shorthand.`
- `createResourceLayout.makeComposable` is called on a definition that has no composables.
- A scoped component has an entry outside its resources, two entries whose capitalized names collide, a reserved name, or both `render` and `lazy`. Rendering `context.Root` or an entry outside the component also throws.
- A naming convention has non-object part values or an invalid configuration.
- A hosted surface is created without a valid `hostedBy`, or names a host surface that is not registered.
- `createReusable` receives an unknown option key, an unsupported `overlap` policy, a reserved option, or an ambiguous collision with no `overlap` policy.
- `createResourceLinks` receives an entry that is not an object, a missing or non-string `label`, or an `href` or `hash` that is neither a string nor a function. `createResourceMap` receives an unknown resource.
- `defineLazyDefaults` is called for the first time after a lazy page exists, in every build, or is called again in a production build.

## Fix it

1. Read the message. It names the resource, state or option that broke the contract.
2. Correct the declaration. For a render-time failure, render the component inside the parent it belongs to.

## Next steps

- [Create resource pages](../guides/resource-layouts.md)
- [Troubleshooting](../guides/troubleshooting.md)

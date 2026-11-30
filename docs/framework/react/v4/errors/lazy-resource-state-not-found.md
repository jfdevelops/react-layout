---
title: LazyResourceStateNotFoundError
description: A state requested through a lazy page does not exist in its module.
order: 210
---

`LazyResourceStateNotFoundError` is thrown when you render a state through a lazy page, and the loaded page has no state with that name.

## Identify the error

- Code: `lazyResourceStateNotFound`. It extends `LayoutConfigurationError`.
- Properties: `resource` and `state`.
- Message: `Lazy resource "settings" does not define state "Detail"`. For a lazy state, `resource` is the resource and state joined with a colon, such as `Lazy resource "users:Audit" does not define state "Audit"`.

## When it is thrown

- You render `<LazyPage.Detail />`, the module loads, and the page it exports has no `Detail` state.
- A module loaded by `createRenderState.lazy` exports a state created under a different name than the key you gave it. For `Audit: createRenderState.lazy(...)`, the exported state's `state` name, when it has one, must be `'Audit'`.

## Fix it

1. Add the state to the page the module exports, or render a state that exists.
2. Check the capitalization. State access on a lazy page uses the declared name.
3. For a lazy state, make the `state` name in `createRenderState` match the key it is assigned to in the render map, or leave `state` out.

## Next steps

- [Load pages and states lazily](../guides/lazy-loading.md#handle-lazy-errors)
- [Troubleshooting](../guides/troubleshooting.md)

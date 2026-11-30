---
title: LazyResourceModuleShapeError
description: A lazy module does not export exactly one matching page, state or component.
order: 200
---

`LazyResourceModuleShapeError` is thrown when the module a lazy entry loads has no matching export, or more than one.

## Identify the error

- Code: `lazyResourceModuleShape`. It extends `LayoutConfigurationError`.
- Properties: `resource` and `received`, the number of matching exports it found.
- Message: `Lazy module "settings" must export exactly one matching component or state; received 2`.

## When it is thrown

- A lazy page's module exports no library-created page, or several.
- A lazy state's module exports no state created by `createRenderState`, or several.
- A lazy scoped content module exports no render function, component or created state, or several.

## Fix it

1. Export exactly one matching value from the module, and move the others into other modules.

## Next steps

- [Load pages and states lazily](../guides/lazy-loading.md)
- [LazyResourceStateNotFoundError](./lazy-resource-state-not-found.md)
- [Troubleshooting](../guides/troubleshooting.md)

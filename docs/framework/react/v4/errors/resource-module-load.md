---
title: ResourceModuleLoadError
description: The module of a lazy page or state could not be imported.
order: 180
---

`ResourceModuleLoadError` describes a failed dynamic import for a lazy page, state or scoped content.

## Identify the error

- Code: `resourceModuleLoad`. It extends `Error` and is not a `ReactLayoutError`.
- Properties: `resource` and `cause`, the error the import threw.
- Message: `Unable to load resource module "settings"`, followed by the cause's name and message when it has them.

## When it is thrown

- The function you passed to `lazy` rejects, for example because of a network failure or a missing chunk.

## Fix it

1. Read `cause` for the underlying failure.
2. Offer the `retry` that the `Error` state receives. A retry clears the cached module so the next attempt imports again.

## Next steps

- [Load pages and states lazily](../guides/lazy-loading.md#handle-lazy-errors)
- [LazyResourceModuleShapeError](./lazy-resource-module-shape.md)
- [Troubleshooting](../guides/troubleshooting.md)

---
title: InvalidSubResourceError
description: A value is not a sub-resource configured for its resource.
order: 60
---

`InvalidSubResourceError` is thrown when a lookup names a sub-resource that the resource does not have.

## Identify the error

- Code: `invalidSubResource`. Scope: `subResource`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `subResource` (the rejected value), and optionally `resource`, `reason` and `validSubResources`.
- Message: `[subResource]: Sub-resource "members" for resource "teams" is not available. Available sub-resources are settings or permissions.`

## When it is thrown

- `getComponent` receives a `subResource` that is not configured under the resource.
- A path getter or a `forPaths` component receives a `subResource` that is not a configured slug, or that is not a slug or a nested `{ value, subResource }` object.

## Fix it

1. Use one of the available sub-resources, or add it to the config.
2. Narrow route parameters with `isSubResourceKey` before the lookup.

## Next steps

- [Connect resources to routes](../guides/route-components.md#narrow-a-route-parameter)
- [InvalidResourceError](./invalid-resource.md)
- [Troubleshooting](../guides/troubleshooting.md)

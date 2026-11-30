---
title: InvalidConfigError
description: A resource config or a resource definition has an invalid shape.
order: 20
---

`InvalidConfigError` is thrown when a resource config or a resource declaration is not valid for the library.

## Identify the error

- Code: `invalidConfig`. Scope: `config`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `reason` (string), and `config` (the config that was rejected, when there is one).
- Message: `[config]: The layout configuration is invalid: <reason>`.

## When it is thrown

- `createResourceConfig` receives a config with no resources: `A resource config must configure at least one resource`.
- A definition declares a sub-resource whose name is reserved, such as `new` or `detail`: `Sub-resource "new" under "users" collides with a reserved config key`. The reserved names are `component`, `errorComponent`, `pendingComponent`, `notFoundComponent`, `detail` and `new`.

## Fix it

1. Add at least one resource to the config.
2. Rename a sub-resource that uses a reserved name.

## Next steps

- [Connect resources to routes](../guides/route-components.md)
- [Resources, layouts and pages](../concepts/layouts.md#resources)
- [Troubleshooting](../guides/troubleshooting.md)

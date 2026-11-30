---
title: InvalidResourceError
description: A value is not one of the resources the layout declares.
order: 50
---

`InvalidResourceError` is thrown when a value that should be a resource is not one of the resources you declared.

## Identify the error

- Code: `invalidResource`. Scope: `resource`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `resource` (the rejected value), and optionally `reason` and `validResources`.
- Message: `[resource]: Resource "accounts" is not available. Available resources are users or teams.`

## When it is thrown

- `resources.parse(value)` receives a value that is not a top-level resource key. A sub-resource path such as `users.admins` is rejected too.
- `getComponent` or a path getter is given a resource that the config does not have.
- A component built with `forPaths` receives a `resource` prop outside its resources.

## Fix it

1. Check the spelling, or add the resource to the definition.
2. For a value from a URL, use `resources.isResource(value)` first, or catch the error from `resources.parse`.

## Next steps

- [Create resource pages](../guides/resource-layouts.md#validate-a-resource-from-a-url)
- [Connect resources to routes](../guides/route-components.md)
- [Troubleshooting](../guides/troubleshooting.md)

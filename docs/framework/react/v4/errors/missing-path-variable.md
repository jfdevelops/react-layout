---
title: MissingPathVariableError
description: A path variable such as $resource was not supplied.
order: 90
---

`MissingPathVariableError` is thrown when a path contains a variable, such as `$resource` or `$component`, and you did not supply it.

## Identify the error

- Code: `missingPathVariable`. Scope: `pathVariable`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `path`, `variable` and optionally `providedVariables`.
- Message: `[pathVariable]: Path "$resource.$component" requires $component. Provided variables were $resource.`

## When it is thrown

- A getter from `createGetComponent` is called without a value for one of its variables.
- A component built with `forPaths` is rendered without a prop for one of its variables.

## Fix it

1. Pass every variable the path contains, or choose a path with fewer variables.
2. Bind a variable ahead of time with `asHOF` on a `forPaths` component.

## Next steps

- [Connect resources to routes](../guides/route-components.md#create-a-getter-for-a-path-pattern)
- [Troubleshooting](../guides/troubleshooting.md)

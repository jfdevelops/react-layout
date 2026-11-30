---
title: InvalidPathError
description: A path does not exist in the resource config.
order: 70
---

`InvalidPathError` is thrown when a lookup, a selection or a path argument names a path the config does not support.

## Identify the error

- Code: `invalidPath`. Scope: `path`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `path`, and optionally `reason` and `validPaths`.
- Message: `[path]: Path "users.missing.component" is not available.` followed by the reason and the available paths when there are any.

## When it is thrown

- `getComponent` or `createGetComponent` receives a path where a segment is not configured, or follows a value that is not a config branch.
- `forPaths` is called with no path, or with a path that is not in the config.
- A renderer selection, a `forPath` scope or `path.capitalize(path)` names a path that is not available.
- A component built with `forPaths` is asked for a path it was not built for.

## Fix it

1. Compare the path with the paths in the message and with your config.
2. Use a path with the right depth. A type error usually shows the valid next segment.

## Next steps

- [Connect resources to routes](../guides/route-components.md)
- [Share one renderer across routes](../guides/renderers.md)
- [Troubleshooting](../guides/troubleshooting.md)

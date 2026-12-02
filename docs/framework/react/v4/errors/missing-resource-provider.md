---
title: MissingResourceProviderError
description: useResource was called outside a page or ResourceProvider.
order: 100
---

`MissingResourceProviderError` is thrown when `useResource` runs in a component that has no resource above it.

## Identify the error

- Code: `missingResourceProvider`. Scope: `resourceContext`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- It has no context fields.
- Message: `[resourceContext]: useResource must be called within its ResourceProvider.`

## When it is thrown

- A component that calls `useResource` renders outside every page created by that definition and outside its `ResourceProvider`.

## Fix it

1. Render the component inside a page from the same definition.
2. Wrap it in the definition's `ResourceProvider` and give it a `resource`.

## Next steps

- [Create resource pages](../guides/resource-layouts.md#read-the-current-resource)
- [Troubleshooting](../guides/troubleshooting.md)

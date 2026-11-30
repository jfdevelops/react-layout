---
title: InvalidComposablePropsError
description: A defined composable declares its props incorrectly.
order: 160
---

`InvalidComposablePropsError` is thrown by `defineComposableComponent` when its `props` object is not valid.

## Identify the error

- Code: `invalidComposableProps`. It comes from the composables package and is not a `ReactLayoutError`.
- The context is the message string, and the error message is that string.

## When it is thrown

- A prop other than `children` is a string. Only `children: 'required'` accepts a string.

## Fix it

1. Replace the string with a schema or a validator function.
2. Use `children: 'required'` only for `children`.

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md#define-your-own-composable)
- [Troubleshooting](../guides/troubleshooting.md)

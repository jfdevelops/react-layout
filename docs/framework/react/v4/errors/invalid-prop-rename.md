---
title: InvalidPropRenameError
description: A prop of a defined composable cannot take the new name you gave it.
order: 170
---

`InvalidPropRenameError` is thrown when a `rename` entry on a defined composable is not valid.

## Identify the error

- Code: `invalidPropRename`. It comes from the composables package and is not a `ReactLayoutError`.
- Context: `composable`, `prop`, `name` and `reason`. `reason` is `reserved`, `duplicate` or `unknown`.
- Message: `Composable "Header" cannot rename prop "title" to "heading": the name is already used by another prop.`

## When it is thrown

- `reserved`: the new name is `children`, which a composable reserves for its content.
- `duplicate`: another prop already uses the new name.
- `unknown`: the prop you rename is not defined on the composable.

## Fix it

1. Choose a name that is not reserved and not used by another prop.
2. Rename a prop that exists. Check the spelling against the composable's props.

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md#rename-and-extend)
- [Troubleshooting](../guides/troubleshooting.md)

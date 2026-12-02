---
title: InvalidPartError
description: A naming convention received a part it did not declare.
order: 30
---

`InvalidPartError` is thrown when you pass a part to a naming convention that the convention does not declare.

## Identify the error

- Code: `invalidPart`. Scope: `namingPart`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `part` (the name you passed) and `validParts` (the declared names).
- Message: `[namingPart]: Naming part "x" is not defined. Available parts are "a", "b".`

## When it is thrown

- You call a convention made with `defineLayoutName` or `defineParts` with a key that is not one of its parts, while `strict` is on.

## Fix it

1. Use a declared part name, or declare the part with `defineLayoutName.defineParts(...)`.
2. Set `strict: false` on the convention to turn the checks off. Names are then typed as `string`.

## Next steps

- [Name generated components](../guides/naming.md#declare-your-own-parts)
- [InvalidPartTypeError](./invalid-part-type.md)
- [Troubleshooting](../guides/troubleshooting.md)

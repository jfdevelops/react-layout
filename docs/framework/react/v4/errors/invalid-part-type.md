---
title: InvalidPartTypeError
description: A naming part has a value of the wrong kind.
order: 40
---

`InvalidPartTypeError` is thrown when a part you pass to a naming convention is not the kind the convention declared, a string or a number.

## Identify the error

- Code: `invalidPartType`. Scope: `namingPart`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `part`, `expectedType` (`string` or `number`) and `receivedType`.
- Message: `[namingPart]: Naming part "version" must be a number; received string.`

## When it is thrown

- A convention declared a part as `'number'` and you pass a string, or the reverse, while `strict` is on.

## Fix it

1. Pass a value of the declared kind.
2. Change the part declaration, or set `strict: false` to turn the checks off.

## Next steps

- [Name generated components](../guides/naming.md#declare-your-own-parts)
- [InvalidPartError](./invalid-part.md)
- [Troubleshooting](../guides/troubleshooting.md)

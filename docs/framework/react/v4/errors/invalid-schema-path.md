---
title: InvalidSchemaPathError
description: A schema path does not lead to a schema.
order: 130
---

`InvalidSchemaPathError` is thrown when `getSchema` or `getSchemaAtPath` is given a path that cannot be followed.

## Identify the error

- Code: `invalidSchemaPath`. It comes from the validator package and is not a `ReactLayoutError`.
- Context: `path`, `segment` and `reason`. `reason` is `unknown` when the segment does not exist, or `opaque` when the schema is not a built-in validator and cannot be followed.
- Message: `Schema path "items.x" is invalid: segment "x" does not exist.`

## When it is thrown

- A path names a key that the built-in object does not have.
- A path enters a schema from a schema library, or a custom validator function. Only the built-in validators expose the schemas they are made of.

## Fix it

1. Use the path segments the editor suggests. An object key is a segment, `[string]` is any key of a record, and `[number]` is any item of an array.
2. To use a leaf from an external schema, fetch the schema at the last followable path and validate it as a whole.

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md#take-a-type-from-a-definition)
- [TypeScript](../concepts/typescript.md#take-a-type-out)
- [Troubleshooting](../guides/troubleshooting.md)

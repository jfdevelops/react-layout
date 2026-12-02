---
title: TypeError
description: A schema or an argument breaks a contract that is checked with a native TypeError.
order: 140
---

Some contracts are checked with a native `TypeError` instead of a library error class.

## Identify the error

- This is a native JavaScript error. It is not a `ReactLayoutError`.

## When it is thrown

- A schema returns a promise from validation: `React Layout schemas must validate synchronously.` A union that contains an async member does the same.
- An object schema used as `options` produces something other than an object: `React Layout options schemas must produce an object.`
- A renderer factory is called with options, props or params that are not objects, with a `component` that is not a component key or `'*'`, or with `componentKey` inside `params`.
- A custom renderer parameter has a name that conflicts with an included parameter or a reserved name.
- `makeComposable` is called on a page whose layout has no composable named `Layout`: `Cannot convert undefined or null to object`.

## Fix it

1. Read the message and correct the argument it names.
2. For schemas, validate any async data before it reaches the page.

## Next steps

- [Share one renderer across routes](../guides/renderers.md)
- [Migrating from v3 to v4](../guides/migration.md)
- [Troubleshooting](../guides/troubleshooting.md)

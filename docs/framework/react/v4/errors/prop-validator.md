---
title: PropValidatorError
description: A custom prop validator rejected a value with its own message.
order: 120
---

`PropValidatorError` is what a validator made with `createPropValidator`, or an inline composable validator, throws to reject a value.

## Identify the error

- Code: `invalidPropValue`. It comes from the validator package and is not a `ReactLayoutError`.
- The context is the message string, and the error message is that string.
- The validator turns it into an issue, and the `PropError` that reports the value keeps it as its `cause`.

## When it is thrown

- You throw `error('message')` inside a validator, using the `error` helper it receives.

## Fix it

1. Read the message to see what the validator expected, then correct the value.
2. When you write the validator, make the message say what is accepted.

## Next steps

- [Add props and validate them](../guides/props-and-validation.md#validate-without-a-schema-library)
- [PropError](./prop.md)
- [Troubleshooting](../guides/troubleshooting.md)

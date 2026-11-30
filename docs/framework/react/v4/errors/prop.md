---
title: PropError
description: A prop is missing or fails its schema when a page renders or a preset is created.
order: 110
---

`PropError` is thrown when a value fails the schema that describes it. A page throws it while it renders, and the preset composables of a page throw it when the page is created.

## Identify the error

- Code: `invalidProp`. It comes from the validator package and is not a `ReactLayoutError`.
- Properties: `layoutName`, `path`, `resource`, `received`, `expected` and `issues`. `cause` is set only when the validator that rejected the value threw one, such as a `PropValidatorError` from `createPropValidator`. Details from a schema library are in `issues`.
- Message: `Invalid prop "<path>": <message>`. `path` is the prop name, followed by the path inside the value when there is one, such as `items.0.label`.

## When it is thrown

- A page renders with a value that fails its option or custom prop schema, including a value you gave when you created the page.
- A required include has no value.
- A preset composable prop is missing or wrong when you call `createResourceLayout`.
- `validateProps` is called directly with a value that fails.

## Fix it

1. Read `path`, `resource` and `layoutName` to find the value. Read `issues` for each failure, with its path.
2. Supply the missing value or correct the wrong one, or change the schema so it allows the value.
3. Schemas must be synchronous. An async schema throws a `TypeError` instead. See [TypeError](./type.md).

## Next steps

- [Options and props](../concepts/props.md#when-validation-runs)
- [Add props and validate them](../guides/props-and-validation.md#handle-a-properror)
- [PropValidatorError](./prop-validator.md)
- [Troubleshooting](../guides/troubleshooting.md)

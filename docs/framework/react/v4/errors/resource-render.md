---
title: ResourceRenderError
description: A render failed in a page that has an Error state.
order: 190
---

`ResourceRenderError` wraps an exception thrown while a page's state rendered, and is the value an `Error` state receives.

## Identify the error

- Code: `resourceRender`. It extends `Error` and is not a `ReactLayoutError`.
- Properties: `resource`, `state` and `cause`, the original exception.
- Message: `Unable to render resource "users" state "default"`.

## When it is thrown

- A layout declares an `Error` state and its default state, or a deferred or lazy state, throws while rendering. The boundary catches the exception, wraps it in this error and passes it to the `Error` state as `error`.

## Fix it

1. Read `cause` for the original exception.
2. Fix the failing component, or use `retry` from the `Error` state's render context to render again.

## Next steps

- [Render states](../concepts/states.md#errors)
- [Add render states](../guides/render-states.md#handle-render-errors)
- [Report render errors](../guides/render-states.md#report-render-errors)
- [Troubleshooting](../guides/troubleshooting.md)

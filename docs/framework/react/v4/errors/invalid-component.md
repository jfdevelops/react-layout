---
title: InvalidComponentError
description: A component slot is not configured on the resource or node that was looked up.
order: 80
---

`InvalidComponentError` is thrown when you ask for a component slot that is not configured where you asked for it.

## Identify the error

- Code: `invalidComponent`. Scope: `component`.
- It extends `ReactLayoutError`, so it also has `scope`, `context`, `renderMessage()` and `toJSON()`. See [Troubleshooting](../guides/troubleshooting.md#how-errors-are-reported).
- Context: `component` (the slot), and optionally `path`, `resource`, `reason` and `validComponents`.
- Message: `[component]: Component slot "pendingComponent" is not configured. Available component slots are component.`

## When it is thrown

- `getComponent` asks for a slot, such as `pendingComponent`, that the resource entry does not set.
- A path lookup or a `forPaths` component receives a `component` that is not configured on its node.

## Fix it

1. Add the slot to the config, or ask for one of the available slots.
2. If a missing slot is acceptable, use a path getter from `createGetComponent`, which returns `null` for an unconfigured slot.

## Next steps

- [Connect resources to routes](../guides/route-components.md#look-components-up)
- [Troubleshooting](../guides/troubleshooting.md)

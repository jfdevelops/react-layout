---
title: ConflictingPresetPropError
description: Two preset composables declare one prop with different definitions.
order: 150
---

`ConflictingPresetPropError` is thrown when two preset composables in one layout declare a prop with the same name but not the same definition.

## Identify the error

- Code: `conflictingPresetProp`. It comes from the composables package and is not a `ReactLayoutError`.
- Context: `prop`, and `composables`, the pair of preset names that conflict.
- Message: `Composables "A" and "B" both declare prop "title" with different definitions. Rename the prop on one of them, or share one definition.`

## When it is thrown

- You create a page whose layout contains two presets that declare one prop through different definition objects. One page value feeds every preset that declares a prop, so the definitions must be the same one.

## Fix it

1. Make both presets extend one contract so they share its definition, as `Header` and `Meta` do.
2. Or give one preset's prop another name with `rename`.

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md#presets-that-share-a-prop)
- [Composables](../concepts/composables.md#presets-that-share-a-prop)
- [Troubleshooting](../guides/troubleshooting.md)

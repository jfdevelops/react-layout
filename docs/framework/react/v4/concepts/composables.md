---
title: Composables
description: What composables and preset composables are, how their props reach the layout, and what makeComposable produces.
order: 40
---

A composable is a named slot component that a page's render callback uses, such as `Layout`, `Header` or `Breadcrumb`. Every page fills the same slots the same way, so the markup stays consistent. This page explains the model. [Use composables and presets](../guides/composables-and-presets.md) shows the tasks.

## Slots

You declare composables in `layout.composables` with a `create` function. Each call names a slot. `wrapWith` connects the slot to your own component or an HTML tag. Without `wrapWith`, a composable renders only its children.

Composables are resolved for each page, so a `name` callback can give every resource its own display name. The render callback receives the slots as `context.composables`.

```tsx example=v4/concepts/composables.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createHeaderComposable } from '@jfdevelops/react-layout-composable-copy';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users', 'settings'],
  layout: {
    composables: (create) => ({
      Frame: create({
        name: ({ resource, capitalize }) => `${capitalize(resource)}Frame`,
        wrapWith: 'section',
      }),
      ...createHeaderComposable(({ title, description }) => (
        <header>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
      )),
    }),
    props: {
      include: {
        title: true,
        description: 'optional',
      },
    },
    render: ({ title, description }, { composables }) => (
      <composables.Frame>
        <composables.Header title={title} description={description} />
      </composables.Frame>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: 'People who can sign in',
});
```

## Preset composables

A preset composable is a slot that also declares props. `createHeaderComposable` is a preset: it brings `title`, `description` and `eyebrow` with it, and you supply the markup.

A preset is built with `defineComposableComponent`, which takes a `name`, a `props` object and an optional `wrapWith`, and returns a factory. You call the factory with a render callback and spread the result into `composables`.

A preset changes the layout in three ways:

- Its props join the options the layout can include. `title`, `description` and `eyebrow` become valid keys in `props.include`.
- Values you supply when you create a page are validated at creation, so a missing or wrong preset prop fails when you create the page, not when it renders.
- You render the slot with those values from your render callback: `<composables.Header title={title} />`. When every prop of a preset is optional, a creation-time value is used automatically when you leave the prop off.

## Presets that share a prop

When two presets in one layout declare the same prop name, they must share one definition, because the page supplies the value once. The copy presets `Header` and `Meta` both extend one contract, so they share `title` and `description`. If two presets declare the same prop with different definitions, creating a page throws a `ConflictingPresetPropError`.

## Contracts

A preset factory has `extend`, `getSchema` and `props`. `extend` derives a new factory with its own name, props or wrapper. `rename` on a call or an `extend` changes a prop's name. `getSchema(path)` returns the definition at a path so you can take its type. A factory made with `defineContext` also lets callers change defaults where they use it. See [Use composables and presets](../guides/composables-and-presets.md).

## Composing a layout

`makeComposable` turns a page into a composable layout. It returns the page's `Layout` composable with the other composables attached as members, so a route can render `<Detail><Detail.Header /></Detail>`. The layout must define a composable named `Layout`. Without one, `makeComposable` throws a `TypeError`.

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md) shows how to add, rename and define composables.
- [Preset composables](../plugins/presets.md) lists the presets that ship as packages.
- [ConflictingPresetPropError](../errors/conflicting-preset-prop.md) explains the shared-prop rule.

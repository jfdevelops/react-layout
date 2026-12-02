---
title: Options and props
description: How options, includes and custom props work, where each value comes from, and when validation runs.
order: 20
---

A page takes values from two places: options you declare once on the definition, and props that callers pass when they render. Both are described with schemas. This page explains the model. [Add props and validate them](../guides/props-and-validation.md) shows the tasks.

## Schemas

React Layout validates with Standard Schema, a common interface that Zod, Valibot, ArkType, Effect and other libraries implement. Anything with a `~standard` property that validates synchronously works as a prop schema, so you can use the library you already have.

Validation is synchronous. A schema that returns a promise makes the page throw a `TypeError`. Each prop is checked against its schema, and your code receives the schema's output, so a required `z.string().default('x')` option arrives as a string even when the caller left it out.

## Options

`options` on a definition declares the values a page can be given. It has three forms.

| Form | What it is | Use it when |
| --- | --- | --- |
| A map of schemas | `{ title: z.string() }`. Each option is validated on its own. | Options are independent. |
| One object schema | `z.object({ ... })`. The whole object is validated together, so refinements and transforms across fields run. | A value depends on another, or you transform the object. The schema must produce an object. |
| A function | `({ resource, name }) => ({ ... })`. It returns a map of schemas. Its arguments are schemas, not values: `resource` is an enum schema of the bound resource keys, and `name` is a schema that fills in the page's name. | An option should accept only the bound resources or carry the page name. Annotate the parameter with `InPropsOptions`. |

```tsx example=v4/concepts/options-forms.tsx
import {
  defineResourceLayout,
  type InPropsOptions,
} from '@jfdevelops/react-layout';
import { z } from 'zod';

// A map of schemas: each option is validated on its own.
export const fromMap = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    pageSize: z.number().default(20),
  },
  layout: {
    props: {
      include: {
        title: true,
        pageSize: true,
      },
    },
    render: ({ title, pageSize }) => (
      <h1>
        {title} ({pageSize})
      </h1>
    ),
  },
});

// One object schema: validated as a whole, so refinements and transforms run.
export const fromObject = defineResourceLayout({
  resources: ['users'],
  options: z
    .object({
      title: z.string(),
      min: z.number(),
      max: z.number(),
    })
    .refine(({ min, max }) => min <= max, 'min must not exceed max'),
  layout: {
    props: {
      include: {
        title: true,
        min: true,
        max: true,
      },
    },
    render: ({ title, min, max }) => (
      <h1>
        {title}: {min}-{max}
      </h1>
    ),
  },
});

// A function of the bound resources and the component name.
export const fromFunction = defineResourceLayout({
  resources: ['users', 'settings'],
  options: ({
    resource,
    name,
  }: InPropsOptions<readonly ['users', 'settings'], string>) => ({
    area: resource,
    label: name,
  }),
  layout: {
    props: {
      include: {
        area: true,
        label: true,
      },
    },
    render: ({ area, label }) => (
      <p>
        {label} shows {area}
      </p>
    ),
  },
});

// `area` is an option you supply. `label` fills in the page name itself.
export const ReportsPage = fromFunction.createResourceLayout({
  resource: 'users',
  name: 'ReportsPage',
  area: 'settings',
});
```

In the function form, an option built from `resource` (`area` below) is still required when you create the page, and a value outside the bound resources fails when the page renders. An option built from `name` (`label` below) needs no value, because it fills in the page name, and a different value fails. A shared factory takes the same `options`.

## Include and custom props

Options are declared in one place and chosen in another. A layout's `props` has two parts.

- `include` chooses which options (and which props from preset composables) reach the render callback, and decides where their values are supplied.
- `custom` declares props that exist only for this layout, state or component. Callers pass them when they render. A custom prop is not an option.

An option that you do not include does not reach the render callback. The same `props` contract exists on shells, render states, scoped components and factories.

### Where a value comes from

Each included prop has a behavior: whether it is required, and whether the value is supplied when the page is created, on the component, or either.

| Include value | Required | Supplied |
| --- | --- | --- |
| `true` | Yes | At creation. |
| `'optional'` | No | At creation or on the component. |
| `{ required: true, suppliedVia: 'config' }` | Yes | At creation. The same as `true`. |
| `{ required: false, suppliedVia: 'config' }` | No | At creation only. |
| `{ required: true, suppliedVia: 'component' }` | Yes | On the component at every use. |
| `{ required: false, suppliedVia: 'component' }` | No | On the component, with an optional default at creation. |

States made with `createRenderState` also accept `include: 'all'`, which means `true` for every option and preset prop. See [Add render states](../guides/render-states.md#include-every-option).

A value on the component wins over the creation-time value when both are allowed. With an options map or an options function, an optional include that nobody supplies is not validated, so a schema default does not run for it and the render callback receives `undefined`. With one object schema, the whole object is validated, so field defaults do run. The keys `visibility` and `passthrough` from older releases were removed and now throw.

```tsx example=v4/concepts/include-behaviors.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    badge: z.string(),
    filter: z.string(),
    density: z.enum(['compact', 'comfortable']),
  },
  layout: {
    props: {
      include: {
        // Required, supplied when the page is created.
        title: true,
        // Optional, supplied at creation or on the component.
        badge: 'optional',
        // Required, supplied on the component at every use.
        filter: {
          required: true,
          suppliedVia: 'component',
        },
        // Optional on the component, with an optional default at creation.
        density: {
          required: false,
          suppliedVia: 'component',
        },
      },
    },
    render: ({ title, badge, filter, density }) => (
      <section data-density={density}>
        <h1>{title}</h1>
        {badge ? <span>{badge}</span> : null}
        <p>{filter}</p>
      </section>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  density: 'compact',
});

export function UsersRoute() {
  return <UsersPage filter='active' badge='Beta' />;
}
```

### Children

Every page accepts an optional `children`. To change that, declare `children` in `custom`. Use `children: 'required'` to require it, or give it a schema to describe its type. A schema replaces the default.

### Merging contracts

A factory, a definition and a state can each declare `props`. The contracts merge per key, with the closest declaration winning: factory, then layout, then state. A key you redeclare replaces the whole entry for that key. These contracts describe props, not data.

### Component slots

A component slot is a prop whose value is a component, declared with `componentSlot`. A slot declared as `actions` is supplied and rendered as `Actions`. See [Pass a component as a prop](../guides/props-and-validation.md#pass-a-component-as-a-prop).

### Preset composable props

A preset composable declares props of its own, and they join the options a layout can include. See [Composables](./composables.md).

## When validation runs

| When | What is validated |
| --- | --- |
| Creating a page | Only the values for props that preset composables declare. A missing or wrong value throws a `PropError` from `createResourceLayout`. |
| Rendering a page | Every included value and every custom prop, against its schema. This includes values you gave at creation. |

A wrong creation-time value for an ordinary option does not throw when you create the page. It throws a `PropError` the first time the page renders, and again on each render after that. The error's message begins `Invalid prop "name": `. It also carries `path`, `resource`, `layoutName`, `received`, `expected` and `issues`, and carries a `cause` only when the validator that rejected the value threw one, such as the `PropValidatorError` from a `createPropValidator` function. A schema library's own failure is described by `issues`, not `cause`. See [PropError](../errors/prop.md).

## Input and output types

A schema has an input type and an output type. TypeScript uses the input type for what a caller passes and the output type for what your render callback receives. A schema with a default, such as `z.string().default('Items')`, accepts `undefined` and produces a `string` when it is a required include.

## Next steps

- [Add props and validate them](../guides/props-and-validation.md) covers common tasks.
- [Render states](./states.md) explains how each state gets its own props.
- [TypeScript](./typescript.md) explains what is inferred.

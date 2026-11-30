---
title: Preset composables
description: Reference for the preset composable packages, their factories and props, the actions intents, and the composables package.
order: 20
---

A preset composable is a slot that ships its props. You spread its factory into `composables`, include its props, and write the markup. [Use composables and presets](../guides/composables-and-presets.md) shows how. [Composables](../concepts/composables.md) explains the model. This page lists what each package provides.

## Packages

| Package | Factories | Contract entry |
| --- | --- | --- |
| `@jfdevelops/react-layout-composable-navigation` | `createBreadcrumbComposable`, `createTabsComposable` | `createNavigationComposable` |
| `@jfdevelops/react-layout-composable-copy` | `createHeaderComposable`, `createMetaComposable` | `createCopyComposable`, `copyText` |
| `@jfdevelops/react-layout-composable-actions` | `createActionsComposable` | `createActionsComposable` |
| `@jfdevelops/react-layout-composable-access` | `createAccessComposable` | `createAccessComposable` |
| `@jfdevelops/react-layout-composable-breadcrumb` | `createBreadcrumbComposable` (re-export) | none |

Each package needs `react` and `react-dom` 18 or newer. The `/contract` entry point of a package exports its base contract, which you `extend` to make your own composable.

```npm
npm i @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy @jfdevelops/react-layout-composable-actions @jfdevelops/react-layout-composable-access
```

```pnpm
pnpm add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy @jfdevelops/react-layout-composable-actions @jfdevelops/react-layout-composable-access
```

```yarn
yarn add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy @jfdevelops/react-layout-composable-actions @jfdevelops/react-layout-composable-access
```

```bun
bun add @jfdevelops/react-layout-composable-navigation @jfdevelops/react-layout-composable-copy @jfdevelops/react-layout-composable-actions @jfdevelops/react-layout-composable-access
```

Install only the packages you use.

## Using a preset

Every factory is made by `defineComposableComponent`. Call it with a render callback, or with an object `{ render, rename?, props?, name?, wrapWith? }`. It returns a record with the composable under its name, so you spread it into `composables`. Include the preset's props in `props.include`. Factories also have `extend`, `getSchema` and `props`.

```tsx example=v4/plugins/presets.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { createAccessComposable } from '@jfdevelops/react-layout-composable-access';
import { createActionsComposable } from '@jfdevelops/react-layout-composable-actions';
import {
  createHeaderComposable,
  createMetaComposable,
} from '@jfdevelops/react-layout-composable-copy';
import {
  createBreadcrumbComposable,
  createTabsComposable,
} from '@jfdevelops/react-layout-composable-navigation';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    composables: () => ({
      ...createHeaderComposable(({ eyebrow, title, description }) => (
        <header>
          <small>{eyebrow}</small>
          <h1>{title}</h1>
          <p>{description}</p>
        </header>
      )),
      ...createMetaComposable(({ title, description, canonical }) => (
        <p data-canonical={canonical}>{`${title} | ${description}`}</p>
      )),
      ...createBreadcrumbComposable(({ segments }) => (
        <nav aria-label='Breadcrumb'>{Object.keys(segments).join(' / ')}</nav>
      )),
      ...createTabsComposable(({ tabs }) => (
        <nav aria-label='Tabs'>{Object.keys(tabs).join(' | ')}</nav>
      )),
      ...createActionsComposable(({ actions }) => (
        <div>
          {Object.entries(actions).map(([id, action]) => (
            <a key={id} href={action.href} data-intent={action.intent}>
              {action.value}
            </a>
          ))}
        </div>
      )),
      ...createAccessComposable(({ roles }) => <p>{roles?.join(', ')}</p>),
    }),
    props: {
      include: {
        title: true,
        description: 'optional',
        eyebrow: 'optional',
        canonical: 'optional',
        segments: true,
        tabs: true,
        actions: true,
        roles: 'optional',
      },
    },
    render: (props, { composables }) => (
      <main>
        <composables.Meta
          title={props.title}
          description={props.description}
          canonical={props.canonical}
        />
        <composables.Breadcrumb segments={props.segments} />
        <composables.Header
          title={props.title}
          description={props.description}
          eyebrow={props.eyebrow}
        />
        <composables.Tabs tabs={props.tabs} />
        <composables.Actions actions={props.actions} />
        <composables.Access roles={props.roles} />
      </main>
    ),
  },
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
  description: 'Manage users',
  segments: {
    users: 'Users',
  },
  tabs: {
    all: {
      value: 'All',
      href: '/users',
      isActive: true,
    },
    invited: 'Invited',
  },
  actions: {
    invite: {
      value: 'Invite user',
      href: '/users/invite',
      intent: 'primary',
    },
  },
  roles: ['admin'],
});
```

Two presets in one layout that share a prop name must share one definition. The copy presets share `title` and `description`. See [ConflictingPresetPropError](../errors/conflicting-preset-prop.md).

## Navigation

A navigation preset's list is a record keyed by a stable id. Each value is a label string or an object.

| Item field | Type | Required |
| --- | --- | --- |
| `value` | `string`, the label | Yes |
| `href` | `string` | No |
| `isActive` | `boolean` | No |
| `isDisabled` | `boolean` | No |

| Factory | Composable | Prop |
| --- | --- | --- |
| `createBreadcrumbComposable` | `Breadcrumb` | `segments`, the path to the current page |
| `createTabsComposable` | `Tabs` | `tabs`, sibling views of the page |
| `createNavigationComposable` (from `/contract`) | `Navigation` | `items`. `extend` it for your own list. |

The package exports the types `NavigationItem` and `NavigationItems`.

## Copy

| Factory | Composable | Props |
| --- | --- | --- |
| `createHeaderComposable` | `Header` | `title`, `description?`, `eyebrow?`, all strings |
| `createMetaComposable` | `Meta` | `title`, `description?`, `canonical?`, `image?` as strings, and `isIndexable?` as a boolean |
| `createCopyComposable` (from `/contract`) | `Copy` | `title`, `description?` |

`Header` and `Meta` both extend the copy contract, so a layout that uses both supplies `title` and `description` once. `copyText` is the string validator the contract uses. Use `copyText.optional()` for a copy prop a page may leave out.

## Actions

`createActionsComposable` has one prop, `actions`, a record keyed by a stable id. Each action has a `value` label, and optionally `href`, `intent` and `isDisabled`. The composable is named `Actions`. Actions are described when a page is created, so they cover links and declarative actions. Pass anything that needs a handler as an ordinary React node.

The intents are `primary` and `destructive` by default. Choose your own in the call, as a list that replaces the defaults or as a function that receives them and returns the new list. `extend` accepts `intents` too. An action with any other intent is rejected. The `PropError` for `actions.<id>.intent` has an `InvalidIntentError` as its `cause`, with the intent and the allowed intents in its `context`. Its code is `invalidIntent`.

```tsx example=v4/plugins/actions-intents.tsx
import { createActionsComposable } from '@jfdevelops/react-layout-composable-actions';
import { createActionsComposable as createActionsContract } from '@jfdevelops/react-layout-composable-actions/contract';

// Add an intent to the defaults.
export const extendedActions = createActionsComposable({
  intents: (defaults) => [...defaults, 'ghost'],
  render: ({ actions }) => (
    <div>
      {Object.entries(actions).map(([id, action]) => (
        <a key={id} href={action.href} data-intent={action.intent}>
          {action.value}
        </a>
      ))}
    </div>
  ),
});

// Replace the defaults, and give a second list its own component and prop.
export const createShortcutsComposable = createActionsContract.extend({
  name: 'Shortcuts',
  intents: ['quiet'],
  rename: {
    actions: 'shortcuts',
  },
});
```

The package exports `InvalidIntentError` and the types `Action`, `Actions`, `ActionIntent` and `InvalidIntentContext`.

## Access

`createAccessComposable` declares what a page requires before its content shows. All three props are optional, and your render callback decides what each means.

| Prop | Type |
| --- | --- |
| `roles` | `string[]` |
| `permissions` | `string[]` |
| `flag` | `string` |

The composable is named `Access`. Because every prop is optional, you can render `<composables.Access />` with no props, and it uses the values given when the page was created.

## The breadcrumb package

`@jfdevelops/react-layout-composable-breadcrumb` re-exports `createBreadcrumbComposable` from the navigation package, and the types `BreadcrumbSegment`, `BreadcrumbSegments` and `BreadcrumbSegmentsSchema`. New code imports from the navigation package.

## The composables package

`@jfdevelops/react-layout-composables` is a dependency of the library, and the library re-exports its application-facing parts. Import those from `@jfdevelops/react-layout`. The package also exports pieces that preset packages build on, which you need when you write your own preset package. Add the package yourself to import them:

```npm
npm i @jfdevelops/react-layout-composables
```

```pnpm
pnpm add @jfdevelops/react-layout-composables
```

```yarn
yarn add @jfdevelops/react-layout-composables
```

```bun
bun add @jfdevelops/react-layout-composables
```

| Export | Use |
| --- | --- |
| `composablePresetMetaKey` | The symbol under which a preset records its name and props. `collectComposablePresetEntries` reads it. |
| `EmptyComponentsError`, `InvalidComponentsError` | Thrown by `makeComposable` when `components` is empty or is not an object. Their codes are `emptyComponents` and `invalidComponents`. |
| `builtIn`, `createPropValidator`, `getSchemaAtPath`, `PropValidatorError`, `InvalidSchemaPathError` | Re-exported from the validator package, so a preset package needs only this one dependency. |
| `ComposablePropDefinition`, `ComposableProps`, `ComposablePropsInput`, `NormalizeComposableProps`, `RequiredChildren`, `InPropsObject`, `WithChildren`, `ComposableContextEntry`, `ComposableContextOptions`, `ComposableContextValues` | Types for the shapes above. |

## The validator package

`@jfdevelops/react-layout-validator` is a dependency of the library, like the composables package. Application code uses `validateProps`, `builtIn` and the other validator exports through `@jfdevelops/react-layout`. The exports below exist only in `@jfdevelops/react-layout-validator`. Add it to import them:

```npm
npm i @jfdevelops/react-layout-validator
```

```pnpm
pnpm add @jfdevelops/react-layout-validator
```

```yarn
yarn add @jfdevelops/react-layout-validator
```

```bun
bun add @jfdevelops/react-layout-validator
```

| Export | Signature | Purpose |
| --- | --- | --- |
| `validateDefinition` | `(definition, value) => output` | Validates one value against one Standard Schema and returns its output. Throws a `PropError` whose path is the first issue's path joined with dots, or `value` when the issue has no path, and a `TypeError` when the schema is async. `validateProps` calls it for each key. |
| `normalizePropDefinitions` | `(inputs) => definitions` | Takes a record of schemas and inline validator functions and returns a record of schemas. Each function is wrapped with `createPropValidator`, and schemas pass through unchanged. |
| `attachComponentPropDefinitions` | `(component, definitions) => component` | Attaches prop definitions to a component under `componentPropDefinitionsSymbol` as non-enumerable, read-only metadata, and returns the same component. `createPropsFromComponent` reads them. |
| `componentPropDefinitionsSymbol` | `unique symbol` | The key that holds a component's prop definitions. It is `Symbol.for('@jfdevelops/react-layout/component-prop-definitions')`. |
| `componentSlotSymbol` | `unique symbol` | The brand a `componentSlot` definition carries, holding the props of the slot's component. It is `Symbol.for('@jfdevelops/react-layout/component-slot')`. `isComponentSlot` checks for it. |
| `StandardSchemaV1` | type | The Standard Schema interface that every definition implements. |
| `ObjectValue` | type | The value type of a `builtIn.object` shape. |
| `ComponentWithPropDefinitions` | type | A component with prop definitions attached under `componentPropDefinitionsSymbol`. `attachComponentPropDefinitions` returns it. |
| `PropDefinitionInputs` | type | A record of prop definitions as written: schemas, inline validators, or both. `normalizePropDefinitions` accepts it. |
| `NormalizePropDefinitions` | type | The record of schemas that `PropDefinitionInputs` resolves to. Functions become `PropValidatorSchema` types. |
| `ComponentSlotBrand` | type | The brand interface a `componentSlot` definition carries under `componentSlotSymbol`. |
| `DefinitionVisibility` | type | `'optional'` when a definition's output admits `undefined`, otherwise `'required'`. |
| `PropVisibility` | type | The union `'optional' | 'required'`. |
| `InputDefinitions` | type | Definitions whose output is the caller-facing input of a set of definitions. |
| `ResolvePropsAsDefined`, `ResolveInputPropsAsDefined` | type | Like `ResolveProps` and `ResolveInputProps`, but every key keeps the name it was declared with, so a component slot is not renamed to its capitalized name. |
| `SafeKeyOf` | type | The string keys of an object type. |
| `PropValidationContext` | type | The optional third argument of `validateProps`: `{ layoutName?, resource? }`. |

```ts example=v4/plugins/validator-package.ts
import { builtIn } from '@jfdevelops/react-layout';
import {
  attachComponentPropDefinitions,
  normalizePropDefinitions,
  validateDefinition,
} from '@jfdevelops/react-layout-validator';

// Mix schemas and inline validators in one record.
const definitions = normalizePropDefinitions({
  title: builtIn.string,
  isCompact: ({ value, error }) => {
    if (typeof value !== 'boolean') {
      throw error('Expected true or false');
    }

    return value;
  },
});

// Validate one value against one definition.
export const title = validateDefinition(definitions.title, 'Users');

// Mark a component of your own so `createPropsFromComponent` can read its props.
function Panel() {
  return null;
}

export const PanelWithProps = attachComponentPropDefinitions(
  Panel,
  definitions,
);
```

## Next steps

- [Use composables and presets](../guides/composables-and-presets.md)
- [Composables](../concepts/composables.md)
- [Adapters](./adapters.md)

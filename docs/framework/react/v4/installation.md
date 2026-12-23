---
title: Installation
description: Install React Layout, a schema library and the companion packages you need.
order: 20
---

React Layout needs React and React DOM 18 or newer. The packages declare Node `^20.19.0 || >=22.12.0`. Install the library and a schema library to describe your options.

```npm
npm i @jfdevelops/react-layout zod
```

```pnpm
pnpm add @jfdevelops/react-layout zod
```

```yarn
yarn add @jfdevelops/react-layout zod
```

```bun
bun add @jfdevelops/react-layout zod
```

## Schema libraries

Any synchronous Standard Schema v1 library describes options and props. The examples use Zod. A schema that returns a promise from validation throws a `TypeError`.

To describe React content, such as a `ReactNode` option, add the adapter for your library. See [Adapters](./plugins/adapters.md).

## Companion packages

Install a companion package only when you use what it provides. Each page linked below has the install command.

| Package | Use it for | Peers |
| --- | --- | --- |
| `@jfdevelops/react-layout-adapter-zod` | `reactNode()` and `reactElement()` schemas, and resource schemas, for Zod. | `react`, `zod ^4` |
| `@jfdevelops/react-layout-adapter-valibot` | The same for Valibot. | `react`, `valibot ^1` |
| `@jfdevelops/react-layout-adapter-arktype` | The same for ArkType. | `react`, `arktype ^2.2.8 \|\| ^3.0.0` |
| `@jfdevelops/react-layout-adapter-effect` | The same for Effect. | `react`, `effect ^4` |
| `@jfdevelops/react-layout-adapters` | `createAdapter` for a schema library without an adapter. | `react` |
| `@jfdevelops/react-layout-composable-navigation`, `-copy`, `-actions`, `-access`, `-breadcrumb` | Preset composables with their own props. | `react`, `react-dom` |
| `@jfdevelops/react-layout-devtools-react` | The inspector you mount in your app. | `react`, `react-dom` |
| `@jfdevelops/react-layout-devtools-vite` | Source locations and state previews in the inspector. | `vite ^6`, `^7` or `^8` |

Read [Adapters](./plugins/adapters.md), [Preset composables](./plugins/presets.md) and [Devtools](./plugins/devtools.md) for the packages above.

## Packages installed with React Layout

Installing `@jfdevelops/react-layout` also installs these packages as its own dependencies.

| Package | What it provides |
| --- | --- |
| `@jfdevelops/react-layout-validator` | Prop validation, `PropError`, the built-in validators and `createPropValidator`. |
| `@jfdevelops/react-layout-composables` | Composable components and `defineComposableComponent`. |
| `@jfdevelops/react-layout-devtools-core` | The inspection protocol that devtools read. |
| `@jfdevelops/react-layout-adapters` | The React node check that core uses for the default `children` prop. |

Core re-exports the application-facing parts of them, so import those from `@jfdevelops/react-layout`. The validator and composables packages also export lower-level pieces that preset packages use. To import one of those directly, add the package to your own dependencies, because a strict package manager does not expose a dependency of a dependency. See [Preset composables](./plugins/presets.md#the-composables-package).

## Agent skill

The package includes a `build-react-layouts` skill for coding agents. After you add the dependency, the skill is in `node_modules/@jfdevelops/react-layout/skills/build-react-layouts`. Copy that folder into the directory your agent reads skills from.

## Next steps

- [Quick start](./quick-start.md) puts a first page on screen.
- [Adapters](./plugins/adapters.md) adds React content schemas.

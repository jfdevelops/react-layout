---
title: Devtools
description: Reference for the React inspector components and props, the entry points, the Vite plugin options and the devtools-core protocol.
order: 30
---

The devtools show the graph of your layouts and the instances that are mounted. [Inspect layouts during development](../guides/develop-and-debug.md) shows how to mount them. This page lists every component, prop and option.

## Packages

| Package | Purpose | Peers |
| --- | --- | --- |
| `@jfdevelops/react-layout-devtools-react` | The inspector components. Install it as a normal dependency, because your app imports it. | `react`, `react-dom` |
| `@jfdevelops/react-layout-devtools-vite` | Vite plugin for source locations and state previews. Install it as a development dependency. | `vite` 6, 7 or 8 |
| `@jfdevelops/react-layout-devtools-core` | The framework-independent protocol. The library depends on it. Add it yourself to import it directly. | None |

## React components

Import from `@jfdevelops/react-layout-devtools-react`.

| Export | What it is |
| --- | --- |
| `ReactLayoutDevtools` | The floating launcher and panel, or a bottom toolbar. |
| `ReactLayoutDevtoolsContent` | The inspector only, with no button or portal. It accepts children to replace the default arrangement. |
| `ReactLayoutDevtoolsProvider` | The shared state for a custom arrangement. It adds no DOM. |
| `ReactLayoutDevtoolsToolbar`, `ReactLayoutDevtoolsExplorer`, `ReactLayoutDevtoolsInspector`, `ReactLayoutDevtoolsFooter`, `ReactLayoutDevtoolsWorkspace` | Pieces to arrange inside one provider. `ReactLayoutDevtoolsWorkspace` is the default responsive arrangement. |
| `useReactLayoutDevtools()` | The graph, selection, search and preferences with their actions, for custom controls. |

### Props

`ReactLayoutDevtools` and `ReactLayoutDevtoolsContent` share these props. `ReactLayoutDevtoolsProvider` takes `source`, `nonce`, `styleMode`, `config`, `storageKey`, `layout` and `children`.

| Prop | Type | Details |
| --- | --- | --- |
| `source` | `object` | Required. A factory result or a standalone `defineResourceLayout` result. |
| `config` | `ReactLayoutDevtoolsConfig` | Defaults for colors, view, filters, zoom and tree options. See below. |
| `storageKey` | `string` | Isolates saved preferences when you mount several inspectors. |
| `nonce` | `string` | A CSP nonce for the current response. Applied to the inspector's style element and never saved. |
| `styleMode` | `'inline'` or `'external'` | `'external'` injects no style element and expects you to load the exported `styles.css`. Defaults to `'inline'`. |
| `layout` | `'auto'`, `'compact'` or `'split'` | The arrangement. `'auto'`, the default, follows the width of the host. `ReactLayoutDevtoolsProvider` accepts only `'compact'` and `'split'`, and defaults to `'split'`. |
| `className`, `style` | | Applied to the inspector's container. |
| `children` | `ReactNode` | Content components only. Replaces the default arrangement. |
| `initialIsOpen` | `boolean` | `ReactLayoutDevtools` only. Opens the panel on first render. |
| `position` | `'bottom-right'`, `'bottom-left'`, `'top-right'` or `'top-left'` | `ReactLayoutDevtools` only. The launcher's starting corner. Defaults to `'bottom-right'`. Ignored by the toolbar. |
| `variant` | `'floating'` or `'toolbar'` | `ReactLayoutDevtools` only. A variant the user picks in the panel is saved and takes precedence. Defaults to `'floating'`. |

### Config

| Setting | Default | Purpose |
| --- | --- | --- |
| `chipColors` | Built-in palette | Partial overrides for the chip colors, as a CSS color or `{ color, background }`. |
| `initialView` | `'graph'` | Starting view, `'graph'` or `'tree'`. |
| `initialFilters.activeOnly` | `false` | Start with the active filter on. |
| `initialFilters.showComposables` | `false` | Include declared composables. |
| `initialZoom` | `1` | Starting graph scale, clamped to 0.25 to 2. |
| `tree.initialExpanded` | `true` | Start tree branches expanded. |
| `tree.stickyScopes` | `true` | Keep the ancestor chain visible while scrolling. |
| `showDetails` | `true` | Show the node-details pane. |
| `showOutlines` | `false` | Outline mounted composables in development. |

Settings the user changes are saved, and saved settings win over `config`, which only supplies defaults. The types `ReactLayoutDevtoolsProps`, `ReactLayoutDevtoolsContentProps`, `ReactLayoutDevtoolsProviderProps`, `DevtoolsConfig`, `ReactLayoutDevtoolsConfig`, `DevtoolsChipColor`, `DevtoolsChipKind`, `DevtoolsPreferences`, `DevtoolsSessionState`, `GraphNode`, `GraphEdge`, `GraphSnapshot` and `InspectionSource` are exported.

### Keyboard and storage

Ctrl+J, or Cmd+J on macOS, opens and closes the panel in either variant. Alt+Shift+H hides or shows the toolbar until the page reloads. Shortcuts are ignored while the user types in a field. Preferences are saved in local storage under `react-layout-devtools:preferences:v1`, or your `storageKey`, and fall back to memory when storage is unavailable.

## Entry points

| Entry | Behavior |
| --- | --- |
| `@jfdevelops/react-layout-devtools-react` | In a production build (`process.env.NODE_ENV` is `'production'`) every component renders nothing, `ReactLayoutDevtoolsProvider` renders nothing and drops its children, and `useReactLayoutDevtools()` throws. |
| `@jfdevelops/react-layout-devtools-react/production` | Always enabled. |
| `@jfdevelops/react-layout-devtools-react/disabled` | Always disabled, with the same behavior as the default entry in production. |
| `@jfdevelops/react-layout-devtools-react/styles.css` | The inspector's stylesheet, for `styleMode='external'`. |

All entries have the same props and types. For the default entry to be removed from a production bundle, your build must replace `process.env.NODE_ENV`.

## The Vite plugin

`reactLayoutDevtools(options?)` from `@jfdevelops/react-layout-devtools-vite` returns a Vite plugin.

| Option | Type | Default | Purpose |
| --- | --- | --- | --- |
| `production` | `boolean` | `false` | Keep the inspector in production builds. When `false`, any `vite build`, whatever its mode, resolves the inspector to the disabled entry. |
| `statePreview` | `boolean` | `true` | Enable temporary render-state previews. |
| `imports` | `readonly string[]` | none | Extra packages that re-export the layout API. Relative imports and `@/` aliases are recognized automatically. |
| `include` | `RegExp` | all | Restrict instrumentation to matching module paths. |
| `exclude` | `RegExp` | none | Skip matching module paths. |

The plugin runs in development. It skips dependencies, server-side transforms and production builds, and adds declaration and registration locations. Source-location instrumentation and state previews remain development-only even when `production` is `true`. See [Inspect layouts during development](../guides/develop-and-debug.md#add-source-links-and-state-previews).

Because the provider drops its children when disabled, keep only inspector pieces inside it, and call `useReactLayoutDevtools()` only in components that render inside it.

## Build custom tooling

`@jfdevelops/react-layout-devtools-core` holds the protocol the inspector reads. Use it to build your own inspector. It has no React or DOM dependency. The library depends on it, but add it to your own dependencies to import it directly.

```npm
npm i @jfdevelops/react-layout-devtools-core
```

```pnpm
pnpm add @jfdevelops/react-layout-devtools-core
```

```yarn
yarn add @jfdevelops/react-layout-devtools-core
```

```bun
bun add @jfdevelops/react-layout-devtools-core
```

| Export | Purpose |
| --- | --- |
| `getInspectionSource(value)` | Returns the `InspectionSource` for a factory or definition. `getSnapshot()` returns the `GraphSnapshot`, and `subscribe(listener)` reports changes. |
| `GraphNode`, `GraphEdge`, `GraphSnapshot`, `InspectionSource` | The snapshot types. A node has an `id`, `kind`, `label`, `active` count of mounted instances and, for lazy nodes, a `status`. |
| `layoutGraph(snapshot)` | Computes node positions for a graph view. |
| `buildInspectionTree(...)` | Builds the tree view's structure. |
| `describeSchema(value)`, `describePropValidator(value)`, `formatInspectionDetails(details)` | Describe a prop validator as readable text without running it. |
| `layoutInspection`, `layoutDebug`, `layoutPreviewFixtures` | The symbols the library uses to attach inspection data, debug metadata and preview fixtures. |
| `createInspectionStore()`, `inspectionId(prefix)` | The producer side, used by the library to register definitions and mount lifecycles. |
| `resolveChipColors`, `initialGraphZoom`, `defaultNodeColors`, `defaultDevtoolsStorageKey`, `defaultDevtoolsPreferences`, `resolveDevtoolsPreferences`, `parseDevtoolsPreferences`, `mergeDevtoolsPreferences`, `serializeDevtoolsPreferences` | Configuration and saved-preference helpers shared by inspector UIs. |

## Next steps

- [Inspect layouts during development](../guides/develop-and-debug.md)
- [Load pages and states lazily](../guides/lazy-loading.md)

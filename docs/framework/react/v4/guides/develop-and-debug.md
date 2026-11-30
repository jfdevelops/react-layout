---
title: Inspect layouts during development
description: Mount the inspector, add source links and state previews with the Vite plugin, and control what ships to production.
order: 140
---

The inspector shows the graph of your resources, layouts, render states, composables and lazy declarations while you develop. It is read-only: it never validates props or runs your render callbacks. This guide covers mounting it and the Vite plugin. [Devtools](../plugins/devtools.md) lists every prop and option.

In this guide you will:

- mount the inspector
- add source links and render-state previews with the Vite plugin
- preview a state with fixture props
- control what ships to production
- embed the inspector in your own panel

## Mount the inspector

Install the React inspector as a normal dependency. Your app imports it, and the default entry renders nothing in a production build.

```npm
npm i @jfdevelops/react-layout-devtools-react
```

```pnpm
pnpm add @jfdevelops/react-layout-devtools-react
```

```yarn
yarn add @jfdevelops/react-layout-devtools-react
```

```bun
bun add @jfdevelops/react-layout-devtools-react
```

Keep the full result of your factory, or of a standalone `defineResourceLayout` call, and pass it as `source`. No provider is needed. A factory collects only the definitions made through it, so create your definitions from that factory.

```tsx example=v4/guides/devtools.tsx
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import {
  ReactLayoutDevtools,
  ReactLayoutDevtoolsContent,
} from '@jfdevelops/react-layout-devtools-react';

// Keep the whole factory result: it is the devtools `source`.
export const layouts = createDefinedResourceLayout({
  resources: ['users', 'settings'],
});

export const { defineResourceLayout, createRenderState } = layouts;

export function App() {
  return (
    <>
      <main>Your application</main>
      <ReactLayoutDevtools
        source={layouts}
        position='bottom-left'
        config={{
          initialView: 'tree',
          initialFilters: {
            showComposables: true,
          },
        }}
      />
    </>
  );
}

// The same inspector without the floating button, inside your own panel.
export function DebugPage() {
  return (
    <div
      style={{
        height: '100vh',
      }}
    >
      <ReactLayoutDevtoolsContent source={layouts} layout='split' />
    </div>
  );
}
```

`ReactLayoutDevtools` shows a floating button that opens a panel. Pass `variant='toolbar'` for a bar docked to the bottom of the window instead. Switch between the Graph and Tree views, and select a node to see its prop contracts, where each value is supplied and its related nodes. Green nodes are mounted now. Composables appear through the Composables toggle, and their edges show what is available, not what a render contains.

> **Note:** Lazy declarations appear before they are imported and resolve after loading. A module that was never imported cannot contribute its private definitions. JSX nesting, state transitions, prop values and navigation history are not inferred.

## Add source links and state previews

The Vite plugin adds declaration locations, links that open your editor, and temporary render-state previews. Neither the library nor the inspector needs it. Install it as a development dependency. It supports Vite 6, 7 and 8.

```npm
npm i -D @jfdevelops/react-layout-devtools-vite
```

```pnpm
pnpm add -D @jfdevelops/react-layout-devtools-vite
```

```yarn
yarn add -D @jfdevelops/react-layout-devtools-vite
```

```bun
bun add -D @jfdevelops/react-layout-devtools-vite
```

```ts example=v4/guides/vite-config.ts
import { reactLayoutDevtools } from '@jfdevelops/react-layout-devtools-vite';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [
    reactLayoutDevtools({
      // Keep the inspector in production builds. Defaults to false.
      production: false,
      // Packages that re-export the layout API, when you wrap it.
      imports: ['@acme/layout-kit'],
    }),
  ],
});
```

The plugin transforms your source in development, so it needs to recognize where you import the library. Relative imports and `@/` aliases are found automatically. If another package re-exports the layout API, list it in `imports`. See [Devtools](../plugins/devtools.md#the-vite-plugin) for every option.

## Preview a state

Select a mounted layout in the inspector, pick an instance and click a declared state name. **Auto** returns control to your app. A preview changes the rendered component, not your data or routing, and clears when the instance unmounts. Unmounted layouts cannot be forced.

When a state needs props to render, supply typed fixtures with `defineLayoutPreview`. Each entry is checked against that state's props, and `default` supplies fixtures for the default state. The fixtures are used only while a preview is forced, and compatible props from the mounted instance are reused.

```tsx example=v4/guides/layout-preview.tsx
import { defineLayoutPreview } from '@jfdevelops/react-layout';
import { UsersPage } from './states';

if (process.env.NODE_ENV !== 'production') {
  // Fixture props used only while a state is forced from the inspector.
  defineLayoutPreview(UsersPage, {
    default: {
      title: 'Preview users',
    },
    Loading: {
      message: 'Loading preview',
    },
  });
}
```

```tsx example=v4/guides/states.tsx
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  layout: {
    render: {
      default: {
        props: {
          custom: {
            title: z.string(),
          },
        },
        render: ({ title }) => <h1>{title}</h1>,
      },
      Loading: {
        props: {
          custom: {
            message: z.string(),
          },
        },
        render: ({ message }) => <p>{message}</p>,
      },
    },
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
});
```

Keep fixtures behind a development check so sample data is not shipped in production bundles.

## Control production builds

The default import renders nothing when `process.env.NODE_ENV` is `'production'`. Bundlers that replace that expression, which includes a normal Vite build, remove the inspector code.

| Entry | Behavior |
| --- | --- |
| `@jfdevelops/react-layout-devtools-react` | Disabled in production builds. |
| `@jfdevelops/react-layout-devtools-react/production` | Always enabled. |
| `@jfdevelops/react-layout-devtools-react/disabled` | Always disabled. Components render nothing, and `useReactLayoutDevtools()` throws. |

With the Vite plugin, `reactLayoutDevtools({ production: true })` keeps the inspector in a production build on purpose. Source-location instrumentation and state previews stay development-only.

## Embed the inspector

`ReactLayoutDevtoolsContent` renders only the inspector, with no button or portal. Use it on your own debug page or inside another panel. `layout` is `'auto'` by default, which follows the width of the host, or set `'split'` or `'compact'`.

For a fully custom arrangement, compose `ReactLayoutDevtoolsProvider` with the Toolbar, Explorer, Inspector, Footer and Workspace pieces, and read state from `useReactLayoutDevtools()`. All pieces must share one provider. In production, and with the `/disabled` entry, the provider renders nothing and drops its children, and `useReactLayoutDevtools()` throws. Keep only inspector pieces inside the provider, and import the `/production` entry if the composition should ship.

```tsx example=v4/guides/devtools-composition.tsx
import {
  ReactLayoutDevtoolsExplorer,
  ReactLayoutDevtoolsInspector,
  ReactLayoutDevtoolsProvider,
  ReactLayoutDevtoolsToolbar,
  useReactLayoutDevtools,
} from '@jfdevelops/react-layout-devtools-react';
import { layouts } from './devtools';

function SelectionLabel() {
  const devtools = useReactLayoutDevtools();

  return <p>{devtools.selection ? 'A node is selected' : 'No selection'}</p>;
}

// Arrange the pieces yourself. Every piece must be inside one provider.
export function CustomInspector() {
  return (
    <ReactLayoutDevtoolsProvider source={layouts} layout='split'>
      <ReactLayoutDevtoolsToolbar />
      <SelectionLabel />
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
        }}
      >
        <ReactLayoutDevtoolsExplorer />
        <ReactLayoutDevtoolsInspector />
      </div>
    </ReactLayoutDevtoolsProvider>
  );
}
```

Preferences are saved in local storage under `react-layout-devtools:preferences:v1`, or the `storageKey` you pass, and fall back to memory when storage is unavailable.

## Next steps

- [Devtools](../plugins/devtools.md) lists every prop, entry point and option.
- [Load pages and states lazily](./lazy-loading.md)
- [Troubleshooting](./troubleshooting.md#devtools)

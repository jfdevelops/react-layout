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

---
'@jfdevelops/react-layout': minor
---

Add the immutable `defineResourceLayout.config(config).withContext(context)` builder flow. Finalize a plain layout by calling the builder, or use `.withLayout()` to add a shell. Context props and return values are inferred before consuming render callbacks, with an internal provider owned by each plain layout instance or the persistent shell. Finalized definitions with context expose a typed `useContext()` hook for descendant components. Context is optional, and both finalization paths also work directly from `.config()`.

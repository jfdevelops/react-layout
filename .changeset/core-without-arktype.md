---
'@jfdevelops/react-layout': minor
---

Core no longer depends on arktype. Its error contexts, `children` shorthand, component slots and resource checks use the library's built-in validators, which removes about 48 KB (gzipped) from a production bundle. Messages for these checks now read like `Expected a ReactNode` or `Expected one of users, posts`. To keep using ArkType schemas, install `arktype` and `@jfdevelops/react-layout-adapter-arktype` yourself.

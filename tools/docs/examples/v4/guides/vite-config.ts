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

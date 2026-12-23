import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

export default defineConfig({
  resolve: {
    alias: {
      '@jfdevelops/react-layout-adapters': fileURLToPath(
        new URL('./src/index.ts', import.meta.url),
      ),
      '@jfdevelops/react-layout-validator': fileURLToPath(
        new URL('../validators/src/index.ts', import.meta.url),
      ),
    },
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
});

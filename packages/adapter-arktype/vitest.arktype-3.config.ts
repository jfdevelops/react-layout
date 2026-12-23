import { mergeConfig } from 'vitest/config';
import base from '../adapters/vite.config';

// Runs the same tests against the newest supported ArkType major.
export default mergeConfig(base, {
  resolve: {
    alias: {
      arktype: 'arktype-3',
    },
  },
});

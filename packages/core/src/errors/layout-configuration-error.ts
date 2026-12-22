import type { StandardSchemaV1 } from '@jfdevelops/react-layout-validator';
import { createReactLayoutError } from './react-layout-error';

export type LayoutConfigurationErrorContext = {
  message: string;
  scope: string;
};

const context: StandardSchemaV1<string, LayoutConfigurationErrorContext> = {
  '~standard': {
    version: 1,
    vendor: 'react-layout',
    validate: (message) =>
      typeof message === 'string'
        ? {
            value: {
              message,
              scope: 'configuration',
            },
          }
        : {
            issues: [
              {
                message: 'Expected a string',
              },
            ],
          },
  },
};

/** Thrown when a layout or resource configuration cannot be used. */
export class LayoutConfigurationError extends createReactLayoutError({
  code: 'layoutConfiguration',
  scope: 'configuration',
})
  .defineContext(context)
  .implement(({ context }) => context.message) {}

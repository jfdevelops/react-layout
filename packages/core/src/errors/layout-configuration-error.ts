import { createReactLayoutError } from './react-layout-error';

export type LayoutConfigurationErrorContext = {
  message: string;
  scope: string;
};

function parseContext(message: string): LayoutConfigurationErrorContext {
  if (typeof message !== 'string') {
    throw new TypeError('Invalid error context: Expected a string');
  }

  return {
    message,
    scope: 'configuration',
  };
}

/** Thrown when a layout or resource configuration cannot be used. */
export class LayoutConfigurationError extends createReactLayoutError({
  code: 'layoutConfiguration',
  scope: 'configuration',
})
  .defineContext(parseContext)
  .implement(({ context }) => context.message) {}

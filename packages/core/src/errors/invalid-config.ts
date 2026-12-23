import {
  builtIn,
  type PropValidatorSchema,
} from '@jfdevelops/react-layout-validator';
import { createReactLayoutError } from './react-layout-error';

export type InvalidConfigContext = {
  config?: unknown;
  reason: string;
  scope: 'config';
};

// An inferred `unknown` field is always required, so the type is written out.
const context = builtIn.object({
  config: builtIn.unknown,
  reason: builtIn.string,
  scope: builtIn.literal('config'),
}) as PropValidatorSchema<InvalidConfigContext>;

/** Thrown when a React Layout configuration is invalid. */
export class InvalidConfigError extends createReactLayoutError({
  code: 'invalidConfig',
  scope: 'config',
})
  .defineContext(context)
  .implement(
    ({ context, scope }) =>
      `[${scope}]: The layout configuration is invalid: ${context.reason}`,
  ) {}

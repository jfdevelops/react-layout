import { builtIn } from '@jfdevelops/react-layout-validator';
import { createReactLayoutError } from './react-layout-error';

const context = builtIn.object({
  part: builtIn.string,
  expectedType: builtIn.literal('string', 'number'),
  receivedType: builtIn.string,
  scope: builtIn.literal('namingPart'),
});

export type InvalidPartTypeContext = typeof context.infer;

/**
 * Thrown when a supplied naming part does not match its declared value kind.
 */
export class InvalidPartTypeError extends createReactLayoutError({
  code: 'invalidPartType',
  scope: 'namingPart',
})
  .defineContext(context)
  .implement(
    ({ context, scope }) =>
      `[${scope}]: Naming part ${JSON.stringify(context.part)} must be a ${
        context.expectedType
      }; received ${context.receivedType}.`,
  ) {}

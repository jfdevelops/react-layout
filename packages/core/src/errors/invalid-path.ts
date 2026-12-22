import { builtIn } from '@jfdevelops/react-layout-validator';
import { createReactLayoutError } from './react-layout-error';

const context = builtIn.object({
  path: builtIn.unknown,
  reason: builtIn.string.optional(),
  scope: builtIn.literal('path'),
  validPaths: builtIn.array(builtIn.string).optional(),
});

export type InvalidPathContext = typeof context.infer;

/** Thrown when a requested layout path is invalid or unavailable. */
export class InvalidPathError extends createReactLayoutError({
  code: 'invalidPath',
  scope: 'path',
})
  .defineContext(context)
  .implement(({ context, scope }) => {
    const quotedPath =
      JSON.stringify(context.path) ?? `"${String(context.path)}"`;
    const reasonMessage = context.reason ? ` ${context.reason}` : '';
    const validPathsMessage =
      context.validPaths && context.validPaths.length > 0
        ? ` Available paths are ${new Intl.ListFormat('en', {
            style: 'long',
            type: 'disjunction',
          }).format(context.validPaths)}.`
        : '';

    return `[${scope}]: Path ${quotedPath} is not available.${reasonMessage}${validPathsMessage}`;
  }) {}

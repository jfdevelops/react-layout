import { createAdapter } from '@jfdevelops/react-layout-adapters';
import {
  builtIn,
  type StandardSchemaV1,
} from '@jfdevelops/react-layout-validator';
import type { ReactNode } from 'react';

/** The schema behind the `children: 'required'` shorthand. */
export type RequiredChildren = StandardSchemaV1<
  Exclude<ReactNode, undefined>,
  Exclude<ReactNode, undefined>
>;

/** A children slot that may be omitted. */
export type OptionalChildren = StandardSchemaV1<ReactNode, ReactNode>;

/** Publishes the TypeScript type devtools display for a schema. */
function describe<Schema extends object>(schema: Schema, expression: string) {
  return Object.assign(schema, {
    expression,
  });
}

function refine<Value>(
  check: (value: unknown) => value is Value,
  expression: string,
) {
  const schema: StandardSchemaV1<Value, Value> = {
    '~standard': {
      version: 1,
      vendor: 'react-layout',
      validate: (value) =>
        check(value)
          ? {
              value,
            }
          : {
              issues: [
                {
                  message: `Expected a ${expression}`,
                },
              ],
            },
    },
  };

  return describe(schema, expression);
}

const { reactNode } = createAdapter({
  node: (check) => refine(check, 'ReactNode'),
  element: (check) => refine(check, 'ReactElement'),
});

export const requiredChildren: RequiredChildren = reactNode();

/**
 * Allows omitted values while preserving the schema's defaults and symbol metadata.
 */
export function optionalDefinition<Definition extends StandardSchemaV1>(
  definition: Definition,
): StandardSchemaV1<
  StandardSchemaV1.InferInput<Definition> | undefined,
  StandardSchemaV1.InferOutput<Definition> | undefined
> &
  Pick<Definition, Extract<keyof Definition, symbol>> {
  const standard = definition['~standard'];

  const wrapped: StandardSchemaV1 = {
    '~standard': {
      version: 1,
      vendor: standard.vendor,
      validate(value) {
        const result = standard.validate(value);

        return value === undefined &&
          !(result instanceof Promise) &&
          result.issues
          ? {
              value: undefined,
            }
          : result;
      },
    },
  };

  for (const symbol of Object.getOwnPropertySymbols(definition)) {
    Object.defineProperty(
      wrapped,
      symbol,
      Object.getOwnPropertyDescriptor(definition, symbol)!,
    );
  }

  return wrapped as StandardSchemaV1<
    StandardSchemaV1.InferInput<Definition> | undefined,
    StandardSchemaV1.InferOutput<Definition> | undefined
  > &
    Pick<Definition, Extract<keyof Definition, symbol>>;
}

export const optionalChildren: OptionalChildren =
  optionalDefinition(requiredChildren);

/** Whether a schema accepts a missing value. */
export function acceptsUndefined(definition: StandardSchemaV1) {
  const result = definition['~standard'].validate(undefined);

  if (result instanceof Promise) {
    void result.catch(() => {});

    return false;
  }

  return !result.issues;
}

/**
 * Validates an object whose keys are declared by separate schemas. Undeclared
 * keys pass through unchanged.
 */
export function objectDefinition(
  definitions: Record<string, StandardSchemaV1>,
): StandardSchemaV1<Record<string, unknown>, Record<string, unknown>> {
  return {
    '~standard': {
      version: 1,
      vendor: 'react-layout',
      validate(value) {
        if (
          value === null ||
          typeof value !== 'object' ||
          Array.isArray(value)
        ) {
          return {
            issues: [
              {
                message: 'Expected an object',
              },
            ],
          };
        }
        const input = value as Record<string, unknown>;
        const output = {
          ...input,
        };
        const issues: StandardSchemaV1.Issue[] = [];

        for (const key of Object.keys(definitions)) {
          const result = definitions[key]!['~standard'].validate(input[key]);

          if (result instanceof Promise) {
            void result.catch(() => {});
            throw new TypeError(
              'React Layout schemas must validate synchronously.',
            );
          }
          if (result.issues) {
            issues.push(
              ...result.issues.map((issue) => ({
                ...issue,
                path: [key, ...(issue.path ?? [])],
              })),
            );
          } else if (key in input || result.value !== undefined) {
            output[key] = result.value;
          }
        }

        return issues.length > 0
          ? {
              issues,
            }
          : {
              value: output,
            };
      },
    },
  };
}

/**
 * A definition for one fixed value. A missing value resolves to that value, so
 * including the definition supplies it without the caller passing anything.
 */
export function literalDefinition<const Value extends string>(
  value: Value,
): StandardSchemaV1<Value | undefined, Value> {
  const standard = builtIn.literal(value)['~standard'];

  return {
    '~standard': {
      version: 1,
      vendor: standard.vendor,
      validate: (input) =>
        input === undefined
          ? {
              value,
            }
          : standard.validate(input),
    },
  };
}

/** A definition that accepts any one of the given values. */
export function enumDefinition<const Values extends ReadonlyArray<string>>(
  values: Values,
): StandardSchemaV1<Values[number], Values[number]> {
  return describe(
    builtIn.literal(...values),
    values.map((value) => JSON.stringify(value)).join(' | '),
  );
}

/**
 * Resolves `options` declared as a function of the bound resources and the
 * component name. Schemas and maps of schemas are returned unchanged.
 */
export function resolveOptionDefinitions<Options>(
  options: Options,
  resourceKeys: ReadonlyArray<string>,
  name: string,
): Exclude<Options, (...args: never[]) => unknown> {
  return (
    typeof options === 'function' && !('~standard' in options)
      ? options({
          resource: enumDefinition(resourceKeys),
          name: literalDefinition(name),
        })
      : options
  ) as Exclude<Options, (...args: never[]) => unknown>;
}

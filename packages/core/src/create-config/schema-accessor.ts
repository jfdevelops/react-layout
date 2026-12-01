import { capitalize } from '@jfdevelops/react-layout-internals';
import type { CustomPropsObject } from '../custom-props';
import type { StandardSchemaV1 } from '@jfdevelops/react-layout-validator';
import { isStandardSchema } from '@jfdevelops/react-layout-validator';
import {
  collectComposablePresetEntries,
  createLayoutComposableFactory,
} from '@jfdevelops/react-layout-composables';
import { normalizeCustomProps } from '../custom-props';
import {
  optionalDefinition,
  resolveOptionDefinitions,
} from '../built-in-props';
import { fieldDefinitions } from '../schema-fields';
import { LayoutConfigurationError } from '../errors';
import {
  normalizeResourceDefinitions,
  type ResourceDefinition,
} from '../resource';
import type { InPropsObject, PropsContract } from '../props';
import { getIncludedPropBehavior } from '../props';
import type { LayoutComposablesDefinition } from './render-state';
import type { ComposableComponents } from '@jfdevelops/react-layout-composables';

/** Reads schema definitions and selects subsets without resolving prop values. */
export type SchemaAccessor<Definitions extends object> = {
  /**
   * Returns the schema definitions.
   */
  (): Definitions;
  /**
   * Returns the schema definitions, optionally transforming the result.
   */
  raw(): Definitions;
  raw<Result>(select: (definitions: Definitions) => Result): Result;
  /**
   * Selects named schemas while preserving their exact types.
   */
  pick<const Keys extends readonly (keyof Definitions & string)[]>(
    ...keys: Keys
  ): SchemaAccessor<Pick<Definitions, Keys[number]>>;
};

/** Schema definitions selected by an include contract, with custom props taking precedence. */
export type EffectivePropDefinitions<Available, Include, Custom> = Omit<
  {
    [Key in keyof Include & keyof Available]: Include[Key] extends
      | 'optional'
      | { required: false }
      ? Available[Key] extends StandardSchemaV1
        ? StandardSchemaV1<
            StandardSchemaV1.InferInput<Available[Key]> | undefined,
            StandardSchemaV1.InferOutput<Available[Key]> | undefined
          >
        : Available[Key]
      : Available[Key];
  },
  keyof Custom
> &
  Custom;

/** @internal Creates a lazy accessor so unused metadata never invokes callbacks. */
export function createSchemaAccessor<Definitions extends object>(
  read: () => Definitions,
): SchemaAccessor<Definitions> {
  const accessor = (() => read()) as SchemaAccessor<Definitions>;
  accessor.raw = ((select?: (definitions: Definitions) => unknown) => {
    const definitions = read();

    return select ? select(definitions) : definitions;
  }) as SchemaAccessor<Definitions>['raw'];
  accessor.pick = (...keys) =>
    createSchemaAccessor(() => {
      const definitions = read();

      return Object.fromEntries(
        keys.map((key) => [key, definitions[key]]),
      ) as Pick<Definitions, (typeof keys)[number]>;
    });

  return accessor;
}

/** @internal Reads schemas exposed by an option map, callback, or inspectable object schema. */
export function readOptionDefinitions(
  options: unknown,
  resources: readonly ResourceDefinition[],
  name: string,
): InPropsObject {
  const keys = normalizeResourceDefinitions(resources).map(
    ({ value }) => value,
  );
  const resolved = resolveOptionDefinitions(options, keys, name);

  if (!isStandardSchema(resolved)) {
    return (resolved ?? {}) as InPropsObject;
  }

  const fields = fieldDefinitions(resolved);

  if (!fields) {
    throw new LayoutConfigurationError(
      'Cannot enumerate this option schema. Use a map of prop schemas for schema accessors and include: "all".',
    );
  }

  return fields;
}

/** @internal Collects preset schemas without rendering the composables. */
export function readPresetDefinitions(
  resources: readonly ResourceDefinition[],
  name: string,
  composables?: LayoutComposablesDefinition<
    readonly ResourceDefinition[],
    ComposableComponents
  >,
): InPropsObject {
  if (!composables) {
    return {};
  }

  const resource = normalizeResourceDefinitions(resources)[0]?.value ?? '';
  const create = createLayoutComposableFactory({
    resource,
    name,
    capitalize,
  });
  const components = composables(create, {});

  return Object.assign(
    {},
    ...collectComposablePresetEntries(components).map(({ props }) => props),
  );
}

/** @internal Resolves selected and custom schemas using the same precedence as rendering. */
export function readPropDefinitions(
  available: InPropsObject,
  props?: PropsContract,
): InPropsObject {
  const selected = Object.fromEntries(
    Object.entries(props?.include ?? {}).map(([key, behavior]) => {
      const definition = available[key];
      const optional =
        behavior === 'optional' ||
        getIncludedPropBehavior(behavior)?.visibility === 'optional';

      return [
        key,
        optional && isStandardSchema(definition)
          ? optionalDefinition(definition)
          : definition,
      ];
    }),
  );

  return {
    ...selected,
    ...normalizeCustomProps((props?.custom ?? {}) as CustomPropsObject),
  };
}

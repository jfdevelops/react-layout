import {
  requiredChildren,
  optionalChildren,
  type RequiredChildren,
  type OptionalChildren,
} from './built-in-props';
import {
  type PropDefinition,
  type PropDefinitions,
  type PropValidationContext,
  isComponentSlot,
  validateProps,
  type ResolveProps,
  type ResolvePropsAsDefined,
  type ResolveInputProps,
  type ResolveInputPropsAsDefined,
} from '@jfdevelops/react-layout-validator';
import type {
  CustomPropsObject,
  WithChildren,
} from '@jfdevelops/react-layout-composables';
import { LayoutConfigurationError } from './errors';
import { capitalize } from '@jfdevelops/react-layout-internals';

/** Creates a validator for custom props whose definitions are fixed. */
export function createCustomPropsValidator(definitions: PropDefinitions) {
  const suppliedDefinitions = Object.fromEntries(
    Object.entries(definitions).map(([key, definition]) => [
      isComponentSlot(definition) ? capitalize(key) : key,
      definition,
    ]),
  );

  return function validateCustomProps<Props extends object>(
    props: Props,
    context?: PropValidationContext,
  ) {
    return validateProps(suppliedDefinitions, props, context);
  };
}

// One definition of the custom props object, shared with defined composables.
export type {
  ChildrenRequirement,
  CustomPropsInput,
  CustomPropsObject,
} from '@jfdevelops/react-layout-composables';

export type NormalizedCustomProps<Props extends CustomPropsObject> = {
  [Key in keyof Props]: Props[Key] extends PropDefinition
    ? Props[Key]
    : Key extends 'children'
      ? RequiredChildren
      : never;
} & ('children' extends keyof Props ? {} : { children: OptionalChildren });

export type ResolveRenderProps<Props extends CustomPropsObject> = WithChildren<
  ResolveProps<NormalizedCustomProps<Props>>
>;
export type ResolveCallProps<Props extends CustomPropsObject> = WithChildren<
  ResolveInputProps<NormalizedCustomProps<Props>>
>;
export type ResolveCallPropsAsDefined<Props extends CustomPropsObject> =
  WithChildren<ResolveInputPropsAsDefined<NormalizedCustomProps<Props>>>;
export type ResolveRenderPropsAsDefined<Props extends CustomPropsObject> =
  WithChildren<ResolvePropsAsDefined<NormalizedCustomProps<Props>>>;

export function normalizeCustomProps<Props extends CustomPropsObject>(
  props: Props,
) {
  return {
    children: optionalChildren,
    ...Object.fromEntries(
      Object.entries(props).map(([key, definition]) => {
        if (typeof definition !== 'string') {
          return [key, definition];
        }
        if (key !== 'children' || definition !== 'required') {
          throw new LayoutConfigurationError(
            'Only custom.children accepts the required shorthand.',
          );
        }

        return [key, requiredChildren];
      }),
    ),
  } as NormalizedCustomProps<Props>;
}

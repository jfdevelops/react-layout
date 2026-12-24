import { getRawSchemaInputs } from './for-resources/create-for-resources';
import {
  createResourceLayoutBuilder,
  type DefineResourceLayoutConfigFn,
} from './layout-builder';
import {
  createSharedLayoutContext,
  type ResolvedLayoutContextOptions,
} from './shared-context';
import {
  declaredStatePropsSymbol,
  mergeRenderStateProps,
} from './render-state';
import {
  createLayoutResourcesAccessor,
  type LayoutResourcesAccessor,
} from './resource-accessor';
export type {
  LayoutResourcesAccessor,
  ResourceSelection,
} from './resource-accessor';
import {
  optionDefinitions,
  schemaOptionDefinitions,
  withValidatedFields,
  validateOptionSchema,
  type OptionSchema,
} from '../option-schema';
import {
  normalizeCustomProps,
  createCustomPropsValidator,
  type CustomPropsInput,
  type NormalizedCustomProps,
  type CustomPropsObject,
  type ResolveRenderProps,
  type ResolveCallProps,
} from '../custom-props';
import {
  optionalChildren,
  optionalDefinition,
  resolveOptionDefinitions,
} from '../built-in-props';
import {
  RenderStateNameContext,
  ReferencedRenderStateContext,
  RenderStateFallback,
} from './render-state-context';
import type { OptionalStateChildren } from './render-state';
import { LazyBoundary } from '../lazy/lazy-boundary';
import {
  lazyErrorReporterSymbol,
  type LazyErrorReporter,
} from '../lazy/error-reporter';
import {
  callRenderErrorHandler,
  renderErrorHandlerSymbol,
  type RenderErrorHandler,
} from './render-error-handler';
import { isLazyResourceError } from '../errors/lazy-resource-error';
import {
  createErrorStateResolver,
  type ErrorStateOptions,
} from './error-states';
import { LazyFallbackPropsContext } from '../lazy/fallback-props';
import {
  lazyDefaultsSymbol,
  lazyStatesSymbol,
  type LazyResourceStates,
} from '../lazy/types';
import {
  stateReferenceSource,
  type StateComposableSource,
} from './state-composable';
import type {
  LayoutNameInput,
  LayoutNameCallback,
  LayoutNameResolver,
  ResolvedLayoutName,
} from './layout-name';
import { mergeLayoutProps } from './merge-layout-props';
import { warnConflictingOptionDefinitions } from './preset-definitions';
import { createPreviewComponent } from './preview';
import {
  getLayoutDebug,
  layoutDebug,
  layoutPreviewFixtures,
  inspectionId,
} from '@jfdevelops/react-layout-devtools-core';
import {
  inspectDefinition,
  markInspectionRoots,
  trackComposable,
  type ActiveInspection,
} from './inspection';
import {
  Component as ReactComponent,
  type ErrorInfo,
  lazy,
  createContext,
  type JSX,
  type ReactNode,
  Suspense,
  useContext,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type ComposablePresetProps,
  type ComposableComponents,
  type ComposableNameContext,
  type ComposableResourceLayout,
  type CreateLayoutComposable,
  collectComposablePresetEntries,
  LayoutComposablePresetProvider,
  MakeComposable,
  makeComposable,
  MakeComposableOptions,
  RequiredPresetLayoutProps,
  resolveLayoutComposables,
} from '@jfdevelops/react-layout-composables';
import {
  LayoutConfigurationError,
  MissingResourceProviderError,
  ResourceModuleLoadError,
  ResourceRenderError,
  LazyResourceStateNotFoundError,
} from '../errors';
import {
  type PropDefinition,
  type ResolveProps,
  type ResolveInputProps,
  resolvePropDefinitionValues,
  validateProps,
  attachComponentPropDefinitions,
  componentPropDefinitionsSymbol,
  isComponentSlot,
  isStandardSchema,
  PropError,
} from '@jfdevelops/react-layout-validator';
import {
  IncludedProps,
  IncludedComponentPropDefinitions,
  type IncludedPropVisibility,
  type NormalizedIncludedPropBehavior,
  getIncludedPropBehavior,
  InferredInProps,
  InPropsDefinition,
  InPropsObject,
  LayoutRenderProps,
  MergedLayoutInProps,
  ResolvedIncludedComponentProps,
  ResolvedIncludedConfigProps,
  ResolvedIncludedProps,
  type LayoutIncludeProps,
  type PropsContract,
  type RenderDefinition,
  type TypedPropsContract,
} from '../props';
import {
  normalizeResources,
  defineResources,
  toResourceEnum,
  type LayoutResourceKey,
  type NormalizedResourceDefinitions,
  type ResourceDefinition,
  type NonEmptyResources,
} from '../resource';
import {
  BaseComponent,
  functionalUpdate,
  pick,
  Show,
  ShowCallable,
  Updater,
} from '../utils';
import { capitalize } from '@jfdevelops/react-layout-internals';
import { InvalidConfigError } from '../errors';
import { isResourceConfigComponentKey } from './component-keys';
import {
  type CreateResourceConfigFn,
  createResourceConfig,
} from './get-component';
import type { AssertUnreservedResources } from './types';
import {
  createResourceLinksFn,
  type CreateResourceLinksFn,
} from './create-resource-links';
import {
  createForResource,
  type CreateLayoutForResource,
  type CreateResourceLayoutOptions,
  type CreateResourceLayoutOptionsBase,
} from './for-resource';
import {
  createForResources,
  type CreateResourceLayoutForResourcesFn,
} from './for-resources';
import {
  type ResourceLayoutShellPublisher,
  ResourceLayoutShellPublisherContext,
  useResourceLayoutShellPublisher,
} from './shell-context';
import {
  type AnyRenderStateDefinition,
  type RenderStateName,
  type RenderStateReferences,
  deferredRenderStateSymbol,
  definedResourceLayoutComponentSymbol,
  isDeferredRenderState,
  isLazyRenderState,
  lazyLoaderSymbol,
  lazyOptionsSymbol,
  lazyInspectionSymbol,
} from './render-state';
import {
  createStateReferences,
  StateComposableContext,
  type RenderStateScope,
} from './state-composable';

export type { LayoutIncludeProps };

export type LayoutProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
> = TypedPropsContract<
  LayoutIncludeProps<Resources, Options, Composables> & IncludeProps,
  CustomProps
>;

/**
 * Context fields shared by layout and shell render callbacks.
 */
interface RenderContextBase<
  Composables extends ComposableComponents,
  SharedContext = undefined,
> {
  /**
   * The shared value produced by the owning shell context.
   */
  context: SharedContext;
  /**
   * The composables defined for this layout, bound to its resource and name.
   */
  composables: LayoutRenderComposables<Composables>;
  /**
   * The resolved option values available to this definition.
   */
  inProps: Record<string, unknown>;
  /**
   * The resolved component name.
   */
  name: string;
}

interface LayoutRenderContext<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Composables extends ComposableComponents,
  States extends string = import('./render-state').BuiltinRenderStateName,
  SharedContext = undefined,
> extends RenderContextBase<Composables, SharedContext> {
  /**
   * The render state this callback is rendering.
   */
  state: States;
  /**
   * Accessor for the resources bound to this definition. Read `resources.current`
   * for the resource this instance renders, call `resources()` for normalized
   * definitions, `resources.raw()` for the original value, use
   * `resources.pick(...)` / `resources.omit(...)` to filter, or
   * `resources.isResource(...)` to narrow an unknown value.
   */
  resources: LayoutRenderResourcesAccessor<Resources>;
  /**
   * Retries the active lazy state when the current Error state was automatic.
   */
  retry?: () => void;
}

type RenderStateBoundaryProps = {
  children: ReactNode;
  fallback: (error: unknown, retry: () => void) => ReactNode;
  /** The state the fallback renders. */
  state: string;
  rethrow?: (error: unknown) => boolean;
  onRetry?: () => void;
  onCatch: (error: unknown, info: ErrorInfo) => void;
};

const RenderStateRetryContext = createContext<(() => void) | undefined>(
  undefined,
);

/** Calls an error state's render as a component, so it can use hooks. */
function ErrorStateContent({
  render,
}: {
  render: (retry: (() => void) | undefined) => ReactNode;
}) {
  return render(useContext(RenderStateRetryContext));
}

class RenderStateBoundary extends ReactComponent<
  RenderStateBoundaryProps,
  { error?: unknown }
> {
  state: { error?: unknown } = {};

  static getDerivedStateFromError(error: unknown) {
    return {
      error,
    };
  }

  componentDidCatch(error: unknown, info: ErrorInfo) {
    this.props.onCatch(error, info);
  }

  retry = () => {
    this.props.onRetry?.();

    this.setState({
      error: undefined,
    });
  };

  render() {
    if (this.state.error !== undefined) {
      // Thrown while rendering, so this boundary never reports it.
      if (this.props.rethrow?.(this.state.error)) {
        throw this.state.error;
      }

      return (
        <RenderStateFallback state={this.props.state}>
          {this.props.fallback(this.state.error, this.retry)}
        </RenderStateFallback>
      );
    }

    return this.props.children;
  }
}

function toResourceStateError(resource: string, state: string, error: unknown) {
  return error instanceof ResourceModuleLoadError ||
    error instanceof ResourceRenderError
    ? error
    : new ResourceRenderError(resource, state, error);
}

/**
 * Render-scoped {@link LayoutResourcesAccessor}, extended with `current` — the
 * resource key the layout instance is rendering for.
 */
export type LayoutRenderResourcesAccessor<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = LayoutResourcesAccessor<Resources> & {
  /**
   * The resource this layout instance is rendering for.
   */
  readonly current: LayoutResourceKey<Resources>;
};

function createLayoutRenderResourcesAccessor<
  Resources extends ReadonlyArray<ResourceDefinition>,
>(
  resources: Resources,
  current: LayoutResourceKey<Resources>,
): LayoutRenderResourcesAccessor<Resources> {
  return Object.assign(createLayoutResourcesAccessor(resources), {
    current,
  });
}

type LayoutRenderComposables<Composables extends ComposableComponents> = [
  keyof Composables,
] extends [never]
  ? undefined
  : Composables;

type SplitLayoutInPropDefinition<
  Props extends InPropsObject = {},
  Content = unknown,
> = {
  props?: Props;
  render: ((props: ResolveRenderProps<Props>) => Content) | Content;
};

function isSplitLayoutInPropDefinition(
  value: unknown,
): value is SplitLayoutInPropDefinition {
  return (
    value !== null &&
    typeof value === 'object' &&
    'render' in value &&
    (value as { render?: unknown }).render !== undefined
  );
}

/**
 * The name a prop is supplied and rendered under. A component slot declared as
 * `actions` is passed and rendered as `Actions`.
 */
function suppliedPropKey(key: string, definition: unknown) {
  return isComponentSlot(definition) ? capitalize(key) : key;
}

/** Whether a prop was supplied under its supplied name or its declared name. */
function hasSuppliedProp(source: object, key: string, suppliedKey: string) {
  return Object.hasOwn(source, suppliedKey) || Object.hasOwn(source, key);
}

/**
 * Reads a prop by its supplied name, falling back to the declared name that
 * `createComponent` forwards slots under.
 */
function readSuppliedProp(
  source: Record<string, unknown> | undefined,
  key: string,
  suppliedKey: string,
) {
  if (!source) {
    return undefined;
  }

  return suppliedKey in source ? source[suppliedKey] : source[key];
}

function isIncludedPropRequired(value: unknown) {
  return (
    value === true ||
    value === 'required' ||
    getIncludedPropBehavior(value)?.visibility === 'required'
  );
}

function allowsConfigPassthrough(value: unknown) {
  const behavior = getIncludedPropBehavior(value);

  if (!behavior) {
    return true;
  }

  if (behavior.passthrough === 'config') {
    return true;
  }

  // optional + component passthrough still accepts create-time defaults
  return (
    behavior.passthrough === 'component' && behavior.visibility === 'optional'
  );
}

function allowsComponentPassthrough(value: unknown) {
  const behavior = getIncludedPropBehavior(value);

  return behavior ? behavior.passthrough === 'component' : value === 'optional';
}

function splitLayoutInProps(inProps: Record<string, unknown>) {
  const resolvedInProps: Record<string, PropDefinition> = {};
  const splitInProps: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(inProps)) {
    if (isStandardSchema(value)) {
      resolvedInProps[key] = value;

      continue;
    }

    if (isSplitLayoutInPropDefinition(value)) {
      splitInProps[key] = value.render;

      if (value.props && typeof value.props === 'object') {
        Object.assign(resolvedInProps, value.props);
      }
    }
  }

  return {
    resolvedInProps,
    splitInProps,
  };
}

function resolveLayoutOptionDefaults(
  defaults: Record<string, unknown>,
  options: Record<string, unknown>,
) {
  const resolved = {
    ...options,
  };

  for (const [key, defaultValue] of Object.entries(defaults)) {
    if (key in options) {
      if (typeof defaultValue === 'function') {
        resolved[key] = options[key];
      } else {
        resolved[key] = functionalUpdate(
          defaultValue,
          options[key] as Updater<unknown>,
        );
      }
    }
  }

  return resolved;
}

/**
 * The `layout` block of a {@link defineResourceLayout} call: the props, the
 * composable map, and the render for a per-resource page component.
 *
 * Extracted so {@link defineResourceLayout.withLayout} can reuse the exact same
 * shape while making `render` optional (see {@link ShellLayoutDefinition}).
 */
export type LayoutRenderFunction<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
  States extends string = import('./render-state').BuiltinRenderStateName,
  SharedContext = undefined,
> = (
  props: LayoutRenderProps<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >,
  context: LayoutRenderContext<Resources, Composables, States, SharedContext>,
) => JSX.Element;

type RenderStateComposables<Input> = Input extends {
  composables?: (
    ...arguments_: any[]
  ) => infer Composables extends ComposableComponents;
}
  ? Composables
  : {};

type ContextualRenderStateIncludeProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
> =
  RenderStateIncludeProps<Input> extends LayoutIncludeProps<
    Resources,
    Options,
    Composables
  >
    ? RenderStateIncludeProps<Input>
    : LayoutIncludeProps<Resources, Options, Composables>;

type ValidRenderStateIncludes<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
> = {
  [
    Key in keyof RenderStateIncludeProps<Input>
  ]: Key extends keyof LayoutIncludeProps<Resources, Options, Composables>
    ? RenderStateIncludeProps<Input>[Key]
    : never;
};

type ContextualStateRenderFunction<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
  States extends string = import('./render-state').BuiltinRenderStateName,
  SharedContext = undefined,
> = LayoutRenderFunction<
  Resources,
  Options,
  Composables & RenderStateComposables<Input>,
  ContextualRenderStateIncludeProps<
    Resources,
    Options,
    Composables & RenderStateComposables<Input>,
    Input
  >,
  RenderStateCustomProps<Input>,
  States,
  SharedContext
>;

type ContextualStateLayoutProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
> = LayoutProps<
  Resources,
  Options,
  Composables & RenderStateComposables<Input>,
  ContextualRenderStateIncludeProps<
    Resources,
    Options,
    Composables & RenderStateComposables<Input>,
    Input
  >,
  RenderStateCustomProps<Input>
> & {
  include?: ValidRenderStateIncludes<
    Resources,
    Options,
    Composables & RenderStateComposables<Input>,
    Input
  >;
};

type RenderStateConfiguration<Input> = Pick<
  Input,
  keyof Input & ('props' | 'composables' | 'state')
>;

type ContextualLayoutRenderState<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
  States,
  BaseInclude extends LayoutIncludeProps<Resources, Options, Composables> = {},
  BaseCustom extends CustomPropsObject = {},
  SharedContext = undefined,
> =
  | LayoutRenderFunction<
      Resources,
      Options,
      Composables,
      BaseInclude,
      BaseCustom,
      keyof States & string,
      SharedContext
    >
  | CreatedRenderState
  | (RenderStateConfiguration<Input> & {
      props?: ContextualStateLayoutProps<
        Resources,
        Options,
        Composables,
        Input
      >;
      composables?: (
        create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
        states: RenderStateReferences<Resources, Options, Composables, States>,
      ) => ComposableComponents;
      render: ContextualStateRenderFunction<
        Resources,
        Options,
        Composables,
        PlainStateWithDefaults<Input, BaseInclude, BaseCustom>,
        keyof States & string,
        SharedContext
      >;
      state?: RenderStateName;
    });

type ContextualLayoutRenderStates<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  States,
  BaseInclude extends LayoutIncludeProps<Resources, Options, Composables> = {},
  BaseCustom extends CustomPropsObject = {},
  SharedContext = undefined,
> = {
  [State in keyof States]: ContextualLayoutRenderState<
    Resources,
    Options,
    Composables,
    States[State],
    States,
    BaseInclude,
    BaseCustom,
    SharedContext
  >;
} & { default: unknown };

/**
 * Contextual shape applied to each inline `layout.render` entry. It prevents
 * callback parameters from falling back to implicit `any` and exposes both
 * layout-level and state-local composables through the render context.
 */
export type ContextualInlineRenderState<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  LayoutComposables extends ComposableComponents,
  SharedContext = undefined,
> =
  | LayoutRenderFunction<
      Resources,
      Options,
      LayoutComposables,
      {},
      {},
      RenderStateName,
      SharedContext
    >
  | {
      props?: {
        include?: LayoutIncludeProps<
          Resources,
          Options,
          LayoutComposables & ComposableComponents
        >;
        custom?: CustomPropsObject;
      };
      composables?: (
        create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
      ) => ComposableComponents;
      render: LayoutRenderFunction<
        Resources,
        Options,
        LayoutComposables & ComposableComponents,
        LayoutIncludeProps<
          Resources,
          Options,
          LayoutComposables & ComposableComponents
        >,
        Record<string, any>,
        RenderStateName,
        SharedContext
      >;
      state?: string;
    };

/**
 * Requires a `default` inline state while allowing named built-in or custom
 * states to share the same contextual callback typing.
 */
export type ContextualInlineRenderStates<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  LayoutComposables extends ComposableComponents,
  SharedContext = undefined,
> = {
  [State in RenderStateName]?:
    | ContextualInlineRenderState<
        Resources,
        Options,
        LayoutComposables,
        SharedContext
      >
    | CreatedRenderState
    | (AnyRenderStateDefinition & { state: RenderStateName });
} & {
  default:
    | ContextualInlineRenderState<
        Resources,
        Options,
        LayoutComposables,
        SharedContext
      >
    | CreatedRenderState
    | (AnyRenderStateDefinition & { state: RenderStateName });
};

/** An inline state with independently inferred props and composables. */
export interface TypedInlineRenderState<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  LayoutComposables extends ComposableComponents,
  StateComposables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    LayoutComposables & StateComposables
  >,
  CustomProps extends CustomPropsObject,
> extends RenderDefinition<
  TypedPropsContract<IncludeProps, CustomProps>,
  (
    create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
  ) => StateComposables,
  LayoutRenderFunction<
    Resources,
    Options,
    LayoutComposables & StateComposables,
    IncludeProps,
    CustomProps
  >
> {
  state?: string;
}

type CreatedRenderState =
  | import('./render-state').CreatedRenderStateInput
  | import('./render-state').DeferredRenderState<AnyRenderStateDefinition>
  | import('./render-state').LazyRenderState<AnyRenderStateDefinition>;

/**
 * State-map helper inferred from the complete render object, including custom
 * states. Built-in states use the same inference as every other key.
 */
export type TypedBuiltInRenderStates<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Render extends { default: unknown },
> = ContextualLayoutRenderStates<Resources, Options, Composables, Render>;

type LayoutRenderInput<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
> =
  | LayoutRenderFunction<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >
  | ContextualInlineRenderStates<Resources, Options, Composables>;

/**
 * A layout's `{ props?, composables?, render }` block. Composables are invoked
 * per layout instance with a scoped `create` that resolves composable `name`
 * callbacks using the layout's `resource` and `name`.
 */
export interface LayoutDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
> extends RenderDefinition<
  LayoutProps<Resources, Options, Composables, IncludeProps, CustomProps>,
  (
    create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
    states: {},
  ) => Composables,
  LayoutRenderInput<Resources, Options, Composables, IncludeProps, CustomProps>
> {}

/**
 * Resource scope shared by every resource-layout definition: the supported
 * resources, the options render states can include, and the namespace mode.
 */
export interface ResourceLayoutScope<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Namespace extends boolean = false,
> {
  /**
   * Default namespace mode for created layouts. Defaults to `false`.
   */
  namespace?: Namespace;
  /**
   * The resources supported by every layout created from this definition.
   * Nested sub-resource slugs that collide with config keys (`component`,
   * `detail`, `new`, …) are reserved.
   */
  resources: AssertUnreservedResources<Resources>;
  /**
   * Props that layouts and render states can opt into through `props.include`.
   */
  options?: Options;
}

/**
 * Base configuration shared by {@link CreateViewMapOptions} and
 * `CreateDefinedResourceLayoutOptions`: the resource scope plus the default
 * naming convention.
 */
export interface ResourceLayoutConfig<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Namespace extends boolean = false,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    LayoutNameInput<LayoutResourceKey<Resources>>,
> extends ResourceLayoutScope<Resources, Options, Namespace> {
  /**
   * Default naming convention for components created by this definition.
   * Explicit definition and component names override it.
   */
  name?: Naming;
}

/** Complete input accepted by the unbound `defineResourceLayout` API. */
export interface CreateViewMapOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  Render = LayoutDefinition<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >['render'],
  Namespace extends boolean = false,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    LayoutNameInput<LayoutResourceKey<Resources>>,
  SharedContext = undefined,
> extends ResourceLayoutConfig<Resources, Options, Namespace, Naming> {
  /**
   * The layout definition: its prop contract, composables, and renderer.
   */
  layout: Omit<
    LayoutDefinition<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >,
    'render'
  > & {
    render:
      | LayoutRenderFunction<
          Resources,
          Options,
          Composables,
          IncludeProps,
          CustomProps,
          RenderStateName,
          SharedContext
        >
      | (Render extends (...args: any[]) => any
          ? never
          : Render &
              ContextualInlineRenderStates<
                Resources,
                Options,
                Composables,
                SharedContext
              >);
  };
}

/**
 * Input for the callback shorthand of `layout.render`. Keeping the callback
 * concrete allows TypeScript to infer layout composables and included props
 * from their sibling definitions before contextually typing `render`.
 */
export type CreateViewMapFunctionRenderOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
  Namespace extends boolean = false,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    LayoutNameInput<LayoutResourceKey<Resources>>,
> = CreateViewMapOptions<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  LayoutRenderFunction<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >,
  Namespace,
  Naming
>;

/**
 * Resource-layout input that preserves the exact keys and definitions of an
 * object-form render-state map. Use `createRenderState` for scoped
 * `composables(create)` callbacks that need independent context inference.
 */
export interface CreateViewMapRenderStatesOptions<
  in out Resources extends ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources>,
  in out Composables extends ComposableComponents,
  in out IncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    Composables
  >,
  in out CustomProps extends CustomPropsObject,
  in out RenderStates extends { default: unknown } & Record<string, unknown>,
  out Namespace extends boolean = false,
  out Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    LayoutNameInput<LayoutResourceKey<Resources>>,
  in out SharedContext = undefined,
> extends ResourceLayoutConfig<Resources, Options, Namespace, Naming> {
  layout: Omit<
    LayoutDefinition<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >,
    'render' | 'composables'
  > & {
    composables?: (
      create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
      states: RenderStateReferences<Resources, Options, {}, RenderStates>,
    ) => Composables;
    render: RenderStates &
      ContextualLayoutRenderStates<
        Resources,
        Options,
        Composables,
        RenderStates,
        IncludeProps,
        CustomProps,
        SharedContext
      > &
      Partial<Record<RenderStateName, unknown>>;
  } & ErrorStateOptions<NoInfer<RenderStates>>;
}

/**
 * Object-form layout input that contextually types inline state callbacks.
 * Use {@link CreateViewMapRenderStatesOptions} when working with already
 * created state fragments instead.
 */
export interface CreateViewMapInlineRenderStatesOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
  Namespace extends boolean = false,
> extends ResourceLayoutConfig<Resources, Options, Namespace> {
  layout: Omit<
    LayoutDefinition<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >,
    'render'
  > & {
    render: ContextualInlineRenderStates<Resources, Options, Composables>;
  };
}

/** Input for independently inferred built-in render states. */
export type CreateViewMapBuiltInRenderStatesOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
  Render extends { default: unknown } & Record<string, unknown>,
  Namespace extends boolean = false,
> = CreateViewMapRenderStatesOptions<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  Render,
  Namespace
>;

type UnwrapRenderState<Input> =
  Input extends import('./render-state').DeferredRenderState<
    infer Definition extends AnyRenderStateDefinition
  >
    ? Definition
    : Input extends import('./render-state').LazyRenderState<
          infer Definition extends AnyRenderStateDefinition
        >
      ? Definition
      : Input extends (...args: any[]) => any
        ? { render: Input }
        : Input;

type RenderStateCustomProps<Input> =
  UnwrapRenderState<Input> extends {
    props?: { custom?: infer CustomProps extends CustomPropsObject };
  }
    ? CustomProps
    : {};

type RenderStateIncludeProps<Input> =
  UnwrapRenderState<Input> extends {
    props?: { include?: infer IncludeProps };
  }
    ? IncludeProps
    : {};

function optionalStateChildren(props: AnyRenderStateDefinition['props']) {
  if (!props) {
    return props;
  }
  const children = props.custom?.children;
  // State contracts may omit children; the `'required'` shorthand is explicit.
  const stateChildren =
    children && typeof children !== 'string'
      ? optionalDefinition(children)
      : children;
  const childrenInclude = props.include?.children;

  return {
    ...props,
    include: props.include && {
      ...props.include,
      ...('children' in props.include
        ? {
            children:
              typeof childrenInclude === 'object' && childrenInclude !== null
                ? {
                    ...childrenInclude,
                    required: false,
                  }
                : childrenInclude === true || childrenInclude === 'required'
                  ? {
                      required: false,
                      suppliedVia: 'config',
                    }
                  : 'optional',
          }
        : {}),
    },
    custom: props.custom && {
      ...props.custom,
      ...(children
        ? {
            children: stateChildren,
          }
        : {}),
    },
  };
}

function getSynchronousRenderStateDefinition(
  input: unknown,
  fallbackProps?: LayoutProps<any, any, any, any, any>,
): AnyRenderStateDefinition | undefined {
  if (isLazyRenderState(input)) {
    return undefined;
  }

  if (isDeferredRenderState(input)) {
    return input[deferredRenderStateSymbol];
  }

  if (typeof input === 'function') {
    return {
      props: fallbackProps,
      render: input as AnyRenderStateDefinition['render'],
    };
  }

  return typeof input === 'object' && input !== null
    ? (input as AnyRenderStateDefinition)
    : undefined;
}

type StateDisplayName<Input, Fallback extends string> =
  UnwrapRenderState<Input> extends { displayName?: infer DisplayName }
    ? Extract<DisplayName, string> extends never
      ? Fallback
      :
          | Extract<DisplayName, string>
          | (undefined extends DisplayName ? Fallback : never)
    : Fallback;

type ResourceLayoutStateComponents<
  Name extends string,
  Resource extends string,
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  States,
> =
  States extends Record<string, unknown>
    ? {
        [State in Exclude<keyof States & string, 'default'>]: BaseComponent<
          StateDisplayName<States[State], `${Name}.${State}`>,
          Show<
            OptionalStateChildren<
              ResolveCallProps<RenderStateCustomProps<States[State]>> &
                ResolvedIncludedComponentProps<
                  MergedLayoutInProps<Resources, Options, Composables>,
                  Extract<
                    RenderStateIncludeProps<States[State]>,
                    LayoutIncludeProps<Resources, Options, Composables>
                  >
                >,
              RenderStateCustomProps<States[State]>
            >
          >
        > &
          ((
            props: Show<
              OptionalStateChildren<
                ResolveCallProps<RenderStateCustomProps<States[State]>> &
                  ResolvedIncludedComponentProps<
                    MergedLayoutInProps<Resources, Options, Composables>,
                    Extract<
                      RenderStateIncludeProps<States[State]>,
                      LayoutIncludeProps<Resources, Options, Composables>
                    >
                  >,
                RenderStateCustomProps<States[State]>
              >
            >,
          ) => JSX.Element) & {
            readonly resource: Resource;
          };
      }
    : {};

type ResourceLayoutComposition<
  Name extends string,
  Composables extends ComposableComponents,
> = [keyof Composables] extends [never]
  ? {}
  : {
      makeComposable: MakeComposable<Composables, Name>;
    };

export type ResourceLayoutComponent<
  Name extends string,
  Props extends CustomPropsObject = {},
  Composables extends ComposableComponents = {},
  Resource extends string = string,
  IncludedCallProps extends object = {},
  States = {},
  Resources extends ReadonlyArray<ResourceDefinition> =
    ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  PropDefinitions extends InPropsObject = NormalizedCustomProps<Props>,
> = ResourceLayoutComposition<Name, Composables> &
  BaseComponent<Name, Show<ResolveCallProps<Props> & IncludedCallProps>> & {
    (props: Show<ResolveCallProps<Props> & IncludedCallProps>): JSX.Element;
    /**
     * A type-only property containing the resource associated with this
     * component. This property is `undefined` at runtime.
     */
    readonly resource: Resource;
    readonly [definedResourceLayoutComponentSymbol]: true;
    readonly [componentPropDefinitionsSymbol]: PropDefinitions;
  } & ResourceLayoutStateComponents<
    Name,
    Resource,
    Resources,
    Options,
    Composables,
    States
  >;

export type LayoutPropsForResource<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
> = Options extends OptionSchema
  ? Omit<
      import('@jfdevelops/react-layout-validator').StandardSchemaV1.InferInput<Options>,
      keyof ResolvedIncludedComponentProps<
        MergedLayoutInProps<Resources, Options, Composables>,
        IncludeProps
      >
    > &
      RequiredPresetLayoutProps<Composables>
  : [keyof IncludeProps] extends [never]
    ? ResolveInputProps<InferredInProps<Resources, Options>> &
        RequiredPresetLayoutProps<Composables>
    : ResolvedIncludedConfigProps<
        MergedLayoutInProps<Resources, Options, Composables>,
        IncludeProps
      >;

type DefaultStateIncludes<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  States,
  Fallback extends LayoutIncludeProps<Resources, Options, Composables>,
> = States extends { default: infer Default }
  ? ContextualRenderStateIncludeProps<Resources, Options, Composables, Default>
  : Fallback;

/** A plain object namespace; the callable default component lives under Root. */
type ResourceLayoutNamespace<Component> = { Root: Component } & {
  [
    Key in keyof Component as Key extends string
      ? Key extends 'displayName' | 'props' | 'resource' | 'makeComposable'
        ? never
        : Key
      : never
  ]: Component[Key];
};

export type ResourceLayoutResult<
  Component,
  Namespace extends boolean,
> = Namespace extends true ? ResourceLayoutNamespace<Component> : Component;

type CreateResourceLayoutFnImpl<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  States = {},
  DefaultNamespace extends boolean = false,
  DefaultNaming extends LayoutNameInput<any, any> | undefined = undefined,
> = (<
  const Name extends string = never,
  const Resource extends LayoutResourceKey<Resources> =
    LayoutResourceKey<Resources>,
  Props extends InPropsObject = {},
  Namespace extends boolean = DefaultNamespace,
>(
  options: CreateResourceLayoutOptions<
    Resources,
    Options,
    Composables,
    IncludeProps,
    string,
    Resource,
    Props,
    Namespace,
    Name
  >,
) => ShowCallable<
  ResourceLayoutResult<
    ResourceLayoutComponent<
      ResolvedLayoutName<
        [Name] extends [never] ? DefaultNaming : Name,
        Resource
      >,
      CustomProps,
      Composables,
      Resource,
      ResolvedIncludedComponentProps<
        MergedLayoutInProps<Resources, Options, Composables>,
        DefaultStateIncludes<
          Resources,
          Options,
          Composables,
          States,
          IncludeProps
        >
      >,
      States,
      Resources,
      Options,
      NormalizedCustomProps<
        CustomProps &
          IncludedComponentPropDefinitions<
            MergedLayoutInProps<Resources, Options, Composables>,
            DefaultStateIncludes<
              Resources,
              Options,
              Composables,
              States,
              IncludeProps
            >
          >
      >
    >,
    Namespace
  >
>) &
  (<
    const Resource extends LayoutResourceKey<Resources>,
    const Naming extends LayoutNameResolver<string, any> = LayoutNameResolver<
      string,
      any
    >,
    Props extends InPropsObject = {},
    Namespace extends boolean = DefaultNamespace,
  >(
    options: CreateResourceLayoutOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      string,
      Resource,
      Props,
      Namespace,
      Naming
    >,
  ) => ShowCallable<
    ResourceLayoutResult<
      ResourceLayoutComponent<
        ResolvedLayoutName<Naming, Resource>,
        CustomProps,
        Composables,
        Resource,
        ResolvedIncludedComponentProps<
          MergedLayoutInProps<Resources, Options, Composables>,
          DefaultStateIncludes<
            Resources,
            Options,
            Composables,
            States,
            IncludeProps
          >
        >,
        States,
        Resources,
        Options,
        NormalizedCustomProps<
          CustomProps &
            IncludedComponentPropDefinitions<
              MergedLayoutInProps<Resources, Options, Composables>,
              DefaultStateIncludes<
                Resources,
                Options,
                Composables,
                States,
                IncludeProps
              >
            >
        >
      >,
      Namespace
    >
  >) &
  (<
    const Resource extends LayoutResourceKey<Resources>,
    const Name extends string = ResolvedLayoutName<DefaultNaming, Resource>,
    Props extends InPropsObject = {},
    Namespace extends boolean = DefaultNamespace,
  >(
    options: CreateResourceLayoutOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      string,
      Resource,
      Props,
      Namespace,
      LayoutNameCallback<Resource, ('default' | keyof States) & string, Name>
    >,
  ) => ShowCallable<
    ResourceLayoutResult<
      ResourceLayoutComponent<
        Name,
        CustomProps,
        Composables,
        Resource,
        ResolvedIncludedComponentProps<
          MergedLayoutInProps<Resources, Options, Composables>,
          DefaultStateIncludes<
            Resources,
            Options,
            Composables,
            States,
            IncludeProps
          >
        >,
        States,
        Resources,
        Options,
        NormalizedCustomProps<
          CustomProps &
            IncludedComponentPropDefinitions<
              MergedLayoutInProps<Resources, Options, Composables>,
              DefaultStateIncludes<
                Resources,
                Options,
                Composables,
                States,
                IncludeProps
              >
            >
        >
      >,
      Namespace
    >
  >);

export type CreateResourceLayoutMakeComposableOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Name extends string,
  Resource extends LayoutResourceKey<Resources>,
  Props extends InPropsObject = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
> = CreateResourceLayoutOptionsBase<Resources, Name, Resource, Props> &
  Partial<
    LayoutPropsForResource<Resources, Options, Composables, IncludeProps>
  >;

type CreateResourceLayoutMakeComposableFn<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
> = <
  Name extends string,
  Resource extends LayoutResourceKey<Resources>,
  Props extends InPropsObject = {},
>(
  options: CreateResourceLayoutMakeComposableOptions<
    Resources,
    Options,
    Composables,
    Name,
    Resource,
    Props,
    IncludeProps
  >,
) => ComposableResourceLayout<Composables, Name, any, any, any>;

type CreateResourceLayoutFnBase<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  States = {},
  DefaultNamespace extends boolean = false,
  DefaultNaming extends LayoutNameInput<any, any> | undefined = undefined,
> = CreateResourceLayoutFnImpl<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  States,
  DefaultNamespace,
  DefaultNaming
> & {
  /**
   * A function to create a resource layout for a specific resource.
   */
  forResource: CreateLayoutForResource<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    DefaultNamespace,
    States,
    DefaultNaming
  >;
  /**
   * Creates resource layout factories for multiple defined resources.
   */
  forResources: CreateResourceLayoutForResourcesFn<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    DefaultNamespace,
    States,
    DefaultNaming
  >;
};

type CreateResourceLayoutMakeComposableMember<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
> = [keyof Composables] extends [never]
  ? {}
  : {
      makeComposable: CreateResourceLayoutMakeComposableFn<
        Resources,
        Options,
        Composables,
        IncludeProps,
        CustomProps
      >;
    };

export type CreateResourceLayoutFn<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  States = {},
  DefaultNamespace extends boolean = false,
  DefaultNaming extends LayoutNameInput<any, any> | undefined = undefined,
> = CreateResourceLayoutFnBase<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  States,
  DefaultNamespace,
  DefaultNaming
> &
  CreateResourceLayoutMakeComposableMember<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >;

export type DefinedResourceLayout<
  in out Resources extends ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources>,
  in out Composables extends ComposableComponents = {},
  in out IncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    Composables
  > = {},
  in out CustomProps extends CustomPropsObject = {},
  in out States = {},
  out DefaultNamespace extends boolean = false,
  out DefaultNaming extends LayoutNameInput<any, any> | undefined = undefined,
> = {
  createResourceConfig: CreateResourceConfigFn<Resources>;
  createResourceLayout: CreateResourceLayoutFn<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    States,
    DefaultNamespace,
    DefaultNaming
  >;
  createResourceLinks: CreateResourceLinksFn<Resources>;
  /**
   * Accessor for the resources bound to this definition. Call `resources()` for
   * normalized definitions, `resources.raw()` for their declared form, or use
   * `resources.pick(...)` / `resources.omit(...)` to filter.
   */
  resources: LayoutResourcesAccessor<Resources>;
  /**
   * Provides the current resource to descendants that call `useResource`.
   * Components created by `createResourceLayout` install this provider
   * automatically.
   */
  ResourceProvider: ResourceLayoutProvider<Resources>;
  /**
   * Returns the nearest current resource.
   */
  useResource: () => LayoutResourceKey<Resources>;
};

export type ResourceLayoutProviderProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = {
  children: ReactNode;
  resource: LayoutResourceKey<Resources>;
};

export type ResourceLayoutProvider<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = (props: ResourceLayoutProviderProps<Resources>) => JSX.Element;

function readResourceSlug(resource: ResourceDefinition) {
  return typeof resource === 'string' ? resource : resource.value;
}

function assertUnreservedResourceSlugs(
  resources: ReadonlyArray<ResourceDefinition>,
  owner?: string,
) {
  for (const resource of resources) {
    const slug = readResourceSlug(resource);

    if (owner !== undefined && isResourceConfigComponentKey(slug)) {
      throw new InvalidConfigError({
        reason: `Sub-resource "${slug}" under "${owner}" collides with a reserved config key`,
      });
    }

    if (typeof resource !== 'string') {
      assertUnreservedResourceSlugs(resource.subResources, slug);
    }
  }
}

function useNoLayoutContext() {
  return undefined;
}

function useNoResolvedContextOptions():
  | ResolvedLayoutContextOptions
  | undefined {
  return undefined;
}

function defineResourceLayoutImpl<
  const Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Composables extends ComposableComponents = {},
  const IncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    Composables
  > = {},
  CustomProps extends CustomPropsObject = {},
  const Render = LayoutDefinition<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >['render'],
>(
  options: CreateViewMapOptions<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    Render,
    boolean
  >,
  inheritedStateScope?: RenderStateScope,
  inheritedInspection?: ActiveInspection,
  renderStateName = 'default',
): DefinedResourceLayout<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  Render extends Record<string, unknown> ? Render : {}
> {
  const {
    options: inProps = {} as Options,
    resources,
    layout,
    namespace: defaultNamespace = false,
  } = options;
  // Internal, set only by `defineResourceLayout.withLayout`: the identity of the
  // owning definition, forwarded when a page reports its resource so the shell
  // can tell its own pages apart from ones belonging to another definition.
  const getLazyDefaults =
    (options as unknown as { [lazyDefaultsSymbol]?: () => LazyResourceStates })[
      lazyDefaultsSymbol
    ] ?? (() => ({}));
  const contextRuntime = (
    options as { sharedContextRuntime?: SharedLayoutRuntime }
  ).sharedContextRuntime;
  const useResolvedContextOptions =
    (
      options as {
        useResolvedContextOptions?: () =>
          | ResolvedLayoutContextOptions
          | undefined;
      }
    ).useResolvedContextOptions ?? useNoResolvedContextOptions;
  const lazyErrorReporter = (
    options as { [lazyErrorReporterSymbol]?: LazyErrorReporter }
  )[lazyErrorReporterSymbol];
  const onRenderError = (
    options as { [renderErrorHandlerSymbol]?: RenderErrorHandler }
  )[renderErrorHandlerSymbol];
  const shellId = (options as { shellId?: symbol }).shellId;
  const useLayoutContext =
    (options as { useLayoutContext?: () => unknown }).useLayoutContext ??
    useNoLayoutContext;
  const { errorStates, rethrow } = layout as {
    errorStates?: Record<string, string | undefined>;
    rethrow?: (error: unknown) => boolean;
  };

  const inspection = inheritedInspection
    ? undefined
    : inspectDefinition(
        resources,
        getLayoutDebug(options)?.source ?? getLayoutDebug(layout)?.source,
      );

  if (inspection) {
    inspection.store.node({
      id: inspection.definition,
      kind: 'definition',
      label: 'Layout definition',
      source: getLayoutDebug(options)?.source ?? getLayoutDebug(layout)?.source,
      details: {
        props: layout.props,
        propSchemas: typeof inProps === 'function' ? undefined : inProps,
        options:
          typeof inProps === 'function'
            ? 'Resource-specific schemas'
            : Object.keys(inProps),
        states:
          typeof layout.render === 'function'
            ? ['default']
            : Object.keys(layout.render),
      },
    });
  }

  assertUnreservedResourceSlugs(resources);

  const resourcesAccessor = createLayoutResourcesAccessor(resources);
  const ResourceContext = createContext<
    LayoutResourceKey<Resources> | undefined
  >(undefined);

  function ResourceProvider({
    children,
    resource,
  }: ResourceLayoutProviderProps<Resources>) {
    return (
      <ResourceContext.Provider value={resource}>
        {children}
      </ResourceContext.Provider>
    );
  }

  function useResource() {
    const resource = useContext(ResourceContext);

    if (resource === undefined) {
      throw new MissingResourceProviderError({});
    }

    return resource;
  }

  const normalizedResources = normalizeResources(resources);
  const resourceKeys = toResourceEnum(normalizedResources);
  const definedResourceLayout = (<
    Name extends string,
    Resource extends LayoutResourceKey<Resources>,
    Props extends InPropsObject = {},
  >(
    layoutOptions: CreateResourceLayoutOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      Name,
      Resource,
      Props,
      boolean
    >,
  ) => {
    const {
      name: suppliedName,
      props: instancePropDefinitions,
      namespace = defaultNamespace,
      ...layoutOptionProps
    } = layoutOptions;
    const naming =
      suppliedName ??
      options.name ??
      `${capitalize(layoutOptions.resource)}Layout`;
    const name = (
      typeof naming === 'function'
        ? naming({
            resource: layoutOptions.resource,
            states:
              typeof layout.render === 'function'
                ? ['default']
                : Object.keys(layout.render),
            capitalize,
          })
        : naming
    ) as Name;

    if (name !== undefined && (typeof name !== 'string' || !name)) {
      throw new LayoutConfigurationError('A non-empty layout name is required');
    }

    const createComposableLayout =
      makeComposable<
        LayoutRenderProps<
          Resources,
          Options,
          Composables,
          IncludeProps,
          CustomProps
        >
      >();
    const resolvedOptions = resolveOptionDefinitions(
      inProps,
      resourceKeys,
      name,
    );
    const { resolvedInProps, splitInProps } = splitLayoutInProps({
      ...optionDefinitions(resolvedOptions, Object.keys(layoutOptionProps)),
      ...(instancePropDefinitions as Record<string, unknown> | undefined),
      ...Object.fromEntries(
        Object.entries(layoutOptionProps).filter(
          ([, value]) =>
            isStandardSchema(value) || isSplitLayoutInPropDefinition(value),
        ),
      ),
    });
    const { composables, props: legacyLayoutProps } = layout;
    const renderStates = (
      typeof layout.render === 'function'
        ? {
            default: layout.render,
          }
        : layout.render
    ) as Record<string, unknown>;
    const inspectionStore = inheritedInspection?.store ?? inspection!.store;
    const { resolveErrorState, hasOwnErrorState, isErrorState } =
      createErrorStateResolver(renderStates, errorStates);
    const layoutId =
      inheritedInspection?.layout ??
      inspectionStore.node({
        id: inspectionId('layout'),
        kind: 'layout',
        label: name ?? String(layoutOptionProps.resource),
        source:
          getLayoutDebug(layoutOptions)?.source ??
          getLayoutDebug(options)?.source ??
          getLayoutDebug(layout)?.source,
        registrationSource:
          getLayoutDebug(options)?.source ?? getLayoutDebug(layout)?.source,
        details: {
          resource: layoutOptionProps.resource,
          props: legacyLayoutProps,
          propSchemas: resolvedOptions,
        },
      });
    const resourceId =
      inheritedInspection?.resource ??
      inspection?.resourceIds.get(String(layoutOptionProps.resource));

    if (inspection) {
      inspectionStore.edge(inspection.definition, layoutId, 'defines');

      if (resourceId) {
        inspectionStore.edge(resourceId, layoutId, 'renders');
      }
    }

    const stateIds = new Map(
      Object.keys(renderStates).map((state) => [
        state,
        inheritedInspection?.state ??
          inspectionStore.node({
            id: inspectionId('state'),
            kind: 'state',
            label: state,
            source:
              getLayoutDebug(renderStates[state])?.source ??
              getLayoutDebug(options)?.source ??
              getLayoutDebug(layout)?.source,
            registrationSource:
              getLayoutDebug(options)?.source ?? getLayoutDebug(layout)?.source,
            unresolved:
              isLazyRenderState(renderStates[state]) ||
              isDeferredRenderState(renderStates[state]),
          }),
      ]),
    );

    for (const id of stateIds.values()) {
      inspectionStore.edge(layoutId, id, 'defines');
    }

    const activeInspection = {
      store: inspectionStore,
      layout: layoutId,
      resource: resourceId,
      state: stateIds.get('default')!,
    };
    const referenceStateIds = new Map<unknown, string>();

    function getReferenceStateId(input: unknown, label: string) {
      let id = referenceStateIds.get(input);

      if (!id) {
        id = inspectionStore.node({
          id: inspectionId('state-reference'),
          kind: 'state',
          label,
          details: {
            relationship: 'Referenced render state',
          },
        });

        referenceStateIds.set(input, id);
      }

      return id;
    }

    const referenceComponents = new Map<
      unknown,
      (props: Record<string, unknown>) => JSX.Element
    >();
    const stateScope: RenderStateScope = inheritedStateScope ?? {
      states: createStateReferences(renderStates),

      resolve(source) {
        for (const [stateName, input] of Object.entries(renderStates)) {
          if (input === source.input) {
            return stateName === 'default'
              ? (Component as (props: Record<string, unknown>) => JSX.Element)
              : stateComponents[stateName];
          }
        }

        let reference = referenceComponents.get(source.input);

        if (!reference) {
          reference = createStateComponent(
            source.name,
            source.input,
            false,
            source.fallbackStateName,
          );

          referenceComponents.set(source.input, reference);
        }

        return reference;
      },
    };
    const defaultRenderInput = renderStates.default;
    const createdDefaultState =
      isDeferredRenderState(defaultRenderInput) ||
      isLazyRenderState(defaultRenderInput);
    const defaultRenderDefinition = getSynchronousRenderStateDefinition(
      defaultRenderInput,
      legacyLayoutProps,
    ) ?? {
      render: () => null,
    };

    if (
      typeof defaultRenderDefinition !== 'object' ||
      defaultRenderDefinition === null ||
      !('render' in defaultRenderDefinition) ||
      typeof defaultRenderDefinition.render !== 'function'
    ) {
      throw new LayoutConfigurationError(
        'The "default" render state must define a render function',
      );
    }

    const defaultState = defaultRenderDefinition as AnyRenderStateDefinition;

    if (!inheritedInspection) {
      inspectionStore.node({
        id: activeInspection.state,
        kind: 'state',
        label: 'default',
        unresolved: createdDefaultState,
        details: {
          props: mergeRenderStateProps(legacyLayoutProps, defaultState),
          propSchemas: resolvedOptions,
        },
      });
    }

    const render = defaultState.render;
    const layoutProps = mergeRenderStateProps(legacyLayoutProps, defaultState);
    const customLayoutProps = normalizeCustomProps(layoutProps?.custom ?? {});
    const includeLayoutProps = layoutProps?.include;
    const layoutOptionValues = layoutOptionProps as Record<string, unknown>;
    const resolvedLayoutProps = {
      ...customLayoutProps,
    };
    const layoutContext: ComposableNameContext<
      LayoutResourceKey<Resources>,
      typeof name
    > = {
      resource: layoutOptions.resource,
      name,
      capitalize,
    };
    const validationContext = {
      layoutName: name,
      resource: layoutContext.resource,
    };
    const defaultComposables =
      composables || defaultState.composables
        ? (create: CreateLayoutComposable<LayoutResourceKey<Resources>>) => ({
            ...(composables?.(create, stateScope.states) ?? {}),
            ...defaultState.composables?.(create as never, stateScope.states),
          })
        : undefined;
    const resolvedComposables = defaultComposables
      ? {
          ...resolveLayoutComposables(
            defaultComposables as never,
            layoutContext,
          ),
        }
      : undefined;

    for (const [key, component] of Object.entries(resolvedComposables ?? {})) {
      const id = inspectionStore.node({
        id: inspectionId('composable'),
        kind: 'composable',
        label: key,
        source: getLayoutDebug(component)?.source,
        details: {
          displayName: (component as { displayName?: string }).displayName,
          relationship: 'declared; may not be rendered',
        },
      });

      inspectionStore.edge(activeInspection.state, id, 'declares');

      resolvedComposables![key] = trackComposable(
        component,
        inspectionStore,
        id,
      );

      const reference = (
        component as unknown as Record<symbol, StateComposableSource>
      )[stateReferenceSource];

      if (reference) {
        const stateName = Object.entries(renderStates).find(
          ([, input]) => input === reference.input,
        )?.[0];
        const target = stateName
          ? stateIds.get(stateName)!
          : getReferenceStateId(reference.input, reference.name);

        inspectionStore.edge(id, target, 'references');
      }
    }

    const rootOptionSchema = isStandardSchema(resolvedOptions)
      ? (resolvedOptions as OptionSchema)
      : undefined;
    // Include behavior is fixed for a created component, so resolve it once.
    const includedProps = Object.keys(includeLayoutProps ?? {}).map((key) => {
      const behavior = includeLayoutProps?.[key];

      return {
        key,
        fromComponent: allowsComponentPassthrough(behavior),
        fromConfig: allowsConfigPassthrough(behavior),
        required: isIncludedPropRequired(behavior),
      };
    });
    const mergedResolvedInProps = rootOptionSchema
      ? Object.assign(
          schemaOptionDefinitions(
            rootOptionSchema,
            Object.keys(includeLayoutProps ?? {}),
          ),
          resolvedInProps,
        )
      : {
          ...resolvedInProps,
        };

    const presetEntries = collectComposablePresetEntries(resolvedComposables);

    // Fields of a whole-object schema are validated by that schema.
    if (!rootOptionSchema) {
      warnConflictingOptionDefinitions(name, resolvedInProps, presetEntries);
    }

    for (const { props: presetPropDefinitions } of presetEntries) {
      Object.assign(mergedResolvedInProps, presetPropDefinitions);
    }

    const composablePresetProps = Object.fromEntries(
      presetEntries.map(({ key, props: presetPropDefinitions }) => {
        const presetPropEntries = Object.entries(presetPropDefinitions);
        const validatedDefinitions = Object.fromEntries(
          presetPropEntries.filter(([propKey]) => {
            const includeBehavior = includeLayoutProps?.[propKey];

            return (
              includeBehavior === undefined ||
              (allowsConfigPassthrough(includeBehavior) &&
                (isIncludedPropRequired(includeBehavior) ||
                  layoutOptionValues[propKey] !== undefined))
            );
          }),
        );
        const presetPropValues = Object.fromEntries(
          presetPropEntries.flatMap(([propKey]) =>
            propKey in layoutOptionValues
              ? [[propKey, layoutOptionValues[propKey]]]
              : [],
          ),
        );

        return [
          key,
          validateProps(
            validatedDefinitions as Record<string, PropDefinition>,
            presetPropValues,
            validationContext,
          ),
        ];
      }),
    );
    const mergedRenderContext = {
      context: undefined,
      composables: resolvedComposables as LayoutRenderComposables<Composables>,
      resources: createLayoutRenderResourcesAccessor(
        resources as Resources,
        layoutContext.resource,
      ),
      name: layoutContext.name,
      inProps: splitInProps,
      state: renderStateName,
    } as LayoutRenderContext<Resources, Composables>;
    const stateComponents: Record<
      string,
      (props: Record<string, unknown>) => JSX.Element
    > = {};
    let CreatedDefaultStateComponent:
      | ((props: Record<string, unknown>) => JSX.Element)
      | undefined;

    function RenderDefaultState({
      renderProps,
    }: {
      renderProps: LayoutRenderProps<
        Resources,
        Options,
        Composables,
        IncludeProps,
        CustomProps
      >;
    }) {
      useLayoutEffect(() => {
        if (CreatedDefaultStateComponent) {
          return;
        }

        return inspectionStore.mount(
          activeInspection.layout,
          activeInspection.state,
          ...(resourceId ? [resourceId] : []),
        );
      }, []);

      const state = useContext(RenderStateNameContext);
      const sharedContext = useLayoutContext();
      if (CreatedDefaultStateComponent) {
        return (
          <ReferencedRenderStateContext.Provider value={state}>
            <CreatedDefaultStateComponent {...renderProps} />
          </ReferencedRenderStateContext.Provider>
        );
      }

      return markInspectionRoots(
        render(renderProps, {
          ...mergedRenderContext,
          context: sharedContext,
          state,
        }),
        [
          activeInspection.layout,
          activeInspection.state,
          ...(resourceId ? [resourceId] : []),
        ],
      );
    }

    const validateLayoutProps = createCustomPropsValidator(resolvedLayoutProps);

    // A root option schema adds field definitions during render; without one
    // the definitions never change, so state composables can share one object.
    const staticStateDefinitions = rootOptionSchema
      ? undefined
      : {
          ...mergedResolvedInProps,
          ...resolvedLayoutProps,
        };

    function Component(
      props: Show<
        ResolveRenderProps<CustomProps> &
          ResolvedIncludedComponentProps<
            MergedLayoutInProps<Resources, Options, Composables>,
            IncludeProps
          >
      >,
    ) {
      const referencedState = useContext(ReferencedRenderStateContext);
      const state = referencedState ?? renderStateName;
      const publishResource = useResourceLayoutShellPublisher();
      const [reporter] = useState(() => ({}));
      const fallbackOptions = useContext(LazyFallbackPropsContext);
      const contextOptions = useResolvedContextOptions();

      // Report the resource this page renders for so an ancestor `Shell` (from
      // `defineResourceLayout.withLayout`) can resolve `resources.current` for
      // its own render without the consumer threading a route param down to it.
      // A layout effect, not a passive one, so the shell reflects the new
      // resource in the same commit the page mounts — a passive effect would
      // leave one painted frame of stale shell chrome mid-navigation. Degrades
      // to a no-op when rendered without a `Shell` (context defaults to null).
      useLayoutEffect(() => {
        publishResource?.(layoutContext.resource, shellId, reporter);

        return () => publishResource?.(undefined, shellId, reporter);
      }, [publishResource, layoutContext.resource, reporter]);

      const validatedProps = validateLayoutProps(props, validationContext);
      const callSiteProps = props as Record<string, unknown>;
      const optionValues = (
        fallbackOptions?.owner === activeInspection.layout
          ? fallbackOptions.props
          : layoutOptionValues
      ) as Record<string, unknown> | undefined;
      const rootInputs = {
        ...(contextOptions?.inputs ?? optionValues),
      };
      delete rootInputs.resource;
      for (const { key, fromComponent } of includedProps) {
        const suppliedKey = suppliedPropKey(key, mergedResolvedInProps[key]);

        if (fromComponent && hasSuppliedProp(props, key, suppliedKey)) {
          rootInputs[key] = readSuppliedProp(callSiteProps, key, suppliedKey);
        }
      }
      const rootValues =
        contextOptions?.values ??
        (rootOptionSchema
          ? validateOptionSchema(
              rootOptionSchema,
              rootInputs,
              validationContext,
            )
          : undefined);

      const definitions: Record<string, unknown> =
        rootOptionSchema && rootValues
          ? withValidatedFields(
              rootOptionSchema,
              mergedResolvedInProps,
              rootValues,
            )
          : mergedResolvedInProps;

      const includedPropValues: Record<string, unknown> = {};
      const requiredIncludedPropDefinitions: Record<string, PropDefinition> =
        {};
      const optionalIncludedPropDefinitions: Record<string, PropDefinition> =
        {};

      for (const {
        key,
        fromComponent,
        fromConfig,
        required,
      } of includedProps) {
        const declared = key in definitions;
        const definition = definitions[key];
        const suppliedKey = suppliedPropKey(key, definition);
        const isSchema = isStandardSchema(definition);

        if (declared) {
          includedPropValues[key] = isSchema ? undefined : definition;
        }

        const layoutOptionValue = fromConfig
          ? readSuppliedProp(optionValues, key, suppliedKey)
          : undefined;
        const splitValue = readSuppliedProp(splitInProps, key, suppliedKey);
        const value = rootValues
          ? rootValues[key]
          : isSchema
            ? fromComponent && hasSuppliedProp(callSiteProps, key, suppliedKey)
              ? readSuppliedProp(callSiteProps, key, suppliedKey)
              : layoutOptionValue !== undefined
                ? layoutOptionValue
                : splitValue
            : ((fromComponent
                ? readSuppliedProp(callSiteProps, key, suppliedKey)
                : undefined) ??
              layoutOptionValue ??
              splitValue);

        if (value !== undefined) {
          includedPropValues[key] = value;
        }
        if (!declared) {
          continue;
        }
        if (required) {
          requiredIncludedPropDefinitions[key] = definition as PropDefinition;
        } else if (includedPropValues[key] !== undefined) {
          optionalIncludedPropDefinitions[key] = definition as PropDefinition;
        }
      }

      // Required definitions validate first, so their errors take precedence.
      const validatedIncludedProps = validateProps(
        {
          ...requiredIncludedPropDefinitions,
          ...optionalIncludedPropDefinitions,
        },
        includedPropValues,
        validationContext,
      ) as Record<string, unknown>;
      const layoutRenderIncludedProps: Record<string, unknown> = {};

      for (const { key } of includedProps) {
        if (key in validatedIncludedProps) {
          layoutRenderIncludedProps[suppliedPropKey(key, definitions[key])] =
            validatedIncludedProps[key];
        }
      }
      const layoutRenderProps = {
        ...validatedProps,
        ...layoutRenderIncludedProps,
      } as unknown as LayoutRenderProps<
        Resources,
        Options,
        Composables,
        IncludeProps,
        CustomProps
      >;

      const rendered = (
        <ReferencedRenderStateContext.Provider value={undefined}>
          <RenderStateNameContext.Provider value={state}>
            <ResourceProvider resource={layoutContext.resource}>
              <LayoutComposablePresetProvider value={composablePresetProps}>
                <StateComposableContext.Provider
                  value={{
                    scope: stateScope,
                    props: layoutRenderProps,
                    definitions: staticStateDefinitions ?? {
                      ...definitions,
                      ...resolvedLayoutProps,
                    },
                    inputProps: {
                      ...rootInputs,
                      ...props,
                    },
                  }}
                >
                  <RenderDefaultState renderProps={layoutRenderProps} />
                </StateComposableContext.Provider>
              </LayoutComposablePresetProvider>
            </ResourceProvider>
          </RenderStateNameContext.Provider>
        </ReferencedRenderStateContext.Provider>
      );

      return withErrorState(
        () => 'default',
        resolveErrorState('default'),
        rendered,
      );
    }

    function createComposition<
      LayoutName extends string,
      const Defined extends MakeComposableOptions<Composables, LayoutName>,
    >(compositionOptions: Defined) {
      if (!compositionOptions.components) {
        return {} as ResourceLayoutComposition<LayoutName, Composables>;
      }

      return {
        makeComposable: createComposableLayout(
          compositionOptions,
        ) as MakeComposable<Composables, LayoutName>,
      };
    }

    function reportRenderError(
      stateName: string,
      error: unknown,
      info: ErrorInfo,
    ) {
      // Lazy failures are reported by the loader, even when nothing renders.
      if (!onRenderError || isLazyResourceError(error)) {
        return;
      }

      callRenderErrorHandler(
        onRenderError,
        error instanceof ResourceRenderError
          ? error
          : new ResourceRenderError(
              String(layoutContext.resource),
              stateName,
              error,
            ),
        {
          componentStack: info.componentStack ?? undefined,
        },
      );
    }

    // A referenced lazy state's name is known only once its module has loaded,
    // so the name is read when an error is caught.
    function withErrorState(
      getStateName: () => string,
      errorStateName: string | undefined,
      rendered: JSX.Element,
    ) {
      const ErrorComponent =
        errorStateName === undefined
          ? undefined
          : stateComponents[errorStateName];

      if (errorStateName === undefined || !ErrorComponent) {
        return rendered;
      }

      return (
        <RenderStateBoundary
          state={errorStateName}
          rethrow={rethrow}
          onCatch={(error, info) =>
            reportRenderError(getStateName(), error, info)
          }
          fallback={(error, retry) => (
            <RenderStateRetryContext.Provider value={retry}>
              <ErrorComponent
                error={toResourceStateError(
                  String(layoutContext.resource),
                  getStateName(),
                  error,
                )}
                retry={retry}
              />
            </RenderStateRetryContext.Provider>
          )}
        >
          {rendered}
        </RenderStateBoundary>
      );
    }

    /** Covers a plain named state, which `Error` does not cover by itself. */
    function coverStateComponent(
      stateName: string,
      StateComponent: (props: Record<string, unknown>) => JSX.Element,
    ) {
      function CoveredStateComponent(props: Record<string, unknown>) {
        return withErrorState(
          () => stateName,
          resolveErrorState(stateName),
          <StateComponent {...props} />,
        );
      }

      return Object.assign(CoveredStateComponent, {
        displayName: (StateComponent as { displayName?: string }).displayName,
      });
    }

    function createStateComponent(
      stateName: string,
      input: unknown,
      validateStateName = true,
      fallbackStateName = stateName,
    ): (props: Record<string, unknown>) => JSX.Element {
      const inspectedId = validateStateName
        ? stateIds.get(stateName)
        : getReferenceStateId(input, stateName);

      if (isLazyRenderState(input)) {
        const loader = input[lazyLoaderSymbol];
        const lazyOptions = input[lazyOptionsSymbol];
        const lazyInspection = input[lazyInspectionSymbol];
        inspectionStore.connect(input);
        inspectionStore.edge(
          inspectedId ?? layoutId,
          lazyInspection.id,
          'declares',
        );
        const label = `${layoutContext.resource}:${stateName}`;
        lazyInspection.setLabel(label, String(layoutContext.resource));
        let loadedStateName = stateName;
        const map = (stateDefinition: AnyRenderStateDefinition) => {
          if (
            validateStateName &&
            stateDefinition.state !== undefined &&
            stateDefinition.state !== stateName
          ) {
            throw new LazyResourceStateNotFoundError(label, stateName);
          }

          if (!validateStateName) {
            loadedStateName = stateDefinition.state ?? stateName;
          }

          return createLoadedStateComponent(
            loadedStateName,
            stateDefinition,
            inspectedId,
          );
        };
        function LazyStateComponent(props: Record<string, unknown>) {
          const defaults = lazyOptions.defaults();
          const LoadingComponent =
            fallbackStateName === 'Loading'
              ? undefined
              : stateComponents.Loading;
          const errorStateName = resolveErrorState(fallbackStateName);
          const ErrorState =
            errorStateName === undefined
              ? undefined
              : stateComponents[errorStateName];
          const LoadingDefault = defaults.Loading;
          const ErrorComponent: LazyResourceStates['Error'] = ErrorState
            ? ({ error, retry }) => (
                <RenderStateRetryContext.Provider value={retry}>
                  <ErrorState error={error} retry={retry} />
                </RenderStateRetryContext.Provider>
              )
            : defaults.Error;

          return withErrorState(
            () => loadedStateName,
            errorStateName,
            <LazyBoundary
              loader={loader}
              map={map}
              resource={String(layoutContext.resource)}
              componentProps={props}
              ErrorComponent={ErrorComponent}
              onMount={lazyInspection.hooks.onMount}
              fallback={
                lazyOptions.fallback !== undefined ? (
                  lazyOptions.fallback
                ) : LoadingComponent ? (
                  <LoadingComponent />
                ) : LoadingDefault ? (
                  <LoadingDefault resource={String(layoutContext.resource)} />
                ) : null
              }
            />,
          );
        }

        Object.assign(LazyStateComponent, {
          displayName:
            (input as { displayName?: string }).displayName ??
            `${name}.${stateName}`,
        });

        return LazyStateComponent;
      }

      const definition = isDeferredRenderState(input)
        ? input[deferredRenderStateSymbol]
        : typeof input === 'function'
          ? {
              render: input,
            }
          : input;

      if (
        typeof definition !== 'object' ||
        definition === null ||
        !('render' in definition) ||
        typeof definition.render !== 'function'
      ) {
        throw new LayoutConfigurationError(
          `Render state "${stateName}" must define a render function`,
        );
      }

      const StateComponent = createLoadedStateComponent(
        stateName,
        definition as AnyRenderStateDefinition,
        inspectedId,
      );

      if (!isDeferredRenderState(input)) {
        return StateComponent;
      }

      const DeferredState = lazy(() =>
        Promise.resolve({
          default: StateComponent,
        }),
      );

      function DeferredStateComponent(props: Record<string, unknown>) {
        const LoadingComponent =
          fallbackStateName === 'Loading' ? undefined : stateComponents.Loading;
        const rendered = (
          <Suspense
            fallback={
              <RenderStateFallback state='Loading'>
                {LoadingComponent ? <LoadingComponent /> : null}
              </RenderStateFallback>
            }
          >
            <DeferredState {...props} />
          </Suspense>
        );

        return withErrorState(
          () => stateName,
          resolveErrorState(fallbackStateName),
          rendered,
        );
      }

      Object.assign(DeferredStateComponent, {
        displayName: StateComponent.displayName,
      });

      return DeferredStateComponent;
    }

    function createLoadedStateComponent(
      stateName: string,
      definition: AnyRenderStateDefinition,
      inspectedState = stateIds.get(stateName),
    ) {
      if (inspectedState) {
        inspectionStore.node({
          id: inspectedState,
          kind: 'state',
          label: stateName,
          unresolved: false,
          source: getLayoutDebug(definition)?.source,
          details: {
            props: mergeRenderStateProps(legacyLayoutProps, definition),
            propSchemas: resolvedOptions,
          },
        });
      }

      const stateComposables =
        composables || definition.composables
          ? (create: CreateLayoutComposable<LayoutResourceKey<Resources>>) => ({
              ...(composables?.(create, stateScope.states) ?? {}),
              ...definition.composables?.(create as never, stateScope.states),
            })
          : undefined;
      const stateRender = isErrorState(stateName)
        ? (
            props: Record<string, unknown>,
            context: Record<string, unknown>,
          ) => (
            <ErrorStateContent
              render={(retry) =>
                markInspectionRoots(
                  definition.render(props, {
                    ...context,
                    retry,
                  }),
                  [
                    activeInspection.layout,
                    ...(inspectedState ? [inspectedState] : []),
                  ],
                )
              }
            />
          )
        : definition.render;
      const stateLayout = defineResourceLayoutImpl(
        {
          resources,
          options: inProps,
          shellId,
          useLayoutContext,
          useResolvedContextOptions,
          layout: {
            composables: stateComposables,
            props: optionalStateChildren(
              mergeRenderStateProps(legacyLayoutProps, definition),
            ),
            render: stateRender,
          },
        } as never,
        stateScope,
        {
          ...activeInspection,
          state: inspectedState ?? getReferenceStateId(definition, stateName),
        },
        stateName,
      );
      const StateComponent = stateLayout.createResourceLayout({
        ...layoutOptions,
        name,
        namespace: false,
      } as never) as ((props: Record<string, unknown>) => JSX.Element) & {
        displayName?: string;
      };

      StateComponent.displayName =
        definition.displayName ?? `${name}.${stateName}`;

      return StateComponent;
    }

    if (createdDefaultState) {
      CreatedDefaultStateComponent = createStateComponent(
        'default',
        defaultRenderInput,
      );
    }

    for (const [stateName, input] of Object.entries(renderStates)) {
      if (stateName === 'default') {
        continue;
      }

      if (
        [
          '__proto__',
          'asComposable',
          'apply',
          'arguments',
          'bind',
          'call',
          'caller',
          'displayName',
          'length',
          'makeComposable',
          'name',
          'props',
          'prototype',
          'resource',
        ].includes(stateName)
      ) {
        throw new LayoutConfigurationError(
          `Render state name "${stateName}" is reserved`,
        );
      }

      const StateComponent = createStateComponent(stateName, input);

      stateComponents[stateName] =
        hasOwnErrorState(stateName) &&
        !isLazyRenderState(input) &&
        !isDeferredRenderState(input)
          ? coverStateComponent(stateName, StateComponent)
          : StateComponent;
    }

    const includedComponentDefinitions = Object.fromEntries(
      Object.keys(includeLayoutProps ?? {}).flatMap((key) => {
        if (
          !allowsComponentPassthrough(includeLayoutProps?.[key]) ||
          !(key in mergedResolvedInProps)
        ) {
          return [];
        }

        const definition = mergedResolvedInProps[key] as PropDefinition;
        const componentDefinition = isIncludedPropRequired(
          includeLayoutProps?.[key],
        )
          ? definition
          : optionalDefinition(definition);

        return [[key, componentDefinition]];
      }),
    );
    function withLayoutContext(
      Rendered: (props: Record<string, unknown>) => JSX.Element,
      localProps = layoutProps,
      retainDefinitions = false,
    ) {
      if (!contextRuntime) {
        return Rendered;
      }

      const { definition, shared } = contextRuntime;
      const Provider = shared.Provider;
      const contextPlan = createShellPropsPlan(
        definition,
        resolvedOptions,
        resolvedInProps,
        splitInProps,
        name,
      );
      const includeDefinitions = {
        ...localProps?.include,
        ...definition.props?.include,
      };

      function ContextLayout(callProps: Record<string, unknown>) {
        const fallback = useContext(LazyFallbackPropsContext);
        const hasProvider = shared.useHasProvider();

        if (fallback?.owner === activeInspection.layout && hasProvider) {
          return <Rendered {...callProps} />;
        }

        const props =
          fallback?.owner === activeInspection.layout
            ? {
                ...getRawSchemaInputs(fallback.props),
                ...callProps,
              }
            : callProps;
        const rootInputs = {
          ...layoutOptionValues,
        };
        delete rootInputs.resource;

        for (const key of [
          ...Object.keys(definition.props?.custom ?? {}),
          ...Object.keys(localProps?.custom ?? {}),
        ]) {
          delete rootInputs[key];
        }

        for (const [key, behavior] of Object.entries(includeDefinitions)) {
          const suppliedKey = suppliedPropKey(key, resolvedInProps[key]);

          if (
            allowsComponentPassthrough(behavior) &&
            hasSuppliedProp(props, key, suppliedKey)
          ) {
            rootInputs[key] = readSuppliedProp(props, key, suppliedKey);
          }
        }

        const rootValues = rootOptionSchema
          ? validateOptionSchema(
              rootOptionSchema,
              rootInputs,
              validationContext,
            )
          : undefined;
        const { renderProps } = resolveShellRenderProps(
          contextPlan,
          props,
          String(layoutContext.resource),
          rootInputs,
          rootValues,
          layoutOptionValues,
          true,
        );
        const metadata = {
          resource: layoutContext.resource,
          resources: mergedRenderContext.resources,
          name,
          inProps: splitInProps,
        };

        return (
          <Provider
            props={renderProps}
            metadata={metadata}
            options={{
              inputs: rootInputs,
              values: rootValues,
            }}
          >
            <Rendered {...props} />
          </Provider>
        );
      }

      const Wrapped = Object.assign(ContextLayout, {
        displayName: (Rendered as { displayName?: string }).displayName ?? name,
      });

      return retainDefinitions
        ? attachComponentPropDefinitions(Wrapped, {
            ...(
              Rendered as { [componentPropDefinitionsSymbol]?: InPropsObject }
            )[componentPropDefinitionsSymbol],
            ...normalizeCustomProps(
              (definition.props?.custom ?? {}) as CustomPropsObject,
            ),
            ...Object.fromEntries(
              Object.entries(definition.props?.include ?? {}).flatMap(
                ([key, behavior]) => {
                  if (
                    !allowsComponentPassthrough(behavior) ||
                    !resolvedInProps[key]
                  ) {
                    return [];
                  }

                  return [
                    [
                      key,
                      isIncludedPropRequired(behavior)
                        ? resolvedInProps[key]
                        : optionalDefinition(resolvedInProps[key]),
                    ],
                  ];
                },
              ),
            ),
          })
        : Wrapped;
    }

    const contextComponent = withLayoutContext(
      Component as (props: Record<string, unknown>) => JSX.Element,
    );
    const contextStates = Object.fromEntries(
      Object.entries(stateComponents).map(([key, component]) => {
        const stateDefinition = getSynchronousRenderStateDefinition(
          renderStates[key],
          legacyLayoutProps,
        );

        return [
          key,
          withLayoutContext(
            component,
            stateDefinition
              ? mergeRenderStateProps(legacyLayoutProps, stateDefinition)
              : layoutProps,
            true,
          ),
        ];
      }),
    );
    const previewEnabled =
      !inheritedInspection &&
      (getLayoutDebug(layoutOptions)?.preview ??
        getLayoutDebug(options)?.preview ??
        getLayoutDebug(layout)?.preview) === true;
    const previewTargets = {
      default: contextComponent,
      ...contextStates,
    } as unknown as Record<
      string,
      (props: Record<string, unknown>) => JSX.Element
    >;
    let previewRoot: object;
    const previewOptions = {
      store: inspectionStore,
      layout: layoutId,
      states: stateIds,
      components: previewTargets,
      fixtures: () =>
        (
          previewRoot as Record<symbol, Record<string, Record<string, unknown>>>
        )[layoutPreviewFixtures],
    };
    const exposedStates = previewEnabled
      ? Object.fromEntries(
          Object.entries(contextStates).map(([key, component]) => [
            key,
            createPreviewComponent(component, {
              ...previewOptions,
              state: stateIds.get(key)!,
            }),
          ]),
        )
      : contextStates;
    const createdComponent = Object.assign(
      previewEnabled
        ? createPreviewComponent(contextComponent as never, {
            ...previewOptions,
            state: activeInspection.state,
          })
        : contextComponent,
      {
        displayName: name,
        props: undefined as unknown as Show<
          ResolveRenderProps<CustomProps> &
            ResolvedIncludedComponentProps<
              MergedLayoutInProps<Resources, Options, Composables>,
              IncludeProps
            >
        >,
        resource: undefined as unknown as Resource,
        ...createComposition({
          components: resolvedComposables as Composables | undefined,
          name,
        }),
        ...exposedStates,
        [lazyStatesSymbol]: {
          owner: layoutId,
          Loading: contextStates.Loading,
          Error: contextStates.Error
            ? ({
                error,
                retry,
              }: import('../lazy/types').LazyResourceErrorProps) => (
                <RenderStateRetryContext.Provider value={retry}>
                  <contextStates.Error error={error} retry={retry} />
                </RenderStateRetryContext.Provider>
              )
            : undefined,
        },
        [definedResourceLayoutComponentSymbol]: true as const,
      },
    );

    previewRoot = createdComponent;

    inspectionStore.attach(createdComponent);

    const rootComponent = attachComponentPropDefinitions(createdComponent, {
      ...(contextRuntime
        ? normalizeCustomProps(
            (contextRuntime.definition.props?.custom ??
              {}) as CustomPropsObject,
          )
        : {}),
      ...customLayoutProps,
      ...includedComponentDefinitions,
      ...Object.fromEntries(
        Object.entries(contextRuntime?.definition.props?.include ?? {}).flatMap(
          ([key, behavior]) => {
            if (
              !allowsComponentPassthrough(behavior) ||
              !resolvedInProps[key]
            ) {
              return [];
            }

            return [
              [
                key,
                isIncludedPropRequired(behavior)
                  ? resolvedInProps[key]
                  : optionalDefinition(resolvedInProps[key]),
              ],
            ];
          },
        ),
      ),
    } as InPropsObject);

    if (namespace) {
      if (Object.prototype.hasOwnProperty.call(stateComponents, 'Root')) {
        throw new LayoutConfigurationError(
          'Render state name "Root" is reserved when namespace is true',
        );
      }

      return {
        Root: rootComponent,
        ...exposedStates,
      };
    }

    return rootComponent;
  }) as unknown as CreateResourceLayoutFnImpl<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    Render extends Record<string, unknown> ? Render : {}
  >;

  const createTopLevelMakeComposable = () => {
    return (options: Record<string, unknown>) => {
      const layout = definedResourceLayout({
        ...options,
        namespace: false,
      } as never);

      if (
        !('makeComposable' in layout) ||
        typeof layout.makeComposable !== 'function'
      ) {
        throw new LayoutConfigurationError(
          'makeComposable requires composables to be defined in the layout',
        );
      }

      return (layout.makeComposable as () => unknown)();
    };
  };

  function getComponentPropDefinitions(resource: LayoutResourceKey<Resources>) {
    const componentName = 'ScopedResourceComponent';
    const resolvedOptions = resolveOptionDefinitions(
      inProps,
      resourceKeys,
      componentName,
    );
    const { resolvedInProps } = splitLayoutInProps(
      optionDefinitions(resolvedOptions),
    );
    const renderStates = (
      typeof layout.render === 'function'
        ? {
            default: layout.render,
          }
        : layout.render
    ) as Record<string, unknown>;
    const defaultState = getSynchronousRenderStateDefinition(
      renderStates.default,
      layout.props,
    );
    const stateReferences = createStateReferences(renderStates);
    const defaultComposables =
      layout.composables || defaultState?.composables
        ? (create: CreateLayoutComposable<LayoutResourceKey<Resources>>) => ({
            ...(layout.composables?.(create, stateReferences) ?? {}),
            ...defaultState?.composables?.(create as never, stateReferences),
          })
        : undefined;
    const resolvedComposables = defaultComposables
      ? resolveLayoutComposables(defaultComposables, {
          resource,
          name: componentName,
          capitalize,
        })
      : undefined;

    for (const {
      props: presetPropDefinitions,
    } of collectComposablePresetEntries(resolvedComposables)) {
      Object.assign(resolvedInProps, presetPropDefinitions);
    }

    return Object.assign(
      isStandardSchema(resolvedOptions)
        ? optionDefinitions(resolvedOptions)
        : resolvedInProps,
      ...(contextRuntime
        ? [
            normalizeCustomProps(
              (contextRuntime.definition.props?.custom ??
                {}) as CustomPropsObject,
            ),
          ]
        : []),
      normalizeCustomProps(
        (defaultState
          ? mergeRenderStateProps(layout.props, defaultState)
          : layout.props
        )?.custom ?? {},
      ),
    );
  }

  const { createLayoutForResourceBuilder, forResource } = createForResource<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >({
    createResourceLayout: definedResourceLayout as never,
    resolveLayoutOptionDefaults,
  });
  const forResources = createForResources<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >({
    resources,
    createLayoutForResource: createLayoutForResourceBuilder,
    ...(layout.composables
      ? {
          createMakeComposableLayout: createTopLevelMakeComposable,
        }
      : {}),
    createResourceLayout: definedResourceLayout as never,
    getComponentPropDefinitions,
    optionSchema: isStandardSchema(inProps)
      ? (inProps as OptionSchema)
      : undefined,
    lazyEnvironment: {
      store: inheritedInspection?.store ?? inspection!.store,
      parent: inheritedInspection?.layout ?? inspection!.definition,
      defaults: getLazyDefaults,
      lazyErrorReporter,
      states(resource, props) {
        if (
          typeof layout.render !== 'object' ||
          !layout.render ||
          !('Loading' in layout.render || 'Error' in layout.render)
        ) {
          return {};
        }
        const root = definedResourceLayout({
          ...(contextRuntime ? getRawSchemaInputs(props) : props),
          resource,
          namespace: false,
          name: capitalize(resource),
        } as never) as unknown as {
          [lazyStatesSymbol]: LazyResourceStates & { owner?: string };
        };

        return root[lazyStatesSymbol];
      },
    },
  });

  const createResourceLayoutExtras: {
    forResource: CreateLayoutForResource<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >;
    forResources: CreateResourceLayoutForResourcesFn<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >;
    makeComposable?: ReturnType<typeof createTopLevelMakeComposable>;
  } = {
    forResource,
    forResources,
  };

  if (layout.composables) {
    createResourceLayoutExtras.makeComposable = createTopLevelMakeComposable();
  }

  const createResourceLayout = Object.assign(
    definedResourceLayout,
    createResourceLayoutExtras,
  ) as unknown as CreateResourceLayoutFn<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    Render extends Record<string, unknown> ? Render : {}
  >;

  const createResourceLinks = createResourceLinksFn(resources);

  return (inspection?.store.attach ?? ((value: object) => value))({
    createResourceConfig,
    createResourceLayout,
    createResourceLinks,
    resources: resourcesAccessor,
    ResourceProvider,
    useResource,
  }) as DefinedResourceLayout<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    Render extends Record<string, unknown> ? Render : {}
  >;
}

/**
 * Factory returned by {@link DefineResourceLayout.forResources}.
 */
export type DefineResourceLayoutForResourcesFactory<
  in out BaseResources extends NonEmptyResources,
> = {
  <
    const Render extends { default: unknown } & Record<string, unknown>,
    const ExtraResources extends ReadonlyArray<ResourceDefinition> = [],
    Options extends InPropsDefinition<[...BaseResources, ...ExtraResources]> =
      {},
    Composables extends ComposableComponents = {},
    Namespace extends boolean = false,
  >(
    options: Omit<
      CreateViewMapRenderStatesOptions<
        [...BaseResources, ...ExtraResources],
        Options,
        Composables,
        {},
        {},
        Render,
        Namespace
      >,
      'resources'
    > & { resources?: AssertUnreservedResources<ExtraResources> },
  ): DefinedResourceLayoutFromStates<
    [...BaseResources, ...ExtraResources],
    Options,
    Composables,
    Render,
    Namespace
  >;
  <
    const ExtraResources extends ReadonlyArray<ResourceDefinition> = [],
    Options extends InPropsDefinition<[...BaseResources, ...ExtraResources]> =
      {},
    Composables extends ComposableComponents = {},
    const IncludeProps extends LayoutIncludeProps<
      [...BaseResources, ...ExtraResources],
      Options,
      Composables
    > = {},
    CustomProps extends CustomPropsObject = {},
    Namespace extends boolean = false,
  >(
    options: Omit<
      CreateViewMapFunctionRenderOptions<
        [...BaseResources, ...ExtraResources],
        Options,
        Composables,
        IncludeProps,
        CustomProps,
        Namespace
      >,
      'resources'
    > & { resources?: AssertUnreservedResources<ExtraResources> },
  ): DefinedResourceLayout<
    [...BaseResources, ...ExtraResources],
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    {},
    Namespace
  >;
};

/**
 * Binds one or more resources, then accepts the remaining
 * {@link defineResourceLayout} options (with optional extra `resources`).
 */
export type DefineResourceLayoutForResources = <
  const Resources extends NonEmptyResources,
>(
  ...resources: Resources
) => DefineResourceLayoutForResourcesFactory<Resources>;

type IntersectStates<Union> = (
  Union extends unknown ? (value: Union) => void : never
) extends (value: infer Intersection) => void
  ? Intersection
  : {};

type AllStateComposables<States> =
  IntersectStates<
    {
      [State in keyof States]: RenderStateComposables<
        UnwrapRenderState<States[State]>
      >;
    }[keyof States]
  > extends infer Components extends ComposableComponents
    ? Components
    : {};

type UnionKeys<U> = U extends unknown ? keyof U : never;

type UnionValue<U, K extends PropertyKey> = U extends unknown
  ? K extends keyof U
    ? U[K]
    : never
  : never;

type CombinedInclude<
  Value,
  Normalized = NormalizedIncludedPropBehavior<Value>,
> = [
  Extract<Normalized, true | { visibility: 'required'; passthrough: 'config' }>,
] extends [never]
  ? 'optional' extends Normalized
    ? 'optional'
    : [Extract<Normalized, { visibility: 'optional' }>] extends [never]
      ? Value
      : 'optional'
  : true;

type AllStateIncludes<
  States,
  Union = {
    [State in keyof States]: RenderStateIncludeProps<States[State]>;
  }[keyof States],
> = { [K in UnionKeys<Union>]: CombinedInclude<UnionValue<Union, K>> };

export type MergeContract<Base, Local> = Omit<Base, keyof Local> & Local;

type PlainStateWithDefaults<
  Input,
  IncludeProps,
  CustomProps extends CustomPropsObject,
> = UnwrapRenderState<Input> & {
  props: {
    include: UnwrapRenderState<Input> extends {
      [declaredStatePropsSymbol]: { include: infer Declared };
    }
      ? MergeContract<
          MergeContract<RenderStateIncludeProps<Input>, IncludeProps>,
          Declared
        >
      : MergeContract<IncludeProps, RenderStateIncludeProps<Input>>;
    custom: UnwrapRenderState<Input> extends {
      [declaredStatePropsSymbol]: { custom: infer Declared };
    }
      ? MergeContract<
          MergeContract<RenderStateCustomProps<Input>, CustomProps>,
          Declared
        >
      : MergeContract<CustomProps, RenderStateCustomProps<Input>>;
  };
};

type StateWithDefaults<
  Input,
  IncludeProps,
  CustomProps extends CustomPropsObject,
> = Input extends import('./render-state').DeferredRenderState<
  infer D extends AnyRenderStateDefinition
>
  ? import('./render-state').DeferredRenderState<
      PlainStateWithDefaults<D, IncludeProps, CustomProps>
    >
  : Input extends import('./render-state').LazyRenderState<
        infer D extends AnyRenderStateDefinition
      >
    ? import('./render-state').LazyRenderState<
        PlainStateWithDefaults<D, IncludeProps, CustomProps>
      >
    : PlainStateWithDefaults<Input, IncludeProps, CustomProps>;

type StatesWithDefaults<
  States,
  IncludeProps,
  CustomProps extends CustomPropsObject,
> = {
  [K in keyof States]: StateWithDefaults<States[K], IncludeProps, CustomProps>;
};

export type DefinedResourceLayoutFromStates<
  in out Resources extends ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources>,
  in out Composables extends ComposableComponents,
  in out Render extends { default: unknown },
  out DefaultNamespace extends boolean = false,
  in out BaseInclude extends LayoutIncludeProps<
    Resources,
    Options,
    Composables
  > = {},
  in out BaseCustom extends CustomPropsObject = {},
  out Naming extends LayoutNameInput<any, any> | undefined = undefined,
> = DefinedResourceLayout<
  Resources,
  Options,
  Composables & AllStateComposables<Render>,
  AllStateIncludes<
    StatesWithDefaults<Render, BaseInclude, BaseCustom>
  > extends infer Include extends LayoutIncludeProps<
    Resources,
    Options,
    Composables & AllStateComposables<Render>
  >
    ? Include
    : {},
  MergeContract<BaseCustom, RenderStateCustomProps<Render['default']>>,
  StatesWithDefaults<Render, BaseInclude, BaseCustom>,
  DefaultNamespace,
  Naming
>;

/** Defines either a render-state map or a single render callback. */
export type DefineResourceLayoutFn = {
  // State maps come first so empty objects receive state-key completions.
  <
    const Resources extends ReadonlyArray<ResourceDefinition>,
    const Render extends { default: unknown } & Record<string, unknown>,
    Options extends InPropsDefinition<Resources> = {},
    Composables extends ComposableComponents = {},
    Namespace extends boolean = false,
    const IncludeProps extends LayoutIncludeProps<
      Resources,
      Options,
      Composables
    > = {},
    CustomProps extends CustomPropsObject = {},
    const Naming extends
      | LayoutNameInput<LayoutResourceKey<Resources>>
      | undefined = undefined,
  >(
    options: CreateViewMapRenderStatesOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps,
      Render,
      Namespace,
      Naming
    >,
  ): DefinedResourceLayoutFromStates<
    Resources,
    Options,
    Composables,
    Render,
    Namespace,
    IncludeProps,
    CustomProps,
    Naming
  >;
  <
    const Resources extends ReadonlyArray<ResourceDefinition>,
    Options extends InPropsDefinition<Resources> = {},
    Composables extends ComposableComponents = {},
    const IncludeProps extends LayoutIncludeProps<
      Resources,
      Options,
      Composables
    > = {},
    CustomProps extends CustomPropsObject = {},
    Namespace extends boolean = false,
    const Naming extends
      | LayoutNameInput<LayoutResourceKey<Resources>>
      | undefined = undefined,
  >(
    options: CreateViewMapFunctionRenderOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps,
      Namespace,
      Naming
    >,
  ): DefinedResourceLayout<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    {},
    Namespace,
    Naming
  >;
};

/**
 * Captures a `resources` array with its literal tuple type intact, so it can be
 * declared separately from the `defineResourceLayout` call without needing an
 * `as const` assertion.
 */
export type DefineResourcesFn = <
  const Resources extends ReadonlyArray<ResourceDefinition>,
>(
  ...resources: Resources
) => Resources;

export type DefineResourceLayout = DefineResourceLayoutFn & {
  /**
   * Starts an immutable builder with resources, options, and shared defaults.
   */
  config: DefineResourceLayoutConfigFn;
  forResources: DefineResourceLayoutForResources;
  /**
   * Builds a strongly-typed `resources` array to pass to `defineResourceLayout`
   * (or `defineResourceLayout.forResources`) without an `as const` assertion.
   */
  defineResources: DefineResourcesFn;
  /**
   * Like {@link defineResourceLayout}, but also returns a `Shell` component.
   *
   * With plain `defineResourceLayout`, every page is wrapped in its own
   * `createResourceLayout` component, so navigating between resources unmounts
   * one page component and mounts another — the shared chrome the `render`
   * produces (a sidebar, a header, subscriptions, observers) is rebuilt every
   * time. `withLayout` splits that chrome into a `shell` that mounts once,
   * above the router outlet, and stays mounted across navigation; pages mount
   * and unmount inside it and report their resource up automatically.
   */
  withLayout: DefineResourceLayoutWithLayoutFn;
};

function defineResourceLayoutForResources<
  const Resources extends NonEmptyResources,
>(
  ...baseResources: Resources
): DefineResourceLayoutForResourcesFactory<Resources> {
  return ((
    options: Omit<CreateViewMapOptions<Resources>, 'resources'> & {
      resources?: ReadonlyArray<ResourceDefinition>;
    },
  ) => {
    const { resources: extraResources, ...rest } = options;
    const resources = extraResources
      ? [...baseResources, ...extraResources]
      : [...baseResources];

    return defineResourceLayoutImpl({
      ...rest,
      resources,
    } as never);
  }) as unknown as DefineResourceLayoutForResourcesFactory<Resources>;
}

/* -------------------------------------------------------------------------- */
/*  defineResourceLayout.withLayout — a once-mounted application shell        */
/* -------------------------------------------------------------------------- */

/**
 * Render context passed as the second argument to
 * {@link ShellLayoutDefinition.render}.
 *
 * The same shape as a per-resource `render` context (`composables`,
 * `resources`, `name`, `inProps`), with two differences that follow from the
 * shell being mounted once above the router outlet rather than per page:
 *
 * - `resource` / `resources.current` are `LayoutResourceKey | undefined`. The
 *   shell outlives any single page, so the current resource is whatever the
 *   mounted page last reported (or the `resource` prop, or nothing yet).
 * - `children` is the shell's content region. Render it where page content
 *   belongs; it is already wrapped so mounted pages report their resource back.
 */
export interface ShellRenderContext<
  Resources extends ReadonlyArray<ResourceDefinition>,
  ShellComposables extends ComposableComponents,
  SharedContext = undefined,
> extends RenderContextBase<ShellComposables, SharedContext> {
  /**
   * The resource currently rendered in the outlet, or `undefined` when no
   * per-resource page is mounted and no `resource` prop was passed.
   */
  resource: LayoutResourceKey<Resources> | undefined;
  /**
   * Resources accessor for this definition. `current` follows `resource` above
   * and may be `undefined`.
   */
  resources: LayoutResourcesAccessor<Resources> & {
    readonly current: LayoutResourceKey<Resources> | undefined;
  };
  /**
   * The shell's content region — typically a router `<Outlet />`. Render it
   * where page content belongs.
   */
  children?: ReactNode;
}

/**
 * The `shell` block of a {@link defineResourceLayout.withLayout} call: the
 * chrome that mounts once and stays mounted while pages navigate inside it.
 *
 * Mirrors {@link LayoutDefinition} (`props`, `composables`, `render`) so the
 * two blocks read the same, plus an optional `name`.
 */
export interface ShellLayoutDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  ShellComposables extends ComposableComponents,
  ShellIncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    ShellComposables
  >,
  ShellCustomProps extends CustomPropsObject,
  SharedContext = undefined,
> extends RenderDefinition<
  LayoutProps<
    Resources,
    Options,
    ShellComposables,
    ShellIncludeProps,
    ShellCustomProps
  >,
  (
    create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
  ) => ShellComposables,
  (
    props: LayoutRenderProps<
      Resources,
      Options,
      ShellComposables,
      ShellIncludeProps,
      ShellCustomProps
    >,
    context: ShellRenderContext<Resources, ShellComposables, SharedContext>,
  ) => JSX.Element
> {
  /**
   * Stable name for the shell component (React DevTools) and the base for any
   * resource-scoped composable names. Defaults to `'ResourceLayoutShell'`.
   */
  name?: string;
}

/**
 * Props accepted by the `Shell` component from
 * {@link defineResourceLayout.withLayout}.
 */
export type ResourceLayoutShellProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  ShellComposables extends ComposableComponents,
  ShellIncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    ShellComposables
  >,
  ShellCustomProps extends CustomPropsObject,
  ContextIncludeProps extends LayoutIncludeProps<Resources, Options, {}> = {},
  ContextCustomProps extends CustomPropsObject = {},
> = ShowCallable<
  (Options extends OptionSchema
    ? import('@jfdevelops/react-layout-validator').StandardSchemaV1.InferInput<Options>
    : {}) &
    ResolveCallProps<ShellCustomProps> &
    ('children' extends keyof ContextCustomProps
      ? ResolveCallProps<ContextCustomProps>
      : Omit<ResolveCallProps<ContextCustomProps>, 'children'>) &
    ResolvedIncludedComponentProps<
      MergedLayoutInProps<Resources, Options, {}>,
      ContextIncludeProps
    > &
    ResolvedIncludedComponentProps<
      MergedLayoutInProps<Resources, Options, ShellComposables>,
      ShellIncludeProps
    > & {
      /**
       * The resource the shell renders for. Overrides the value reported by the
       * page mounted in `children`. Always available — pass it from tests,
       * stories, or a route that renders non-library content but still wants
       * the shell.
       */
      resource?: LayoutResourceKey<Resources>;
    }
>;

/**
 * The once-mounted application shell returned from
 * {@link defineResourceLayout.withLayout}. Wrap the router outlet with it.
 */
export type ResourceLayoutShellComponent<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  ShellComposables extends ComposableComponents = {},
  ShellIncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    ShellComposables
  > = {},
  ShellCustomProps extends CustomPropsObject = {},
  ContextIncludeProps extends LayoutIncludeProps<Resources, Options, {}> = {},
  ContextCustomProps extends CustomPropsObject = {},
> = BaseComponent<
  string,
  ResourceLayoutShellProps<
    Resources,
    Options,
    ShellComposables,
    ShellIncludeProps,
    ShellCustomProps,
    ContextIncludeProps,
    ContextCustomProps
  >
> & {
  (
    props: ResourceLayoutShellProps<
      Resources,
      Options,
      ShellComposables,
      ShellIncludeProps,
      ShellCustomProps,
      ContextIncludeProps,
      ContextCustomProps
    >,
  ): JSX.Element;
};

/**
 * Inputs to the shared context producer, using shell resource semantics.
 */
export type LayoutContextRenderContext<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = Pick<
  ShellRenderContext<Resources, {}>,
  'resource' | 'resources' | 'name' | 'inProps'
>;

/**
 * Props and a hook-compatible producer for the shared layout value.
 */
export interface LayoutContextDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  IncludeProps extends LayoutIncludeProps<Resources, Options, {}> = {},
  CustomProps extends CustomPropsObject = {},
  Value = unknown,
> {
  /**
   * Inputs supplied on the owning layout or Shell and resolved before the producer runs.
   */
  props?: LayoutProps<Resources, Options, {}, IncludeProps, CustomProps> & {
    include?: {
      [Key in keyof IncludeProps]: Key extends keyof InferredInProps<
        Resources,
        Options
      >
        ? IncludeProps[Key]
        : never;
    };
  };
  /**
   * A custom hook that returns shared data instead of JSX.
   */
  render: (
    props: LayoutRenderProps<Resources, Options, {}, IncludeProps, CustomProps>,
    context: LayoutContextRenderContext<Resources>,
  ) => Value;
}

/**
 * Options for {@link defineResourceLayout.withLayout}: everything
 * {@link defineResourceLayout} accepts, plus a required `shell`, and with the
 * per-resource `layout.render` made optional.
 */
export interface CreateResourceLayoutWithLayoutOptions<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  ShellComposables extends ComposableComponents = {},
  ShellIncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    ShellComposables
  > = {},
  ShellCustomProps extends CustomPropsObject = {},
  Render = LayoutRenderFunction<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps
  >,
  Namespace extends boolean = false,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    LayoutNameInput<LayoutResourceKey<Resources>>,
  ContextIncludeProps extends LayoutIncludeProps<Resources, Options, {}> = {},
  ContextCustomProps extends CustomPropsObject = {},
  SharedContext = undefined,
> extends ResourceLayoutConfig<Resources, Options, Namespace, Naming> {
  /**
   * Props that the shell and the per-resource layout can opt into through
   * `props.include`, so either side can draw from the same definitions.
   */
  options?: Options;
  /**
   * The once-mounted shell. The returned `Shell` wraps the router outlet and
   * stays mounted across resource navigation, so its composables (a persistent
   * sidebar, header, breadcrumb container, …) keep their state and DOM while
   * pages mount and unmount inside it.
   */
  shell: ShellLayoutDefinition<
    Resources,
    Options,
    ShellComposables,
    ShellIncludeProps,
    ShellCustomProps,
    SharedContext
  >;
  /**
   * Per-resource content. Optional here: when the shell renders the whole
   * chrome, a page is just a slot — omit `render` and the generated component
   * renders its own `children` into the shell's outlet. Provide it to give a
   * resource its own header, actions, or per-page structure.
   */
  layout?: Omit<
    LayoutDefinition<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps
    >,
    'render'
  > & {
    render?:
      | LayoutRenderFunction<
          Resources,
          Options,
          Composables,
          IncludeProps,
          CustomProps,
          RenderStateName,
          SharedContext
        >
      | (Render extends (...args: any[]) => any
          ? never
          : Render &
              ContextualInlineRenderStates<
                Resources,
                Options,
                Composables,
                SharedContext
              >);
  };
}

/**
 * {@link DefinedResourceLayout} plus the once-mounted `Shell`.
 */
export type DefinedResourceLayoutWithShell<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents = {},
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables> = {},
  CustomProps extends CustomPropsObject = {},
  ShellComposables extends ComposableComponents = {},
  ShellIncludeProps extends LayoutIncludeProps<
    Resources,
    Options,
    ShellComposables
  > = {},
  ShellCustomProps extends CustomPropsObject = {},
  States = {},
  DefaultNamespace extends boolean = false,
  DefaultNaming extends LayoutNameInput<any, any> | undefined = undefined,
  ContextIncludeProps extends LayoutIncludeProps<Resources, Options, {}> = {},
  ContextCustomProps extends CustomPropsObject = {},
> = DefinedResourceLayout<
  Resources,
  Options,
  Composables,
  IncludeProps,
  CustomProps,
  States,
  DefaultNamespace,
  DefaultNaming
> & {
  /**
   * The application shell. Mount it once, wrapping the router outlet:
   *
   * ```tsx
   * function AdminRoute() {
   *   const resource = Route.useParams({ select: (p) => p.resource });
   *   return (
   *     <Shell resource={resource}>
   *       <Outlet />
   *     </Shell>
   *   );
   * }
   * ```
   *
   * Passing `resource` is optional: a page created by `createResourceLayout`
   * reports its own resource to the shell automatically. Pass it for routes
   * that render non-library content, or in tests and stories.
   */
  Shell: ResourceLayoutShellComponent<
    Resources,
    Options,
    ShellComposables,
    ShellIncludeProps,
    ShellCustomProps,
    ContextIncludeProps,
    ContextCustomProps
  >;
};

/**
 * Signature of {@link defineResourceLayout.withLayout}.
 */
// Preserve state-key completions while the caller is building an empty map.
export type DefineResourceLayoutWithLayoutFn = {
  <
    const Resources extends ReadonlyArray<ResourceDefinition>,
    const Render extends { default: unknown } & Record<string, unknown>,
    Options extends InPropsDefinition<Resources> = {},
    Composables extends ComposableComponents = {},
    ShellComposables extends ComposableComponents = {},
    const ShellIncludeProps extends LayoutIncludeProps<
      Resources,
      Options,
      ShellComposables
    > = {},
    ShellCustomProps extends CustomPropsObject = {},
    Namespace extends boolean = false,
    const Naming extends
      | LayoutNameInput<LayoutResourceKey<Resources>>
      | undefined = undefined,
  >(
    options: Omit<
      CreateResourceLayoutWithLayoutOptions<
        Resources,
        Options,
        Composables,
        {},
        {},
        ShellComposables,
        ShellIncludeProps,
        ShellCustomProps,
        LayoutRenderFunction<Resources, Options, Composables, {}, {}>,
        Namespace,
        Naming
      >,
      'layout'
    > & {
      layout: CreateViewMapRenderStatesOptions<
        Resources,
        Options,
        Composables,
        {},
        {},
        Render,
        Namespace
      >['layout'];
    },
  ): DefinedResourceLayoutFromStates<
    Resources,
    Options,
    Composables,
    Render,
    Namespace,
    {},
    {},
    Naming
  > & {
    Shell: ResourceLayoutShellComponent<
      Resources,
      Options,
      ShellComposables,
      ShellIncludeProps,
      ShellCustomProps
    >;
  };
  <
    const Resources extends ReadonlyArray<ResourceDefinition>,
    Options extends InPropsDefinition<Resources> = {},
    Composables extends ComposableComponents = {},
    const IncludeProps extends LayoutIncludeProps<
      Resources,
      Options,
      Composables
    > = {},
    CustomProps extends CustomPropsObject = {},
    ShellComposables extends ComposableComponents = {},
    const ShellIncludeProps extends LayoutIncludeProps<
      Resources,
      Options,
      ShellComposables
    > = {},
    ShellCustomProps extends CustomPropsObject = {},
    Namespace extends boolean = false,
    const Naming extends
      | LayoutNameInput<LayoutResourceKey<Resources>>
      | undefined = undefined,
  >(
    options: CreateResourceLayoutWithLayoutOptions<
      Resources,
      Options,
      Composables,
      IncludeProps,
      CustomProps,
      ShellComposables,
      ShellIncludeProps,
      ShellCustomProps,
      LayoutRenderFunction<
        Resources,
        Options,
        Composables,
        IncludeProps,
        CustomProps
      >,
      Namespace,
      Naming
    >,
  ): DefinedResourceLayoutWithShell<
    Resources,
    Options,
    Composables,
    IncludeProps,
    CustomProps,
    ShellComposables,
    ShellIncludeProps,
    ShellCustomProps,
    {},
    Namespace,
    Naming
  >;
};

/**
 * Loose runtime shape of a `shell` block, used by the impl below.
 */
interface ShellLayoutRuntime extends RenderDefinition<
  PropsContract<Record<string, unknown>, Record<string, unknown>>,
  (create: unknown) => ComposableComponents,
  (
    props: Record<string, unknown>,
    context: Record<string, unknown>,
  ) => JSX.Element
> {
  name?: string;
}

type ShellPropsPlan = ReturnType<typeof createShellPropsPlan>;

/**
 * Prepares everything about a shell or shared context block's prop contract
 * that does not depend on the props of one render.
 */
function createShellPropsPlan(
  definition: Pick<ShellLayoutRuntime, 'props'>,
  resolvedOptions: ReturnType<typeof resolveOptionDefinitions>,
  resolvedInProps: Record<string, PropDefinition>,
  splitInProps: Record<string, unknown>,
  name: string,
  resolvedComposables?: ComposableComponents,
) {
  const includeProps = definition.props?.include;
  const includePropKeys = Object.keys(includeProps ?? {});
  const rootOptionSchema = isStandardSchema(resolvedOptions)
    ? (resolvedOptions as OptionSchema)
    : undefined;
  const definitions: Record<string, unknown> = rootOptionSchema
    ? Object.assign(
        schemaOptionDefinitions(rootOptionSchema, includePropKeys),
        resolvedInProps,
      )
    : {
        ...resolvedInProps,
      };
  const presetEntries = collectComposablePresetEntries(resolvedComposables);

  // Fields of a whole-object schema are validated by that schema.
  if (!rootOptionSchema) {
    warnConflictingOptionDefinitions(name, resolvedInProps, presetEntries);
  }

  for (const { props: presetPropDefinitions } of presetEntries) {
    Object.assign(definitions, presetPropDefinitions);
  }

  return {
    name,
    includeProps,
    includePropKeys,
    rootOptionSchema,
    definitions,
    presetEntries,
    splitInProps,
    validateCustomProps: createCustomPropsValidator(
      normalizeCustomProps(
        (definition.props?.custom ?? {}) as CustomPropsObject,
      ),
    ),
  };
}

/**
 * Resolves a shell or shared context block using the same prop contract.
 */
function resolveShellRenderProps(
  plan: ShellPropsPlan,
  props: Record<string, unknown>,
  resource: string | undefined,
  rootInputs: Record<string, unknown>,
  rootValues: Record<string, unknown> | undefined,
  configValues?: Record<string, unknown>,
  applyConfigDefaults = false,
) {
  const {
    name,
    includeProps,
    includePropKeys,
    rootOptionSchema,
    presetEntries,
    splitInProps,
    validateCustomProps,
  } = plan;
  const validationContext = {
    layoutName: name,
    resource: resource ?? '',
  };
  const definitions =
    rootOptionSchema && rootValues
      ? withValidatedFields(rootOptionSchema, plan.definitions, rootValues)
      : plan.definitions;

  // Included props: definition-time defaults from `options`, overridden by
  // anything passed to `<Shell>` (component passthrough). Computed before
  // preset validation so config-passthrough includes can reuse the defaults.
  const includedPropDefinitions = pick(definitions, includePropKeys) as Record<
    string,
    unknown
  >;
  const includedPropValues = {
    ...resolvePropDefinitionValues(includedPropDefinitions),
  } as Record<string, unknown>;

  for (const key of includePropKeys) {
    const definition = definitions[key];
    const suppliedKey = suppliedPropKey(key, definition);
    const behavior = includeProps?.[key];
    const callSiteValue = allowsComponentPassthrough(behavior)
      ? readSuppliedProp(props, key, suppliedKey)
      : undefined;
    // Config passthrough has no create-time call on Shell; still honour
    // literal / split defaults from `options` when present.
    const configValue = allowsConfigPassthrough(behavior)
      ? (readSuppliedProp(configValues, key, suppliedKey) ??
        (
          {
            ...includedPropValues,
            ...splitInProps,
          } as Record<string, unknown>
        )[key])
      : undefined;
    const splitValue = key in splitInProps ? splitInProps[key] : undefined;
    const value = rootValues
      ? rootValues[key]
      : isStandardSchema(definition)
        ? allowsComponentPassthrough(behavior) &&
          hasSuppliedProp(props, key, suppliedKey)
          ? readSuppliedProp(props, key, suppliedKey)
          : configValue !== undefined
            ? configValue
            : splitValue
        : (callSiteValue ?? configValue ?? splitValue);

    if (value !== undefined) {
      includedPropValues[key] = value;
    }
  }

  // Preset props: Shell has no create-time call. Component-passthrough values
  // come from `<Shell>` props; config-passthrough values only from definition
  // defaults. Required config includes without a default are omitted from
  // validation — they are not typed on Shell and cannot be supplied.
  const composablePresetProps = Object.fromEntries(
    presetEntries.map(({ key, props: presetPropDefinitions }) => {
      const entries = Object.entries(presetPropDefinitions);
      const validatedDefinitions = Object.fromEntries(
        entries.filter(([propKey]) => {
          const behavior = includeProps?.[propKey];

          if (behavior === undefined) {
            return true;
          }

          if (allowsComponentPassthrough(behavior)) {
            return true;
          }

          if (allowsConfigPassthrough(behavior)) {
            return includedPropValues[propKey] !== undefined;
          }

          return false;
        }),
      );
      const values = Object.fromEntries(
        entries.flatMap(([propKey, definition]) => {
          if (rootValues && Object.hasOwn(rootValues, propKey)) {
            if (!isStandardSchema(definition)) {
              return [[propKey, rootValues[propKey]]];
            }

            return Object.hasOwn(rootInputs, propKey)
              ? [[propKey, rootInputs[propKey]]]
              : [];
          }

          if (propKey in props) {
            return [[propKey, props[propKey]]];
          }

          if (includedPropValues[propKey] !== undefined) {
            return [[propKey, includedPropValues[propKey]]];
          }

          return [];
        }),
      );

      for (const [propKey, definition] of Object.entries(
        validatedDefinitions,
      )) {
        if (
          !isStandardSchema(definition) ||
          !rootValues ||
          !Object.hasOwn(rootValues, propKey) ||
          Object.hasOwn(rootInputs, propKey)
        ) {
          continue;
        }

        try {
          // Prefer the preset's own default when it accepts an omitted input.
          const omittedValues: Record<string, unknown> = {};
          const defaulted = validateProps(
            {
              [propKey]: definition,
            },
            omittedValues,
            validationContext,
          );

          if (
            defaulted[propKey] === undefined &&
            rootValues[propKey] !== undefined
          ) {
            values[propKey] = rootValues[propKey];
          } else {
            values[propKey] = defaulted[propKey];
            delete validatedDefinitions[propKey];
          }
        } catch (error) {
          if (!(error instanceof PropError)) {
            throw error;
          }

          // Required presets may instead consume a defaulted/transformed option.
          values[propKey] = rootValues[propKey];
        }
      }

      return [
        key,
        validateProps(
          validatedDefinitions as Record<string, PropDefinition>,
          values,
          validationContext,
        ),
      ];
    }),
  );

  const validatedCustomProps = validateCustomProps(props, validationContext);

  const defaultedIncludedProps: Record<string, unknown> = {};

  for (const [key, definition] of Object.entries(includedPropDefinitions)) {
    if (
      !applyConfigDefaults ||
      includedPropValues[key] !== undefined ||
      !allowsConfigPassthrough(includeProps?.[key]) ||
      allowsComponentPassthrough(includeProps?.[key]) ||
      !isStandardSchema(definition)
    ) {
      continue;
    }

    try {
      Object.assign(
        defaultedIncludedProps,
        validateProps(
          {
            [key]: definition,
          },
          {},
          validationContext,
        ),
      );
    } catch (error) {
      if (!(error instanceof PropError)) {
        throw error;
      }

      // A missing config input without a schema default remains omitted.
    }
  }

  const requiredIncludedDefinitions = Object.fromEntries(
    Object.entries(includedPropDefinitions).filter(([key]) => {
      const behavior = includeProps?.[key];

      if (
        Object.hasOwn(defaultedIncludedProps, key) ||
        !isIncludedPropRequired(behavior)
      ) {
        return false;
      }

      // Component passthrough stays required on `<Shell>` (and is typed there).
      if (allowsComponentPassthrough(behavior)) {
        return true;
      }

      // Config passthrough: only require when a definition-time value exists.
      return includedPropValues[key] !== undefined;
    }),
  );
  const optionalIncludedDefinitions = Object.fromEntries(
    Object.entries(includedPropDefinitions).filter(
      ([key]) =>
        !isIncludedPropRequired(includeProps?.[key]) &&
        includedPropValues[key] !== undefined,
    ),
  );
  const validatedIncludedProps = {
    ...validateProps(
      {
        ...requiredIncludedDefinitions,
        ...optionalIncludedDefinitions,
      } as Record<string, PropDefinition>,
      includedPropValues,
      validationContext,
    ),
    ...defaultedIncludedProps,
  };
  const renderIncludedProps = Object.fromEntries(
    includePropKeys.flatMap((key) =>
      key in validatedIncludedProps
        ? [
            [
              suppliedPropKey(key, definitions[key]),
              validatedIncludedProps[
                key as keyof typeof validatedIncludedProps
              ],
            ],
          ]
        : [],
    ),
  );

  const renderProps = {
    ...validatedCustomProps,
    ...renderIncludedProps,
  };

  return {
    renderProps,
    composablePresetProps,
  };
}

/**
 * Builds the `Shell` component. Kept beside {@link defineResourceLayoutImpl} so
 * it can reuse the same private prop-resolution helpers.
 *
 * Unlike a per-resource component, the shell re-reads the current resource on
 * every render (reported by the mounted page) so resource-scoped composable
 * *names* can update. Composable *component identities* are resolved once and
 * kept stable: React reconciles by element type, so recreating
 * `composables.Layout` each render would remount wrapWith targets, sidebar
 * state, and the outlet. Display names are synced onto those stable functions
 * when the resource changes.
 *
 * @param shellId - Identity of the owning `withLayout` definition. The shell
 *   only accepts resource reports tagged with this id, so a page or pane from a
 *   different definition rendered in the outlet cannot corrupt its state.
 */
function createResourceLayoutShellComponent(
  resources: ReadonlyArray<ResourceDefinition>,
  inProps: InPropsObject | ((opts: Record<string, unknown>) => InPropsObject),
  shell: ShellLayoutRuntime,
  shellId: symbol,
  contextDefinition?: SharedLayoutContextRuntime,
  sharedContext?: ReturnType<
    typeof createSharedLayoutContext<
      Record<string, unknown>,
      Record<string, unknown>,
      unknown
    >
  >,
) {
  const shellName = shell.name ?? 'ResourceLayoutShell';
  // `resources` is the wide `ResourceDefinition[]` here (not the const generic
  // that `defineResourceLayoutImpl` captures), so the normalize/enum types are
  // erased to keep TS from trying to instantiate them structurally. Only the
  // runtime key list matters — the shell validates against it, it does not
  // surface it in a public type.
  const resourceKeys = Object.keys(
    normalizeResources(resources as never) as Record<string, unknown>,
  );
  const resolvedOptions = resolveOptionDefinitions(
    inProps,
    resourceKeys,
    shellName,
  );
  const { resolvedInProps, splitInProps } = splitLayoutInProps(
    optionDefinitions(resolvedOptions),
  );

  const shellCustomDefinitions = normalizeCustomProps(
    (shell.props?.custom ?? {}) as CustomPropsObject,
  );

  const contextCustomDefinitions = normalizeCustomProps(
    (contextDefinition?.props?.custom ?? {}) as CustomPropsObject,
  );
  const contextPlan =
    contextDefinition &&
    createShellPropsPlan(
      contextDefinition,
      resolvedOptions,
      resolvedInProps,
      splitInProps,
      shellName,
    );
  const useSharedContext =
    sharedContext?.useLayoutContext ?? useNoLayoutContext;

  function RenderShell({
    renderProps,
    renderContext,
    composablePresetProps,
  }: {
    renderProps: Record<string, unknown>;
    renderContext: Record<string, unknown>;
    composablePresetProps: ComposablePresetProps;
  }) {
    const context = useSharedContext();
    const rendered = shell.render(renderProps, {
      ...renderContext,
      context,
    });

    return renderContext.composables ? (
      <LayoutComposablePresetProvider value={composablePresetProps}>
        {rendered}
      </LayoutComposablePresetProvider>
    ) : (
      rendered
    );
  }

  function syncShellComposableDisplayNames(
    stable: ComposableComponents,
    resource: string,
  ) {
    if (!shell.composables) {
      return;
    }

    const named = resolveLayoutComposables(
      shell.composables as never,
      {
        resource,
        name: shellName,
        capitalize,
      } as never,
    ) as ComposableComponents;

    for (const [key, component] of Object.entries(named)) {
      const stableComponent = stable[key];

      if (
        typeof stableComponent === 'function' &&
        typeof component === 'function' &&
        'displayName' in component
      ) {
        (stableComponent as { displayName?: string }).displayName = (
          component as { displayName?: string }
        ).displayName;
      }
    }
  }

  function Shell(props: Record<string, unknown>) {
    const { children: outlet, resource: resourceProp } = props as {
      children: ReactNode;
      resource?: string;
    };

    // Which resource is currently in the outlet. A per-resource page reports its
    // own resource here on mount (see the layout effect in `Component`);
    // `undefined` between pages or on a route with no per-resource layout. An
    // explicit `resource` prop always wins.
    const [reportedResource, setReportedResource] = useState<
      string | undefined
    >(undefined);
    const [reports] = useState(() => new Map<object | undefined, string>());
    const publishResource = useCallback<ResourceLayoutShellPublisher>(
      (resource, ownerId, reporter) => {
        // Ignore reports from components that belong to a different
        // `defineResourceLayout` definition — they share this context but their
        // resource is unrelated to this shell.
        if (ownerId !== shellId) {
          return;
        }

        reports.delete(reporter);

        if (resource !== undefined) {
          reports.set(reporter, resource);
        }

        // The latest page still mounted wins.
        setReportedResource([...reports.values()].at(-1));
      },
      [reports],
    );
    const resource = resourceProp ?? reportedResource;

    // The outlet subtree must not re-render when `reportedResource` changes —
    // only the shell chrome should. Memoising the wrapped element lets React
    // bail out of reconciling the page while, say, the breadcrumb label updates.
    const shellChildren = useMemo(
      () => (
        <ResourceLayoutShellPublisherContext.Provider value={publishResource}>
          {outlet}
        </ResourceLayoutShellPublisherContext.Provider>
      ),
      [outlet, publishResource],
    );

    // Resolve composables once so `<composables.Layout>` keeps a stable element
    // type across Shell re-renders (including the layout-effect resource report).
    // Re-resolving every render would allocate new component functions and React
    // would remount the whole chrome tree. Names still track the live resource
    // via {@link syncShellComposableDisplayNames}.
    const [resolvedComposables] = useState(() =>
      shell.composables
        ? (resolveLayoutComposables(
            shell.composables as never,
            {
              resource: resource ?? '',
              name: shellName,
              capitalize,
            } as never,
          ) as ComposableComponents)
        : undefined,
    );

    const shellPlan = useMemo(
      () =>
        createShellPropsPlan(
          shell,
          resolvedOptions,
          resolvedInProps,
          splitInProps,
          shellName,
          resolvedComposables,
        ),
      [resolvedComposables],
    );

    if (resolvedComposables) {
      syncShellComposableDisplayNames(resolvedComposables, resource ?? '');
    }

    const rootInputs = Object.fromEntries(
      Object.entries(props).filter(
        ([key]) =>
          key !== 'resource' &&
          key !== 'children' &&
          !Object.hasOwn(shellCustomDefinitions, key) &&
          !Object.hasOwn(contextCustomDefinitions, key),
      ),
    );
    const rootValues = isStandardSchema(resolvedOptions)
      ? validateOptionSchema(resolvedOptions as OptionSchema, rootInputs, {
          layoutName: shellName,
          resource: resource ?? '',
        })
      : undefined;
    const { renderProps, composablePresetProps } = resolveShellRenderProps(
      shellPlan,
      props,
      resource,
      rootInputs,
      rootValues,
    );
    // Explicit validators may narrow children to values such as strings.
    if (!isStandardSchema(shell.props?.custom?.children)) {
      renderProps.children = outlet == null ? outlet : shellChildren;
    }
    const renderContext = {
      composables: resolvedComposables,
      resource,
      resources: createLayoutRenderResourcesAccessor(
        resources as ReadonlyArray<ResourceDefinition>,
        resource as never,
      ),
      name: shellName,
      inProps: splitInProps,
      children: shellChildren,
    };

    const rendered = (
      <RenderShell
        renderProps={renderProps}
        renderContext={renderContext}
        composablePresetProps={composablePresetProps}
      />
    );

    if (contextPlan && sharedContext) {
      const { renderProps: contextProps } = resolveShellRenderProps(
        contextPlan,
        props,
        resource,
        rootInputs,
        rootValues,
        undefined,
        true,
      );
      const Provider = sharedContext.Provider;
      const metadata = {
        resource,
        resources: renderContext.resources,
        name: shellName,
        inProps: splitInProps,
      };

      return (
        <Provider props={contextProps} metadata={metadata}>
          {rendered}
        </Provider>
      );
    }

    return rendered;
  }

  return Object.assign(Shell, {
    displayName: shellName,
    props: undefined as never,
  });
}

type SharedLayoutRuntime = {
  definition: SharedLayoutContextRuntime;
  shared: ReturnType<
    typeof createSharedLayoutContext<
      Record<string, unknown>,
      Record<string, unknown>,
      unknown
    >
  >;
};

export interface SharedLayoutContextRuntime {
  props?: ShellLayoutRuntime['props'];
  render: (
    props: Record<string, unknown>,
    context: Record<string, unknown>,
  ) => unknown;
}

/**
 * Implementation of {@link defineResourceLayout.withLayout}. Delegates the
 * config / links / `createResourceLayout` pieces to {@link defineResourceLayoutImpl}
 * and adds the {@link createResourceLayoutShellComponent | Shell}.
 */
function defineResourceLayoutWithLayoutImpl(
  options: Record<string, unknown>,
  context?: SharedLayoutContextRuntime,
): Record<string, unknown> {
  const {
    shell,
    layout,
    resources,
    options: inProps,
  } = options as {
    shell: ShellLayoutRuntime;
    layout?: {
      composables?: unknown;
      props?: { include?: unknown; custom?: Record<string, unknown> };
      render?: (
        props: Record<string, unknown>,
        context: unknown,
      ) => JSX.Element;
    };
    resources: ReadonlyArray<ResourceDefinition>;
    options?:
      | InPropsObject
      | ((opts: Record<string, unknown>) => InPropsObject);
  };

  // The per-resource `render` is optional under `withLayout`. When omitted, the
  // page is a pure content slot: give it a `children` prop (so
  // `<UsersPage>{content}</UsersPage>` type-checks and works) and a render that
  // drops that content into the shell's outlet. An explicit `render` is passed
  // through untouched.
  const resolvedLayout = layout?.render
    ? layout
    : {
        ...layout,
        props: {
          ...layout?.props,
          custom: {
            children: optionalChildren,
            ...(layout?.props?.custom ?? {}),
          },
        },
        render: (pageProps: Record<string, unknown>) => (
          <>{(pageProps.children as ReactNode) ?? null}</>
        ),
      };

  // Ties the shell to the pages created by *its* `createResourceLayout`. Pages
  // from other definitions rendered in the outlet carry a different id (or
  // none) and are ignored by the shell's resource tracking.
  const shellId = Symbol('resourceLayoutShell');
  const sharedContext = context
    ? createSharedLayoutContext(context.render)
    : undefined;

  const base = defineResourceLayoutImpl({
    [layoutDebug]: getLayoutDebug(options),
    [lazyDefaultsSymbol]: (
      options as { [lazyDefaultsSymbol]?: () => LazyResourceStates }
    )[lazyDefaultsSymbol],
    [lazyErrorReporterSymbol]: (
      options as { [lazyErrorReporterSymbol]?: LazyErrorReporter }
    )[lazyErrorReporterSymbol],
    [renderErrorHandlerSymbol]: (
      options as { [renderErrorHandlerSymbol]?: RenderErrorHandler }
    )[renderErrorHandlerSymbol],
    resources,
    options: inProps,
    name: options.name,
    layout: resolvedLayout,
    namespace: options.namespace,
    shellId,
    useLayoutContext: sharedContext?.useLayoutContext,
  } as never) as Record<string, unknown>;

  const Shell = createResourceLayoutShellComponent(
    resources,
    (inProps ?? {}) as never,
    shell,
    shellId,
    context,
    sharedContext,
  );

  return {
    ...base,
    Shell,
    ...(sharedContext
      ? {
          useContext: sharedContext.useLayoutContext,
        }
      : {}),
  };
}

function finalizeResourceLayoutBuilder(
  options: Record<string, unknown>,
  context: SharedLayoutContextRuntime | undefined,
  withShell: boolean,
) {
  if (withShell) {
    return defineResourceLayoutWithLayoutImpl(options, context);
  }

  const sharedContext = context
    ? createSharedLayoutContext(context.render)
    : undefined;
  const base = defineResourceLayoutImpl({
    ...options,
    useLayoutContext: sharedContext?.useLayoutContext,
    sharedContextRuntime:
      context && sharedContext
        ? {
            definition: context,
            shared: sharedContext,
          }
        : undefined,
    useResolvedContextOptions: sharedContext?.useResolvedOptions,
  } as never);

  return {
    ...base,
    ...(sharedContext
      ? {
          useContext: sharedContext.useLayoutContext,
        }
      : {}),
  };
}

export const defineResourceLayout: DefineResourceLayout = Object.assign(
  defineResourceLayoutImpl as unknown as DefineResourceLayoutFn,
  {
    config: createResourceLayoutBuilder(finalizeResourceLayoutBuilder),
    forResources: defineResourceLayoutForResources,
    defineResources,
    withLayout:
      defineResourceLayoutWithLayoutImpl as unknown as DefineResourceLayoutWithLayoutFn,
  },
);

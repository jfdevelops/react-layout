import { mergeLayoutProps } from './merge-layout-props';
import {
  createSchemaAccessor,
  readOptionDefinitions,
  readPresetDefinitions,
  readPropDefinitions,
  type SchemaAccessor,
  type EffectivePropDefinitions,
} from './schema-accessor';
import type { InferredInProps } from '../props';
import { createLayoutResourcesAccessor } from './resource-accessor';
import {
  normalizeCustomProps,
  type CustomPropsInput,
  type NormalizedCustomProps,
  type CustomPropsObject,
  type ResolveRenderProps,
  type ResolveCallProps,
} from '../custom-props';
import { createLazyLoader, type LazyLoader } from '../lazy/create-lazy-loader';
import {
  withLazyErrorReporter,
  type LazyErrorReporter,
} from '../lazy/error-reporter';
import { acceptsUndefined } from '../built-in-props';
import { inspectLazy, withLazyHandle } from '../lazy/inspection';
import type {
  LazyHandle,
  LazyOptions,
  LazyResourceStates,
} from '../lazy/types';
import { LazyResourceModuleShapeError } from '../errors/lazy-resource-error';
import type { InspectionStore } from '@jfdevelops/react-layout-devtools-core';
export const lazyLoaderSymbol = Symbol('lazyLoader');
export const lazyOptionsSymbol = Symbol('lazyOptions');
export const lazyInspectionSymbol = Symbol('lazyInspection');

import {
  getLayoutDebug,
  layoutDebug,
} from '@jfdevelops/react-layout-devtools-core';
import {
  type LayoutResourcesAccessor,
  type MergeContract,
} from './define-layout';
import type { JSX } from 'react';
import {
  collectComposablePresetEntries,
  composablePresetMetaKey,
  type MergePresetProps,
  type ComposablePresetMeta,
} from '@jfdevelops/react-layout-composables';
import { LayoutConfigurationError } from '../errors';
import {
  createStateComposable,
  withStateComposable,
  type StateComposable,
  type StateComposableHandle,
} from './state-composable';

import type {
  ComposableComponents,
  CreateLayoutComposable,
} from '@jfdevelops/react-layout-composables';
import {
  getIncludedPropBehavior,
  type InPropsObject,
  type NormalizedIncludedPropBehavior,
  LayoutIncludeProps,
  PropsContract,
  RenderDefinition,
  TypedPropsContract,
} from '../props';
import type {
  IncludedProps,
  InPropsDefinition,
  LayoutRenderProps,
  MergedLayoutInProps,
  ResolvedIncludedComponentProps,
  ResolvedIncludedProps,
} from '../props';
import type { LayoutResourceKey, ResourceDefinition } from '../resource';
import type { LayoutRenderResourcesAccessor } from './define-layout';

export const deferredRenderStateSymbol: unique symbol = Symbol(
  'deferredRenderState',
);

export const lazyRenderStateSymbol: unique symbol = Symbol('lazyRenderState');

export const definedRenderStateSymbol: unique symbol = Symbol.for(
  '@jfdevelops/react-layout/render-state',
);

export const definedResourceLayoutComponentSymbol: unique symbol = Symbol.for(
  '@jfdevelops/react-layout/resource-layout-component',
);

/** Separates declared state props from inherited factory metadata. */
export const declaredStatePropsSymbol: unique symbol =
  Symbol('declaredStateProps');

/** @internal Resolves layout overrides between inherited and explicitly declared state props. */
export function mergeRenderStateProps(
  base: PropsContract | undefined,
  definition: AnyRenderStateDefinition,
) {
  return declaredStatePropsSymbol in definition
    ? mergeLayoutProps(
        mergeLayoutProps(definition.props, base),
        definition[declaredStatePropsSymbol],
      )
    : mergeLayoutProps(base, definition.props);
}

/** Runtime-compatible render-state shape used when inspecting lazy modules. */
export interface AnyRenderStateDefinition extends RenderDefinition<
  PropsContract<Record<string, unknown>, CustomPropsObject>,
  (create: CreateLayoutComposable<any>, states: any) => ComposableComponents,
  (props: any, context: any) => JSX.Element
> {
  state?: string;
  displayName?: string;
  [declaredStatePropsSymbol]?: AnyRenderStateDefinition['props'];
}

/** An inline state whose first render is scheduled through `React.lazy`. */
export type DeferredRenderState<Definition extends AnyRenderStateDefinition> = {
  readonly [deferredRenderStateSymbol]: Definition;
};

/** A state definition supplied by a separately imported module. */
export type LazyRenderState<Definition extends AnyRenderStateDefinition> =
  LazyHandle & {
    readonly [lazyLoaderSymbol]: LazyLoader<AnyRenderStateDefinition>;
    readonly [lazyOptionsSymbol]: LazyOptions & {
      defaults: () => LazyResourceStates;
    };
    readonly [lazyInspectionSymbol]: Omit<
      ReturnType<typeof inspectLazy>,
      'setLabel'
    > & {
      setLabel(value: string, resource: string): void;
    };
    readonly [lazyRenderStateSymbol]: () => Promise<Record<string, unknown>>;
    readonly definition?: Definition;
  };

export type BuiltinRenderStateName =
  | 'default'
  | 'Loading'
  | 'Error'
  | 'NotFound';

/**
 * State names accepted by `createRenderState`. Built-in states are suggested by
 * autocomplete while any other string still creates a custom compound state.
 */
export type RenderStateName =
  | 'default'
  | 'Loading'
  | 'Error'
  | 'NotFound'
  | (string & {});

/** Callback shorthand for a render state with no local configuration. */
export type RenderStateCallback = (props: any, context: any) => JSX.Element;

/**
 * Defines state-local composable components with a `create` helper narrowed to
 * the resources bound to the surrounding builder.
 */
export type RenderStateComposablesDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Composables extends ComposableComponents,
  States = {},
> = (
  create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
  states: States,
) => Composables;

/**
 * Defines reusable layout-level composables while preserving their inferred
 * names, props, and bound resource union.
 */
export type LayoutComposablesDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Composables extends ComposableComponents,
> = RenderStateComposablesDefinition<Resources, Composables>;

type BuilderRenderComposables<Composables extends ComposableComponents> = [
  keyof Composables,
] extends [never]
  ? undefined
  : Composables;

/** Values available as the second argument of a created state's `render`. */
export interface RenderStateContext<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Composables extends ComposableComponents,
  States extends string = string,
> {
  /**
   * The render state this callback is rendering.
   */
  state: States;
  /**
   * Accessor for the resources bound to the surrounding builder.
   */
  resources: LayoutRenderResourcesAccessor<Resources>;
  /**
   * The shared and state-local composables available to this state.
   */
  composables: BuilderRenderComposables<Composables>;
  /**
   * Retries the active lazy state when the current Error state was automatic.
   */
  retry?: () => void;
}

/** Legacy state contracts may omit children; explicit shorthand stays required. */
export type OptionalStateChildren<
  Props,
  CustomProps = {},
> = CustomProps extends {
  children: 'required';
}
  ? Props
  : Omit<Props, 'children'> &
      Partial<Pick<Props, Extract<'children', keyof Props>>>;

/**
 * Resolves one state's custom props and explicitly included option/composable
 * props to the values received by its render callback.
 */
export type RenderStateProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  IncludeProps extends LayoutIncludeProps<Resources, Options, Composables>,
  CustomProps extends CustomPropsObject,
> = OptionalStateChildren<
  LayoutRenderProps<Resources, Options, Composables, IncludeProps, CustomProps>,
  CustomProps
>;

interface TypedRenderStateDefinition<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  State extends string,
  CustomProps extends CustomPropsObject,
  SharedComposables extends ComposableComponents,
  StateComposables extends ComposableComponents,
  IncludeProps extends IncludedProps<
    MergedLayoutInProps<
      Resources,
      Options,
      SharedComposables & StateComposables
    >
  >,
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
  KnownStates extends string = string,
> extends RenderDefinition<
  TypedPropsContract<IncludeProps, CustomProps>,
  RenderStateComposablesDefinition<Resources, StateComposables>,
  (
    props: RenderStateProps<
      Resources,
      Options,
      SharedComposables & StateComposables,
      MergeContract<SharedInclude, IncludeProps>,
      MergeContract<SharedCustom, CustomProps>
    >,
    context: RenderStateContext<
      Resources,
      SharedComposables & StateComposables,
      KnownStates
    >,
  ) => JSX.Element
> {
  state: State;
}

/**
 * Callback shorthand for a created state, typed with the bound resources,
 * options, and shared composables.
 */
export type TypedRenderStateCallback<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  SharedComposables extends ComposableComponents,
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
  KnownStates extends string = string,
> = (
  props: RenderStateProps<
    Resources,
    Options,
    SharedComposables,
    SharedInclude,
    SharedCustom
  >,
  context: RenderStateContext<Resources, SharedComposables, KnownStates>,
) => JSX.Element;

type NormalizeRenderStateDefinition<Input> =
  Input extends LazyRenderState<infer Definition>
    ? Definition
    : Input extends DeferredRenderState<infer Definition>
      ? Definition
      : Input extends RenderStateCallback
        ? { render: Input; state: 'default' }
        : Input extends AnyRenderStateDefinition
          ? Input
          : never;

type StateName<Definition> =
  Definition extends DeferredRenderState<infer DeferredDefinition>
    ? StateName<DeferredDefinition>
    : Definition extends { state?: infer State extends string }
      ? State
      : 'default';

/**
 * A spreadable state entry keyed by its literal state name. Spreading this into
 * `layout.render` is what creates compound members such as `Users.Loading`.
 */
export type RenderStateFragment<
  Definition,
  CallProps extends object = ResolveCallProps<StateCustomProps<Definition>>,
> = {
  [State in StateName<NormalizeRenderStateDefinition<Definition>>]: Definition;
} & {
  readonly [definedRenderStateSymbol]: NormalizeRenderStateDefinition<Definition> &
    CreatedRenderStateInput;
} & StateComposableHandle<CallProps>;

type StateCustomProps<Input> =
  NormalizeStateInput<Input> extends {
    props?: { custom?: infer Props extends CustomPropsObject };
  }
    ? Props
    : {};

type StateIncludes<Input> =
  NormalizeStateInput<Input> extends {
    props?: { include?: infer Includes };
  }
    ? Includes
    : {};

type NormalizeStateInput<Input> =
  Input extends DeferredRenderState<infer Definition>
    ? Definition
    : Input extends LazyRenderState<infer Definition>
      ? Definition
      : Input;

type StateLocalComposables<Input> =
  NormalizeStateInput<Input> extends {
    composables?: (
      ...args: any[]
    ) => infer Components extends ComposableComponents;
  }
    ? Components
    : {};

/**
 * A composables callback cannot infer its own return value into its arguments.
 * Preserve the declared call-site contract for props supplied by local presets,
 * even when their value types are not yet available in the callback context.
 */
type UnresolvedStateComponentProps<Props, Includes> = {
  [
    Key in Exclude<
      keyof Includes,
      keyof Props
    > as NormalizedIncludedPropBehavior<Includes[Key]> extends {
      visibility: 'required';
      passthrough: 'component';
    }
      ? Key
      : never
  ]: unknown;
} & {
  [
    Key in Exclude<
      keyof Includes,
      keyof Props
    > as NormalizedIncludedPropBehavior<Includes[Key]> extends
      | 'optional'
      | { visibility: 'optional'; passthrough: 'component' }
      ? Key
      : never
  ]?: unknown;
};

type StateComponentProps<
  Props extends InPropsObject,
  Includes,
> = ResolvedIncludedComponentProps<
  Props,
  Pick<
    Includes,
    Extract<keyof Includes, keyof Props>
  > extends infer Known extends IncludedProps<Props>
    ? Known
    : {}
> &
  UnresolvedStateComponentProps<Props, Includes>;

/** Call-site props of a referenced state; creation-time options stay bound. */
export type RenderStateCallProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Input,
> = OptionalStateChildren<
  ResolveCallProps<StateCustomProps<Input>> &
    StateComponentProps<
      MergedLayoutInProps<
        Resources,
        Options,
        Composables & StateLocalComposables<Input>
      >,
      StateIncludes<Input>
    >,
  StateCustomProps<Input>
>;

/** Typed references to all the states declared in an inline render map. */
export type RenderStateReferences<
  in out Resources extends ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources>,
  in out Composables extends ComposableComponents,
  in out States,
> = {
  readonly [State in keyof States & string]: StateComposable<
    RenderStateCallProps<Resources, Options, Composables, States[State]>
  >;
};

/** Selects every available schema using the standard `true` include behavior. */
export type AllIncludedProps<Props> = { [Key in keyof Props & string]: true };

type WithSharedStateProps<Definition, Include, Custom> =
  | keyof Include
  | keyof Custom extends never
  ? Definition
  : Definition extends DeferredRenderState<infer Entry>
    ? DeferredRenderState<WithSharedStateProps<Entry, Include, Custom>>
    : Definition extends LazyRenderState<infer Entry>
      ? LazyRenderState<WithSharedStateProps<Entry, Include, Custom>>
      : Omit<NormalizeRenderStateDefinition<Definition>, 'props'> & {
          props: {
            include: MergeContract<Include, StateIncludes<Definition>>;
            custom: MergeContract<Custom, StateCustomProps<Definition>>;
          };
          [declaredStatePropsSymbol]: {
            include: StateIncludes<Definition>;
            custom: StateCustomProps<Definition>;
          };
        };

type StatePropDefinitions<
  Resources extends readonly ResourceDefinition[],
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Definition,
> = EffectivePropDefinitions<
  MergedLayoutInProps<
    Resources,
    Options,
    Composables & StateLocalComposables<Definition>
  >,
  StateIncludes<Definition>,
  NormalizedCustomProps<StateCustomProps<Definition>>
>;

type AliasReference<Definition> =
  Definition extends LazyRenderState<infer Entry>
    ? LazyRenderState<Entry>
    : {
        readonly [definedRenderStateSymbol]: NormalizeRenderStateDefinition<Definition>;
      };

type RenamedRenderState<
  Definition,
  State extends string,
  DisplayName extends string | undefined,
> =
  Definition extends DeferredRenderState<infer Entry>
    ? DeferredRenderState<RenamedRenderState<Entry, State, DisplayName>>
    : Definition extends LazyRenderState<infer Entry>
      ? LazyRenderState<RenamedRenderState<Entry, State, DisplayName>>
      : Omit<
          NormalizeRenderStateDefinition<Definition>,
          'state' | 'displayName'
        > & {
          state: State;
          displayName: DisplayName;
        };

type AliasRenderDefinition<
  Resources extends readonly ResourceDefinition[],
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Definition,
  State extends string,
> = FromStateDefinition<
  Resources,
  Options,
  Composables,
  AliasReference<Definition>,
  State,
  {},
  {},
  DefaultReferenceIncludes<AliasReference<Definition>, {}>
>;

/** Renames a state, optionally rendering its source through `composables.Ref`. */
export interface AsRenderState<
  Resources extends readonly ResourceDefinition[],
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Definition,
> {
  <
    const State extends RenderStateName,
    const DisplayName extends string | undefined = undefined,
  >(options: {
    state: State;
    displayName?: DisplayName;
    render?: undefined;
  }): BoundRenderStateFragment<
    Resources,
    Options,
    Composables,
    RenamedRenderState<Definition, State, DisplayName>
  >;
  <
    const State extends RenderStateName,
    const DisplayName extends string | undefined = undefined,
  >(options: {
    state: State;
    displayName?: DisplayName;
    render: AliasRenderDefinition<
      Resources,
      Options,
      Composables,
      Definition,
      State
    >['render'];
  }): BoundRenderStateFragment<
    Resources,
    Options,
    Composables,
    FromStateEntry<
      AliasReference<Definition>,
      AliasRenderDefinition<
        Resources,
        Options,
        Composables,
        Definition,
        State
      > & { displayName: DisplayName }
    >
  >;
}

/** Non-enumerable metadata and derivation helpers on a created state. */
export declare class RenderStateHandle<
  Resources extends readonly ResourceDefinition[],
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Definition,
> {
  /**
   * Reuses this state's render function under a required new state name.
   */
  get as(): AsRenderState<Resources, Options, Composables, Definition>;
  /**
   * Reads the option schemas available to this state.
   */
  get options(): SchemaAccessor<InferredInProps<Resources, Options>>;
  /**
   * Reads this state's effective prop schemas.
   */
  get props(): SchemaAccessor<
    StatePropDefinitions<Resources, Options, Composables, Definition>
  >;
  /**
   * Derives another state with this state bound as its reference.
   */
  get createRenderState(): CreateRenderStateFromReference<
    Resources,
    Options,
    Composables,
    Definition extends LazyRenderState<infer Entry>
      ? LazyRenderState<Entry>
      : {
          readonly [definedRenderStateSymbol]: NormalizeRenderStateDefinition<Definition>;
        }
  >;
}

type BoundRenderStateFragment<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Composables extends ComposableComponents,
  Definition,
  SharedInclude = {},
  SharedCustom = {},
> = RenderStateFragment<
  WithSharedStateProps<Definition, SharedInclude, SharedCustom>,
  RenderStateCallProps<Resources, Options, Composables, Definition>
> &
  RenderStateHandle<
    Resources,
    Options,
    Composables,
    WithSharedStateProps<Definition, SharedInclude, SharedCustom>
  >;

type DefinedRenderStateFromModule<Module> = Extract<
  Module[keyof Module],
  { readonly [definedRenderStateSymbol]: AnyRenderStateDefinition }
>[typeof definedRenderStateSymbol];

/** Wraps a state definition in the deferred marker when `Deferred` is `true`. */
type RenderStateEntry<
  Definition,
  Deferred extends boolean,
> = Deferred extends true
  ? DeferredRenderState<NormalizeRenderStateDefinition<Definition>>
  : Definition & CreatedRenderStateInput;

declare const createdRenderStateType: unique symbol;
/** Distinguishes independently typed states from inline contextual definitions. */
export type CreatedRenderStateInput = {
  readonly [createdRenderStateType]: true;
};

/**
 * Overloads shared by `createRenderState` and `createRenderState.defer`. Each
 * accepts a full definition, a definition without `state`, or a render
 * callback; `Deferred` decides whether the returned entry is deferred.
 */
export interface RenderStateOverloads<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  SharedComposables extends ComposableComponents,
  Deferred extends boolean,
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
  KnownStates extends string = string,
> {
  <
    const State extends RenderStateName = 'default',
    const CustomProps extends CustomPropsObject = {},
    const StateComposables extends ComposableComponents = {},
  >(
    definition: Omit<
      TypedRenderStateDefinition<
        Resources,
        Options,
        State,
        CustomProps,
        SharedComposables,
        StateComposables,
        AllIncludedProps<
          MergedLayoutInProps<
            Resources,
            Options,
            SharedComposables & StateComposables
          >
        >,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      'state' | 'props'
    > & {
      state?: State;
      props: {
        include: 'all';
        custom?: CustomProps & CustomPropsInput<CustomProps>;
      };
    },
  ): BoundRenderStateFragment<
    Resources,
    Options,
    SharedComposables,
    RenderStateEntry<
      TypedRenderStateDefinition<
        Resources,
        Options,
        State,
        CustomProps,
        SharedComposables,
        StateComposables,
        AllIncludedProps<
          MergedLayoutInProps<
            Resources,
            Options,
            SharedComposables & StateComposables
          >
        >,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      Deferred
    >,
    SharedInclude,
    SharedCustom
  >;
  <
    const State extends RenderStateName,
    const CustomProps extends CustomPropsObject = {},
    const StateComposables extends ComposableComponents = {},
    const IncludeProps extends IncludedProps<
      MergedLayoutInProps<
        Resources,
        Options,
        SharedComposables & StateComposables
      >
    > = {},
  >(
    definition: {
      props?: {
        include?: IncludedProps<
          MergedLayoutInProps<
            Resources,
            Options,
            SharedComposables & StateComposables
          >
        >;
      };
    } & TypedRenderStateDefinition<
      Resources,
      Options,
      State,
      CustomProps,
      SharedComposables,
      StateComposables,
      IncludeProps,
      SharedInclude,
      SharedCustom,
      KnownStates
    >,
  ): BoundRenderStateFragment<
    Resources,
    Options,
    SharedComposables,
    RenderStateEntry<
      TypedRenderStateDefinition<
        Resources,
        Options,
        State,
        CustomProps,
        SharedComposables,
        StateComposables,
        IncludeProps,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      Deferred
    >,
    SharedInclude,
    SharedCustom
  >;
  <
    const CustomProps extends CustomPropsObject = {},
    const StateComposables extends ComposableComponents = {},
    const IncludeProps extends IncludedProps<
      MergedLayoutInProps<
        Resources,
        Options,
        SharedComposables & StateComposables
      >
    > = {},
  >(
    definition: {
      props?: {
        include?: IncludedProps<
          MergedLayoutInProps<
            Resources,
            Options,
            SharedComposables & StateComposables
          >
        >;
      };
    } & Omit<
      TypedRenderStateDefinition<
        Resources,
        Options,
        'default',
        CustomProps,
        SharedComposables,
        StateComposables,
        IncludeProps,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      'state'
    >,
  ): BoundRenderStateFragment<
    Resources,
    Options,
    SharedComposables,
    RenderStateEntry<
      TypedRenderStateDefinition<
        Resources,
        Options,
        'default',
        CustomProps,
        SharedComposables,
        StateComposables,
        IncludeProps,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      Deferred
    >,
    SharedInclude,
    SharedCustom
  >;
  (
    render: TypedRenderStateCallback<
      Resources,
      Options,
      SharedComposables,
      SharedInclude,
      SharedCustom,
      KnownStates
    >,
  ): BoundRenderStateFragment<
    Resources,
    Options,
    SharedComposables,
    RenderStateEntry<
      TypedRenderStateCallback<
        Resources,
        Options,
        SharedComposables,
        SharedInclude,
        SharedCustom,
        KnownStates
      >,
      Deferred
    >,
    SharedInclude,
    SharedCustom
  >;
}

type RenderStateReference =
  | { readonly [definedRenderStateSymbol]: AnyRenderStateDefinition }
  | LazyRenderState<AnyRenderStateDefinition>;

type ReferenceDefinition<Ref extends RenderStateReference> =
  Ref extends LazyRenderState<infer Definition>
    ? Definition
    : Ref extends {
          readonly [definedRenderStateSymbol]: infer Definition extends
            AnyRenderStateDefinition;
        }
      ? Definition
      : never;

type FromStateEntry<
  Ref extends RenderStateReference,
  Definition extends AnyRenderStateDefinition,
> =
  Ref extends LazyRenderState<AnyRenderStateDefinition>
    ? LazyRenderState<Definition>
    : Extract<
          Ref[Exclude<
            keyof Ref,
            | 'asComposable'
            | 'as'
            | 'options'
            | 'props'
            | 'createRenderState'
            | typeof definedRenderStateSymbol
          >],
          LazyRenderState<AnyRenderStateDefinition>
        > extends never
      ? Definition & CreatedRenderStateInput
      : LazyRenderState<Definition>;

type ReferenceSchemas<Ref extends RenderStateReference> = NormalizedCustomProps<
  StateCustomProps<ReferenceDefinition<Ref>>
> &
  MergePresetProps<StateLocalComposables<ReferenceDefinition<Ref>>>;

type DefaultReferenceIncludes<
  Ref extends RenderStateReference,
  CustomProps,
> = Omit<
  StateIncludes<ReferenceDefinition<Ref>>,
  keyof CustomProps | keyof StateCustomProps<ReferenceDefinition<Ref>>
> & {
  [
    Key in Exclude<
      keyof StateCustomProps<ReferenceDefinition<Ref>>,
      keyof CustomProps
    >
  ]: {
    required: StateCustomProps<ReferenceDefinition<Ref>>[Key] extends {
      visibility: 'optional';
    }
      ? false
      : true;
    suppliedVia: 'component';
  };
};

type ReferenceIncludes<
  Ref extends RenderStateReference,
  CustomProps,
  IncludeProps,
> = IncludeProps extends object
  ? IncludeProps
  : DefaultReferenceIncludes<Ref, CustomProps>;

type FromStateInProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
  Ref extends RenderStateReference,
  Local extends ComposableComponents,
> = MergedLayoutInProps<
  Resources,
  Options,
  Shared & StateLocalComposables<ReferenceDefinition<Ref>> & Local
> &
  NormalizedCustomProps<
    StateCustomProps<ReferenceDefinition<Ref>>
  > extends infer Props extends InPropsObject
  ? Props
  : {};

type SelectedReferenceSchemas<Ref extends RenderStateReference, IncludeProps> =
  Pick<
    ReferenceSchemas<Ref>,
    Extract<keyof IncludeProps, keyof ReferenceSchemas<Ref>>
  > extends infer Selected extends InPropsObject
    ? Selected
    : {};

type ReferenceCarriedProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
  Ref extends RenderStateReference,
  IncludeProps,
> =
  Pick<
    FromStateInProps<Resources, Options, Shared, Ref, {}>,
    Extract<
      keyof IncludeProps,
      keyof FromStateInProps<Resources, Options, Shared, Ref, {}>
    >
  > extends infer Selected extends InPropsObject
    ? ResolveRenderProps<Selected>
    : {};

type ReferenceRenderProps<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
  Ref extends RenderStateReference,
> = RenderStateProps<
  Resources,
  Options,
  Shared & StateLocalComposables<ReferenceDefinition<Ref>>,
  StateIncludes<ReferenceDefinition<Ref>> extends infer Include extends
    IncludedProps<
      MergedLayoutInProps<
        Resources,
        Options,
        Shared & StateLocalComposables<ReferenceDefinition<Ref>>
      >
    >
    ? Include
    : {},
  StateCustomProps<ReferenceDefinition<Ref>>
>;

type FromStateComposables<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
  Ref extends RenderStateReference,
  Local extends ComposableComponents,
  IncludeProps,
> = Local & {
  Ref: StateComposable<
    ReferenceRenderProps<Resources, Options, Shared, Ref>,
    Extract<
      keyof ReferenceCarriedProps<
        Resources,
        Options,
        Shared,
        Ref,
        IncludeProps
      >,
      keyof ReferenceRenderProps<Resources, Options, Shared, Ref>
    >
  > & {
    [composablePresetMetaKey]: ComposablePresetMeta<
      SelectedReferenceSchemas<Ref, IncludeProps>
    >;
  };
};

type FromStateDefinition<
  in out Resources extends ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources>,
  in out Shared extends ComposableComponents,
  in out Ref extends RenderStateReference,
  out State extends string,
  in out CustomProps extends CustomPropsObject,
  in out Local extends ComposableComponents,
  in out IncludeProps,
> = {
  state: State;
  props?: {
    custom?: CustomProps & CustomPropsInput<CustomProps>;
    include?: ReferenceIncludes<Ref, CustomProps, IncludeProps>;
  };
  composables: RenderStateComposablesDefinition<
    Resources,
    FromStateComposables<
      Resources,
      Options,
      Shared,
      Ref,
      Local,
      ReferenceIncludes<Ref, CustomProps, IncludeProps>
    >
  >;
  render: (
    props: OptionalStateChildren<
      ResolveRenderProps<CustomProps> &
        ResolvedIncludedProps<
          FromStateInProps<Resources, Options, Shared, Ref, Local>,
          ReferenceIncludes<
            Ref,
            CustomProps,
            IncludeProps
          > extends infer Selected extends IncludedProps<
            FromStateInProps<Resources, Options, Shared, Ref, Local>
          >
            ? Selected
            : {}
        >,
      CustomProps
    >,
    context: RenderStateContext<
      Resources,
      Shared &
        FromStateComposables<
          Resources,
          Options,
          Shared,
          Ref,
          Local,
          ReferenceIncludes<Ref, CustomProps, IncludeProps>
        >,
      string
    >,
  ) => JSX.Element;
};

/** Creates a state with inherited props and a composable reference to its source. */
type CreateRenderStateFromReference<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
  Ref extends RenderStateReference,
> = <
  const State extends RenderStateName = 'default',
  const CustomProps extends CustomPropsObject = {},
  const Local extends ComposableComponents = {},
  const IncludeProps extends Record<string, unknown> | 'all' =
    DefaultReferenceIncludes<Ref, CustomProps>,
>(definition: {
  /**
   * Defer Ref rendering through React.lazy. Defaults to false.
   */
  lazy?: boolean;
  state?: State;
  props?: {
    custom?: CustomProps & CustomPropsInput<CustomProps>;
    include?: (
      | 'all'
      | IncludedProps<FromStateInProps<Resources, Options, Shared, Ref, Local>>
    ) &
      IncludeProps &
      (IncludeProps extends object
        ? Record<
            Exclude<
              keyof IncludeProps,
              keyof FromStateInProps<Resources, Options, Shared, Ref, Local>
            >,
            never
          >
        : unknown);
  };
  composables?: (
    create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
    states: {},
  ) => Local & { Ref?: never };
  render: FromStateDefinition<
    Resources,
    Options,
    Shared,
    Ref,
    State,
    CustomProps,
    Local,
    IncludeProps extends 'all'
      ? AllIncludedProps<
          FromStateInProps<Resources, Options, Shared, Ref, Local>
        >
      : IncludeProps
  >['render'];
}) => BoundRenderStateFragment<
  Resources,
  Options,
  Shared,
  FromStateEntry<
    Ref,
    FromStateDefinition<
      Resources,
      Options,
      Shared,
      Ref,
      State,
      CustomProps,
      Local,
      IncludeProps extends 'all'
        ? AllIncludedProps<
            FromStateInProps<Resources, Options, Shared, Ref, Local>
          >
        : IncludeProps
    >
  >
>;

export type CreateRenderStateFromState<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Shared extends ComposableComponents,
> = <
  const Ref extends RenderStateReference,
  const State extends RenderStateName = 'default',
  const CustomProps extends CustomPropsObject = {},
  const Local extends ComposableComponents = {},
  const IncludeProps extends Record<string, unknown> | 'all' =
    DefaultReferenceIncludes<Ref, CustomProps>,
>(definition: {
  ref: Ref;
  /**
   * Defer Ref rendering through React.lazy. Defaults to false.
   */
  lazy?: boolean;
  state?: State;
  props?: {
    custom?: CustomProps & CustomPropsInput<CustomProps>;
    include?: (
      | 'all'
      | IncludedProps<FromStateInProps<Resources, Options, Shared, Ref, Local>>
    ) &
      IncludeProps &
      (IncludeProps extends object
        ? Record<
            Exclude<
              keyof IncludeProps,
              keyof FromStateInProps<Resources, Options, Shared, Ref, Local>
            >,
            never
          >
        : unknown);
  };
  composables?: (
    create: CreateLayoutComposable<LayoutResourceKey<Resources>>,
    states: {},
  ) => Local & { Ref?: never };
  render: FromStateDefinition<
    Resources,
    Options,
    Shared,
    Ref,
    State,
    CustomProps,
    Local,
    IncludeProps extends 'all'
      ? AllIncludedProps<
          FromStateInProps<Resources, Options, Shared, Ref, Local>
        >
      : IncludeProps
  >['render'];
}) => BoundRenderStateFragment<
  Resources,
  Options,
  Shared,
  FromStateEntry<
    Ref,
    FromStateDefinition<
      Resources,
      Options,
      Shared,
      Ref,
      State,
      CustomProps,
      Local,
      IncludeProps extends 'all'
        ? AllIncludedProps<
            FromStateInProps<Resources, Options, Shared, Ref, Local>
          >
        : IncludeProps
    >
  >
>;

/**
 * Creates independently typed render-state fragments.
 *
 * - Calling it directly creates an eager state.
 * - `.defer(...)` schedules an inline definition through `React.lazy`, but
 *   does not create a separate JavaScript chunk.
 * - `.lazy(() => import(...))` imports a complete named state definition as a
 *   separate chunk.
 * - `.fromState({ ref, ... })` inherits a state's props and exposes it as `Ref`.
 */
export interface CreateRenderState<
  in out Resources extends ReadonlyArray<ResourceDefinition> =
    ReadonlyArray<ResourceDefinition>,
  in out Options extends InPropsDefinition<Resources> = {},
  in out SharedComposables extends ComposableComponents = {},
  in out SharedInclude extends IncludedProps<
    MergedLayoutInProps<Resources, Options, SharedComposables>
  > = {},
  in out SharedCustom extends CustomPropsObject = {},
> extends RenderStateOverloads<
  Resources,
  Options,
  SharedComposables,
  false,
  SharedInclude,
  SharedCustom
> {
  /**
   * Bind the full calling-state union for a shell created before its layout.
   */
  forStates<const Names extends readonly [string, ...string[]]>(
    ...states: Names
  ): RenderStateOverloads<
    Resources,
    Options,
    SharedComposables,
    false,
    SharedInclude,
    SharedCustom,
    Names[number]
  >;
  fromState: CreateRenderStateFromState<Resources, Options, SharedComposables>;
  defer: RenderStateOverloads<
    Resources,
    Options,
    SharedComposables,
    true,
    SharedInclude,
    SharedCustom
  >;
  lazy<Module extends Record<string, unknown>>(
    load: (() => Promise<Module>) | LazyOptions<Module>,
  ): LazyRenderState<DefinedRenderStateFromModule<Module>> &
    StateComposableHandle<
      RenderStateCallProps<
        Resources,
        Options,
        SharedComposables,
        DefinedRenderStateFromModule<Module>
      >
    >;
}

function normalizeDefinition(
  input: AnyRenderStateDefinition | RenderStateCallback,
): AnyRenderStateDefinition {
  return typeof input === 'function'
    ? {
        render: input,
        state: 'default',
      }
    : input;
}

function toFragment<Definition extends AnyRenderStateDefinition>(
  definition: Definition,
) {
  const fragment = {
    [definition.state ?? 'default']: definition,
  } as RenderStateFragment<Definition>;

  Object.defineProperty(fragment, definedRenderStateSymbol, {
    enumerable: false,
    value: definition,
  });

  return withStateComposable(fragment, {
    input: definition,
    name: definition.state ?? 'default',
  });
}

/** Inputs used internally to bind resource and option types to a state builder. */
export type CreateRenderStateBuilderArguments<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  SharedComposables extends ComposableComponents = {},
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
> = {
  props?: PropsContract<SharedInclude, SharedCustom>;
  /**
   * Shared composables whose components and preset props every state can use.
   */
  composables?: LayoutComposablesDefinition<Resources, SharedComposables>;
  /**
   * Option props that individual states can expose through `props.include`.
   */
  options: Options;
  /**
   * Resources used to constrain composable names and resource-specific props.
   */
  resources: Resources;
};

/** The state factory produced for a particular resource and option definition. */
export type CreateRenderStateBuilderResult<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  SharedComposables extends ComposableComponents = {},
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
> = CreateRenderState<
  Resources,
  Options,
  SharedComposables,
  SharedInclude,
  SharedCustom
>;

/**
 * Creates a state factory whose `props.include` keys are constrained by the
 * supplied resources and options.
 */
export function createRenderStateBuilder<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  SharedComposables extends ComposableComponents = {},
  SharedInclude extends LayoutIncludeProps<
    Resources,
    Options,
    SharedComposables
  > = {},
  SharedCustom extends CustomPropsObject = {},
>(
  _arguments: CreateRenderStateBuilderArguments<
    Resources,
    Options,
    SharedComposables,
    SharedInclude,
    SharedCustom
  >,
  environment?: {
    store: InspectionStore;
    defaults: () => LazyResourceStates;
    lazyErrorReporter?: LazyErrorReporter;
    onLazy?: () => void;
  },
): CreateRenderStateBuilderResult<
  Resources,
  Options,
  SharedComposables,
  SharedInclude,
  SharedCustom
> {
  function attachStateHelpers<Value extends object>(
    fragment: Value,
    definitionInput:
      | AnyRenderStateDefinition
      | (() => AnyRenderStateDefinition),
  ) {
    function readDefinition() {
      return typeof definitionInput === 'function'
        ? definitionInput()
        : definitionInput;
    }

    for (const key of ['options', 'props', 'createRenderState', 'as']) {
      if (Object.hasOwn(fragment, key)) {
        throw new LayoutConfigurationError(
          `Render state name "${key}" is reserved`,
        );
      }
    }
    function as(input: {
      state: string;
      displayName?: string;
      render?: AnyRenderStateDefinition['render'];
    }) {
      if (typeof input.state !== 'string' || !input.state) {
        throw new LayoutConfigurationError(
          'as requires a non-empty state name.',
        );
      }

      if (input.render) {
        return createRenderState.fromState({
          ...input,
          render: input.render,
          ref: fragment as RenderStateReference,
        });
      }

      const entry = Object.values(fragment)[0];

      if (isLazyRenderState(entry)) {
        let resolved: AnyRenderStateDefinition | undefined;
        const lazyState = createRenderState.lazy({
          ...entry[lazyOptionsSymbol],
          load: async () => {
            if (entry.status === 'error') {
              entry[lazyLoaderSymbol].reset();
            }
            const source = await entry[lazyLoaderSymbol].get();
            resolved = {
              ...source,
              state: input.state,
              displayName: input.displayName,
            };

            return {
              Alias: toFragment(resolved),
            };
          },
        });
        Object.assign(lazyState, {
          displayName: input.displayName,
        });
        const result = {
          [input.state]: lazyState,
        };
        Object.defineProperty(result, definedRenderStateSymbol, {
          value: lazyState,
        });

        return attachStateHelpers(
          withStateComposable(result, {
            input: lazyState,
            name: input.state,
          }),
          () => {
            if (!resolved) {
              throw new LayoutConfigurationError(
                'Preload the lazy render state before reading its schemas.',
              );
            }

            return resolved;
          },
        );
      }

      const definition = {
        ...readDefinition(),
        state: input.state,
        displayName: input.displayName,
      };

      return isDeferredRenderState(entry)
        ? createRenderState.defer(definition)
        : createFragment(definition);
    }

    Object.defineProperties(fragment, {
      as: {
        value: as,
      },
      options: {
        value: createSchemaAccessor(() =>
          readOptionDefinitions(
            _arguments.options,
            _arguments.resources,
            readDefinition().state ?? 'default',
          ),
        ),
      },
      props: {
        value: createSchemaAccessor(() =>
          readPropDefinitions(
            {
              ...readOptionDefinitions(
                _arguments.options,
                _arguments.resources,
                readDefinition().state ?? 'default',
              ),
              ...readPresetDefinitions(
                _arguments.resources,
                readDefinition().state ?? 'default',
                _arguments.composables as never,
              ),
              ...readPresetDefinitions(
                _arguments.resources,
                readDefinition().state ?? 'default',
                readDefinition().composables,
              ),
            },
            readDefinition().props,
          ),
        ),
      },
      createRenderState: {
        value: (input: Parameters<typeof createRenderState.fromState>[0]) =>
          createRenderState.fromState({
            ...input,
            ref: fragment as RenderStateReference,
          }),
      },
    });

    return fragment;
  }

  function createFragment(
    definition: AnyRenderStateDefinition & { [layoutDebug]?: unknown },
  ) {
    return attachStateHelpers(toFragment(definition), definition);
  }

  function normalizeStateDefinition(
    input: AnyRenderStateDefinition | RenderStateCallback,
  ) {
    const normalized = normalizeDefinition(input);
    const declared =
      declaredStatePropsSymbol in normalized
        ? normalized[declaredStatePropsSymbol]
        : normalized.props;
    const include = declared?.include as unknown;
    const name = normalized.state ?? 'default';
    const available =
      include === 'all'
        ? {
            ...readOptionDefinitions(
              _arguments.options,
              _arguments.resources,
              name,
            ),
            ...readPresetDefinitions(
              _arguments.resources,
              name,
              _arguments.composables as never,
            ),
            ...readPresetDefinitions(
              _arguments.resources,
              name,
              normalized.composables,
            ),
          }
        : {};
    const local =
      include === 'all'
        ? {
            ...declared,
            include: Object.fromEntries(
              Object.keys(available).map((key) => [key, true]),
            ),
          }
        : declared;

    return {
      ...normalized,
      props: mergeLayoutProps(_arguments.props, local),
      [declaredStatePropsSymbol]: local,
    };
  }

  function createRenderState(
    input: AnyRenderStateDefinition | RenderStateCallback,
  ) {
    const definition = normalizeStateDefinition(input);
    const debug = getLayoutDebug(input);

    return createFragment(
      debug
        ? {
            ...definition,
            [layoutDebug]: debug,
          }
        : definition,
    );
  }

  createRenderState.forStates = (..._states: string[]) => createRenderState;

  createRenderState.fromState = (input: {
    ref: RenderStateReference;
    lazy?: boolean;
    state?: string;
    displayName?: string;
    props?: AnyRenderStateDefinition['props'];
    composables?: AnyRenderStateDefinition['composables'];
    render: AnyRenderStateDefinition['render'];
  }): object => {
    const entry = isLazyRenderState(input.ref)
      ? input.ref
      : Object.values(input.ref)[0];

    if (isLazyRenderState(entry)) {
      let resolvedDerived: AnyRenderStateDefinition | undefined;
      const lazyState = createRenderState.lazy(async () => {
        if (entry.status === 'error') {
          entry[lazyLoaderSymbol].reset();
        }
        const source = await entry[lazyLoaderSymbol].get();

        const derived = createRenderState.fromState({
          ...input,
          ref: toFragment(source),
        }) as { [definedRenderStateSymbol]: AnyRenderStateDefinition };
        resolvedDerived = derived[definedRenderStateSymbol];

        return {
          Derived: derived,
        };
      });
      Object.assign(lazyState, {
        displayName: input.displayName,
      });
      const name = input.state ?? 'default';
      const fragment = {
        [name]: lazyState,
      };

      Object.defineProperty(fragment, definedRenderStateSymbol, {
        value: lazyState,
      });

      return attachStateHelpers(
        withStateComposable(fragment, {
          input: lazyState,
          name,
        }),
        () => {
          if (!resolvedDerived) {
            throw new LayoutConfigurationError(
              'Preload the lazy render state before reading its schemas.',
            );
          }

          return resolvedDerived;
        },
      );
    }

    const source = isDeferredRenderState(entry)
      ? entry[deferredRenderStateSymbol]
      : definedRenderStateSymbol in input.ref
        ? input.ref[definedRenderStateSymbol]
        : undefined;

    if (!source || typeof source.render !== 'function') {
      throw new LayoutConfigurationError(
        'fromState requires a created render state',
      );
    }

    const custom = input.props?.custom ?? {};
    const requestedIncludes = input.props?.include as unknown;
    const allAvailable =
      requestedIncludes === 'all'
        ? {
            ...readOptionDefinitions(
              _arguments.options,
              _arguments.resources,
              input.state ?? 'default',
            ),
            ...readPresetDefinitions(
              _arguments.resources,
              source.state ?? 'default',
              _arguments.composables as never,
            ),
            ...readPresetDefinitions(
              _arguments.resources,
              source.state ?? 'default',
              source.composables,
            ),
            ...normalizeCustomProps(source.props?.custom ?? {}),
            ...readPresetDefinitions(
              _arguments.resources,
              input.state ?? 'default',
              input.composables,
            ),
          }
        : {};
    const includes =
      requestedIncludes === 'all'
        ? Object.fromEntries(
            Object.keys(allAvailable)
              .filter((key) => !(key in custom))
              .map((key) => [key, true]),
          )
        : (input.props?.include ??
          Object.fromEntries(
            Object.entries({
              ...source.props?.include,
              ...Object.fromEntries(
                Object.entries(source.props?.custom ?? {}).map(
                  ([key, prop]) => [
                    key,
                    {
                      required:
                        typeof prop === 'string'
                          ? prop === 'required'
                          : !acceptsUndefined(prop),
                      suppliedVia: 'component',
                    },
                  ],
                ),
              ),
            }).filter(([key]) => !(key in custom)),
          ));

    return createFragment({
      [layoutDebug]: getLayoutDebug(input),
      state: input.state ?? 'default',
      displayName: input.displayName,
      props: {
        custom,
        include: includes,
      },
      composables: (create, states) => {
        const inherited = source.composables?.(create, states) ?? {};
        const local = input.composables?.(create, states) ?? {};

        if (Object.prototype.hasOwnProperty.call(local, 'Ref')) {
          throw new LayoutConfigurationError(
            'Composable name "Ref" is reserved by fromState',
          );
        }

        const schemas = Object.assign(
          {},
          ...collectComposablePresetEntries(inherited).map(
            ({ props }) => props,
          ),
          normalizeCustomProps(source.props?.custom ?? {}),
        ) as InPropsObject;
        const selected = Object.fromEntries(
          Object.entries(schemas).filter(([key]) => key in includes),
        );
        const referenceSource = {
          ...source,
          props: {
            ...source.props,
            include: Object.fromEntries(
              Object.entries(source.props?.include ?? {}).map(
                ([key, behavior]) => [
                  key,
                  {
                    required: !(
                      behavior === 'optional' ||
                      getIncludedPropBehavior(behavior)?.visibility ===
                        'optional'
                    ),
                    suppliedVia: 'component',
                  },
                ],
              ),
            ),
          },
        };
        delete referenceSource[declaredStatePropsSymbol];
        const Ref = createStateComposable(
          {
            input:
              input.lazy || isDeferredRenderState(entry)
                ? {
                    [deferredRenderStateSymbol]: referenceSource,
                  }
                : referenceSource,
            name: source.state ?? 'default',
            fallbackStateName: input.state,
          },
          {
            props: {
              include: Object.fromEntries(
                Object.keys(includes).map((key) => [key, true as const]),
              ),
            },
            normalizeIncludedKeys: true,
          },
        );

        Object.defineProperty(Ref, composablePresetMetaKey, {
          value: {
            key: 'Ref',
            props: selected,
          },
        });

        return {
          ...local,
          Ref,
        };
      },
      render: input.render,
    });
  };

  createRenderState.defer = (
    input: AnyRenderStateDefinition | RenderStateCallback,
  ) => {
    const definition = normalizeStateDefinition(input);

    const deferred = {
      [deferredRenderStateSymbol]: {
        ...definition,
        [layoutDebug]: getLayoutDebug(input),
      },
      [layoutDebug]: getLayoutDebug(input),
    };
    const fragment = {
      [definition.state ?? 'default']: deferred,
    };

    Object.defineProperty(fragment, definedRenderStateSymbol, {
      value: definition,
    });

    return attachStateHelpers(
      withStateComposable(fragment, {
        input: deferred,
        name: definition.state ?? 'default',
      }),
      definition,
    );
  };

  createRenderState.lazy = (
    input: (() => Promise<Record<string, unknown>>) | LazyOptions,
  ) => {
    environment?.onLazy?.();
    const options =
      typeof input === 'function'
        ? {
            load: input,
          }
        : input;
    const inspection = inspectLazy('Render state');
    let layoutResource: string | undefined;
    const loaderOptions = {
      load: options.load,
      select: (module: Record<string, unknown>) =>
        findDefinedRenderState(module, loaderOptions.label),
      label: 'Render state',
      hooks: withLazyErrorReporter(
        inspection.hooks,
        environment?.lazyErrorReporter,
        () => layoutResource,
      ),
    };
    const loader = createLazyLoader(loaderOptions);
    const lazyState = withLazyHandle(
      {
        [lazyRenderStateSymbol]: options.load,
        [lazyLoaderSymbol]: loader,
        [lazyOptionsSymbol]: {
          ...options,
          defaults: environment?.defaults ?? (() => ({})),
        },
        [lazyInspectionSymbol]: {
          ...inspection,
          setLabel(value: string, resource: string) {
            if (loader.status !== 'unresolved') {
              return;
            }
            loaderOptions.label = value;
            layoutResource = resource;
            inspection.setLabel(value);
          },
        },
        [layoutDebug]: getLayoutDebug(input),
      },
      loader,
    );
    const result = inspection.store.attach(
      withStateComposable(lazyState, {
        input: lazyState,
        name: 'lazy',
      }),
    );
    environment?.store.connect(result);

    return result;
  };

  return createRenderState as unknown as CreateRenderStateBuilderResult<
    Resources,
    Options,
    SharedComposables,
    SharedInclude,
    SharedCustom
  >;
}

/** Type guard for states created with `createRenderState.defer(...)`. */
export function isDeferredRenderState(
  value: unknown,
): value is DeferredRenderState<AnyRenderStateDefinition> {
  return (
    typeof value === 'object' &&
    value !== null &&
    deferredRenderStateSymbol in value
  );
}

/** Type guard for states created with `createRenderState.lazy(...)`. */
export function isLazyRenderState(
  value: unknown,
): value is LazyRenderState<AnyRenderStateDefinition> {
  return (
    typeof value === 'object' &&
    value !== null &&
    lazyRenderStateSymbol in value
  );
}

/**
 * Resolves the single state exported by a lazy module, including derived lazy
 * states. Throws when a module exports none or more than one.
 */
export async function findDefinedRenderState(
  module: Record<string, unknown>,
  label = 'Render state',
): Promise<AnyRenderStateDefinition> {
  const definitions = Object.values(module).filter(
    (value) =>
      typeof value === 'object' &&
      value !== null &&
      definedRenderStateSymbol in value,
  ) as Array<Record<typeof definedRenderStateSymbol, AnyRenderStateDefinition>>;

  if (definitions.length !== 1) {
    throw new LazyResourceModuleShapeError(label, definitions.length);
  }

  const definition = definitions[0][definedRenderStateSymbol];

  if (isLazyRenderState(definition)) {
    if (definition.status === 'error') {
      definition[lazyLoaderSymbol].reset();
    }

    return definition[lazyLoaderSymbol].get();
  }

  return definition;
}

/** Identity helper that contextually types a reusable composables callback. */
export type DefineLayoutComposables<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = <const Composables extends ComposableComponents>(
  definition: LayoutComposablesDefinition<Resources, Composables>,
) => LayoutComposablesDefinition<Resources, Composables>;

/** Public cross-file building blocks returned by a defined layout builder. */
export type CreateLayoutBuildingBlocks<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
> = {
  resources: LayoutResourcesAccessor<Resources>;
  composables: DefineLayoutComposables<Resources>;
  createRenderState: CreateRenderState<Resources, Options>;
};

/** Resource and option bindings used to create layout building blocks. */
export type CreateLayoutBuildingBlocksArguments<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
> = CreateRenderStateBuilderArguments<Resources, Options>;

/** Layout helpers produced for the supplied resource and option bindings. */
export type CreateLayoutBuildingBlocksResult<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
> = CreateLayoutBuildingBlocks<Resources, Options>;

/**
 * Creates the reusable `composables` and `createRenderState` helpers without
 * introducing an identity wrapper around the layout object itself.
 */
export function createLayoutBuildingBlocks<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
>(
  arguments_: CreateLayoutBuildingBlocksArguments<Resources, Options>,
): CreateLayoutBuildingBlocksResult<Resources, Options> {
  function composables<const Composables extends ComposableComponents>(
    definition: LayoutComposablesDefinition<Resources, Composables>,
  ): LayoutComposablesDefinition<Resources, Composables> {
    return definition;
  }

  return {
    resources: createLayoutResourcesAccessor(arguments_.resources),
    composables,
    createRenderState: createRenderStateBuilder(arguments_),
  };
}

/** Preserves a bound resource tuple for consumers that need to re-export it. */
export type BoundResources<
  Resources extends ReadonlyArray<ResourceDefinition>,
> = Resources;

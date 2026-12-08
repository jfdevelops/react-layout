import type { ComposableComponents } from '@jfdevelops/react-layout-composables';
import type { CustomPropsObject } from '../custom-props';
import type { InPropsDefinition, LayoutIncludeProps } from '../props';
import type { LayoutResourceKey, ResourceDefinition } from '../resource';
import type { LayoutNameInput } from './layout-name';
import type {
  CreateResourceLayoutWithLayoutOptions,
  CreateViewMapOptions,
  CreateViewMapRenderStatesOptions,
  DefinedResourceLayout,
  DefinedResourceLayoutFromStates,
  DefinedResourceLayoutWithShell,
  LayoutContextDefinition,
  LayoutRenderFunction,
  ResourceLayoutConfig,
  ResourceLayoutShellComponent,
  SharedLayoutContextRuntime,
} from './define-layout';

type ConfigKeys = 'resources' | 'options' | 'name' | 'namespace';

type ContextHook<Value, HasContext extends boolean> = HasContext extends true
  ? {
      /**
       * Reads this finalized definition's nearest shared context value.
       */
      useContext: () => Value;
    }
  : {};

/** Finalizes a configured layout with an application shell. */
export interface ResourceLayoutBuilderWithLayout<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Namespace extends boolean,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined,
  Value,
  ContextInclude extends LayoutIncludeProps<Resources, Options, {}>,
  ContextCustom extends CustomPropsObject,
  HasContext extends boolean,
> {
  <
    const Render extends { default: unknown } & Record<string, unknown>,
    Composables extends ComposableComponents = {},
    ShellComposables extends ComposableComponents = {},
    const ShellInclude extends LayoutIncludeProps<
      Resources,
      Options,
      ShellComposables
    > = {},
    ShellCustom extends CustomPropsObject = {},
  >(
    input: Omit<
      CreateResourceLayoutWithLayoutOptions<
        Resources,
        Options,
        Composables,
        {},
        {},
        ShellComposables,
        ShellInclude,
        ShellCustom,
        unknown,
        Namespace,
        Naming,
        ContextInclude,
        ContextCustom,
        Value
      >,
      ConfigKeys | 'layout'
    > & {
      layout: CreateViewMapRenderStatesOptions<
        Resources,
        Options,
        Composables,
        {},
        {},
        Render,
        Namespace,
        Naming,
        Value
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
      ShellInclude,
      ShellCustom,
      ContextInclude,
      ContextCustom
    >;
  } & ContextHook<Value, HasContext>;
  <
    Composables extends ComposableComponents = {},
    const Include extends LayoutIncludeProps<Resources, Options, Composables> =
      {},
    Custom extends CustomPropsObject = {},
    ShellComposables extends ComposableComponents = {},
    const ShellInclude extends LayoutIncludeProps<
      Resources,
      Options,
      ShellComposables
    > = {},
    ShellCustom extends CustomPropsObject = {},
  >(
    input: Omit<
      CreateResourceLayoutWithLayoutOptions<
        Resources,
        Options,
        Composables,
        Include,
        Custom,
        ShellComposables,
        ShellInclude,
        ShellCustom,
        LayoutRenderFunction<Resources, Options, Composables, Include, Custom>,
        Namespace,
        Naming,
        ContextInclude,
        ContextCustom,
        Value
      >,
      ConfigKeys
    >,
  ): DefinedResourceLayoutWithShell<
    Resources,
    Options,
    Composables,
    Include,
    Custom,
    ShellComposables,
    ShellInclude,
    ShellCustom,
    {},
    Namespace,
    Naming,
    ContextInclude,
    ContextCustom
  > &
    ContextHook<Value, HasContext>;
}

/** A configured callable definition builder, optionally carrying shared context. */
export type ResourceLayoutBuilder<
  Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources>,
  Namespace extends boolean = false,
  Naming extends LayoutNameInput<LayoutResourceKey<Resources>> | undefined =
    undefined,
  Value = undefined,
  ContextInclude extends LayoutIncludeProps<Resources, Options, {}> = {},
  ContextCustom extends CustomPropsObject = {},
  HasContext extends boolean = false,
> = {
  <
    const Render extends { default: unknown } & Record<string, unknown>,
    Composables extends ComposableComponents = {},
    const Include extends LayoutIncludeProps<Resources, Options, Composables> =
      {},
    Custom extends CustomPropsObject = {},
  >(
    input: Omit<
      CreateViewMapRenderStatesOptions<
        Resources,
        Options,
        Composables,
        Include,
        Custom,
        Render,
        Namespace,
        Naming,
        Value
      >,
      ConfigKeys
    >,
  ): DefinedResourceLayoutFromStates<
    Resources,
    Options,
    Composables,
    Render,
    Namespace,
    Include & ContextInclude,
    Custom & ContextCustom,
    Naming
  > &
    ContextHook<Value, HasContext>;
  <
    Composables extends ComposableComponents = {},
    const Include extends LayoutIncludeProps<Resources, Options, Composables> =
      {},
    Custom extends CustomPropsObject = {},
  >(
    input: Omit<
      CreateViewMapOptions<
        Resources,
        Options,
        Composables,
        Include,
        Custom,
        LayoutRenderFunction<Resources, Options, Composables, Include, Custom>,
        Namespace,
        Naming,
        Value
      >,
      ConfigKeys
    >,
  ): DefinedResourceLayout<
    Resources,
    Options,
    Composables,
    Include & ContextInclude,
    Custom & ContextCustom,
    {},
    Namespace,
    Naming
  > &
    ContextHook<Value, HasContext>;
  /**
   * Finalizes a definition whose Shell owns the context across page navigation.
   */
  withLayout: ResourceLayoutBuilderWithLayout<
    Resources,
    Options,
    Namespace,
    Naming,
    Value,
    ContextInclude,
    ContextCustom,
    HasContext
  >;
} & (HasContext extends false
  ? {
      /**
       * Infers shared context before any layout or shell render callback is checked.
       */
      withContext: <
        const Include extends LayoutIncludeProps<Resources, Options, {}> = {},
        Custom extends CustomPropsObject = {},
        Shared = unknown,
      >(
        context: LayoutContextDefinition<
          Resources,
          Options,
          Include,
          Custom,
          Shared
        >,
      ) => ResourceLayoutBuilder<
        Resources,
        Options,
        Namespace,
        Naming,
        Shared,
        Include,
        Custom,
        true
      >;
    }
  : {});

/** Captures resources, options, and definition-wide defaults for staged inference. */
export type DefineResourceLayoutConfigFn = <
  const Resources extends ReadonlyArray<ResourceDefinition>,
  Options extends InPropsDefinition<Resources> = {},
  Namespace extends boolean = false,
  const Naming extends
    | LayoutNameInput<LayoutResourceKey<Resources>>
    | undefined = undefined,
>(
  config: ResourceLayoutConfig<Resources, Options, Namespace, Naming>,
) => ResourceLayoutBuilder<Resources, Options, Namespace, Naming>;

type FinalizeLayout = (
  config: Record<string, unknown>,
  context: SharedLayoutContextRuntime | undefined,
  withShell: boolean,
) => unknown;

/** Constructs immutable builder stages; each finalization owns its runtime context. */
export function createResourceLayoutBuilder(finalize: FinalizeLayout) {
  function configure<
    const Resources extends ReadonlyArray<ResourceDefinition>,
    Options extends InPropsDefinition<Resources> = {},
    Namespace extends boolean = false,
    const Naming extends
      | LayoutNameInput<LayoutResourceKey<Resources>>
      | undefined = undefined,
  >(
    config: ResourceLayoutConfig<Resources, Options, Namespace, Naming>,
  ): ResourceLayoutBuilder<Resources, Options, Namespace, Naming>;
  function configure(config: object): unknown {
    return createBuilderStage(
      {
        ...config,
      },
      finalize,
    );
  }

  return configure;
}

function createBuilderStage(
  config: Record<string, unknown>,
  finalize: FinalizeLayout,
  context?: SharedLayoutContextRuntime,
) {
  function define(input: Record<string, unknown>) {
    return finalize(
      {
        ...input,
        ...config,
      },
      context,
      false,
    );
  }

  return Object.assign(define, {
    withLayout: (input: Record<string, unknown>) =>
      finalize(
        {
          ...input,
          ...config,
        },
        context,
        true,
      ),
    ...(context === undefined
      ? {
          withContext: (definition: SharedLayoutContextRuntime) =>
            createBuilderStage(config, finalize, definition),
        }
      : {}),
  });
}

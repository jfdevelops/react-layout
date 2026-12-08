import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { LayoutConfigurationError } from '../errors';

export interface ResolvedLayoutContextOptions {
  inputs: Record<string, unknown>;
  values: Record<string, unknown> | undefined;
}

/** Creates one private context and stable provider component per definition. */
export function createSharedLayoutContext<Props, Metadata, Value>(
  useValue: (props: Props, metadata: Metadata) => Value,
) {
  // A box distinguishes a provided undefined value from a missing provider.
  const Context = createContext<
    | {
        value: Value;
        options?: ResolvedLayoutContextOptions;
      }
    | undefined
  >(undefined);

  function Provider({
    props,
    metadata,
    children,
    options,
  }: {
    props: Props;
    metadata: Metadata;
    children: ReactNode;
    options?: ResolvedLayoutContextOptions;
  }) {
    const value = useValue(props, metadata);

    const provided = useMemo(
      () => ({
        value,
        options,
      }),
      [value, options],
    );

    return <Context.Provider value={provided}>{children}</Context.Provider>;
  }

  function useLayoutContext() {
    const provided = useContext(Context);

    if (!provided) {
      throw new LayoutConfigurationError(
        'Layout context requires a matching layout or Shell above the consuming component.',
      );
    }

    return provided.value;
  }

  function useResolvedOptions() {
    return useContext(Context)?.options;
  }

  function useHasProvider() {
    return useContext(Context) !== undefined;
  }

  return {
    Provider,
    useLayoutContext,
    useResolvedOptions,
    useHasProvider,
  };
}

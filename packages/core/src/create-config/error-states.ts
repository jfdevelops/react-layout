import { LayoutConfigurationError } from '../errors';
import { nullObject } from '../utils';
import { isDeferredRenderState, isLazyRenderState } from './render-state';

/** Decides which render failures belong to the layout's error states. */
export type ErrorStateOptions<States> = {
  /**
   * The state shown when another state fails to render, keyed by the state that
   * failed. The `default`, deferred and lazy states use `Error` unless they are
   * listed here. Any other state is only covered when it is listed.
   */
  errorStates?: {
    [State in keyof States & string]?: Exclude<
      keyof States & string,
      State | 'default'
    >;
  };
  /**
   * Returns `true` for a thrown value that is not a failure, such as a router's
   * redirect or not-found signal. It is thrown again to the nearest boundary
   * outside the layout instead of showing an error state. It is not called for a
   * load failure that a lazy state's own error state or default handles.
   */
  rethrow?: (error: unknown) => boolean;
};

/** Validates `errorStates` and resolves the state that covers a failing one. */
export function createErrorStateResolver(
  renderStates: Record<string, unknown>,
  listed?: Record<string, string | undefined>,
) {
  const errorStates = nullObject(listed);

  function hasState(state: string) {
    return Object.hasOwn(renderStates, state);
  }

  function resolveErrorState(state: string) {
    if (errorStates[state]) {
      return errorStates[state];
    }

    return state !== 'Error' && hasState('Error') ? 'Error' : undefined;
  }

  /** Plain named states are covered only when they are listed. */
  function isCovered(state: string) {
    return (
      Boolean(errorStates[state]) ||
      state === 'default' ||
      isDeferredRenderState(renderStates[state]) ||
      isLazyRenderState(renderStates[state])
    );
  }

  for (const [state, target] of Object.entries(errorStates)) {
    if (target === undefined) {
      continue;
    }

    for (const name of [state, target]) {
      if (!hasState(name)) {
        throw new LayoutConfigurationError(
          `Unknown render state "${name}" in errorStates`,
        );
      }
    }

    if (target === 'default') {
      throw new LayoutConfigurationError(
        `Render state "${state}" cannot use "default" as its error state`,
      );
    }

    // A failing fallback moves on to its own error state, so a loop never ends.
    const visited = new Set<string>();
    let current: string | undefined = state;

    while (current !== undefined && isCovered(current)) {
      if (visited.has(current)) {
        throw new LayoutConfigurationError(
          `Render state "${state}" cannot fall back to itself through errorStates`,
        );
      }

      visited.add(current);
      current = resolveErrorState(current);
    }
  }

  return {
    resolveErrorState,
    /** Whether `errorStates` names the state that covers this one. */
    hasOwnErrorState: (state: string) => Boolean(errorStates[state]),
    /** Whether the state can render as a fallback and so receives `retry`. */
    isErrorState: (state: string) =>
      state === 'Error' || Object.values(errorStates).includes(state),
  };
}

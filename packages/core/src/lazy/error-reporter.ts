import type { LazyResourceLoadHooks } from './create-lazy-loader';
import {
  isLazyResourceError,
  type LazyResourceError,
} from '../errors/lazy-resource-error';

/** Where a lazy failure happened. */
export type LazyErrorInfo = {
  /**
   * The resource being loaded. It is `undefined` for a lazy state that is
   * preloaded before any layout uses it. A lazy state shared by several layouts
   * reports the last one created before the first load started.
   */
  resource: string | undefined;
};

/** Receives each lazy failure once, including failures from preloading. */
export type LazyErrorHandler = (
  error: LazyResourceError,
  info: LazyErrorInfo,
) => void;

export type LazyErrorReporter = {
  report: LazyErrorHandler;
  /** Lets a new attempt report an error object an earlier attempt already did. */
  forget(error: LazyResourceError): void;
};

/** Internal factory reporter propagated to layouts without publishing metadata. */
export const lazyErrorReporterSymbol = Symbol('lazyErrorReporter');

/**
 * Wraps a handler so it runs outside render, sees an error only once when
 * nested loaders pass it along, and cannot replace the original failure.
 */
export function createLazyErrorReporter(
  handler: LazyErrorHandler | undefined,
): LazyErrorReporter | undefined {
  if (!handler) {
    return undefined;
  }

  const reported = new WeakSet<LazyResourceError>();

  return {
    report(error, info) {
      if (!isLazyResourceError(error) || reported.has(error)) {
        return;
      }

      reported.add(error);
      queueMicrotask(() => {
        try {
          handler(error, info);
        } catch (cause) {
          console.error('[react-layout] onLazyError threw', cause);
        }
      });
    },
    forget: (error) => {
      reported.delete(error);
    },
  };
}

/** Adds failure reporting to a loader's hooks. */
export function withLazyErrorReporter(
  hooks: LazyResourceLoadHooks,
  reporter: LazyErrorReporter | undefined,
  getResource: () => string | undefined,
): LazyResourceLoadHooks {
  if (!reporter) {
    return hooks;
  }

  let lastError: LazyResourceError | undefined;

  return {
    ...hooks,
    onLoadStart: () => {
      hooks.onLoadStart?.();

      if (lastError) {
        reporter.forget(lastError);
        lastError = undefined;
      }
    },
    onLoadError: (error) => {
      hooks.onLoadError?.(error);
      reporter.report(error, {
        resource: getResource(),
      });
      lastError = error;
    },
  };
}

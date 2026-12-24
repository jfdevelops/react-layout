import type { ResourceRenderError } from '../errors/resource-state-error';

/** React details about a caught render failure. */
export type RenderErrorInfo = {
  /**
   * React's component stack for the failure, when React provides one.
   */
  componentStack: string | undefined;
};

/** Receives each render failure that a layout's `Error` state handles. */
export type RenderErrorHandler = (
  error: ResourceRenderError,
  info: RenderErrorInfo,
) => void;

/** Internal factory handler propagated to layouts without publishing metadata. */
export const renderErrorHandlerSymbol = Symbol('renderErrorHandler');

/** Runs a handler without letting its own failure replace the `Error` state. */
export function callRenderErrorHandler(
  handler: RenderErrorHandler,
  error: ResourceRenderError,
  info: RenderErrorInfo,
) {
  try {
    handler(error, info);
  } catch (cause) {
    console.error('[react-layout] onRenderError threw', cause);
  }
}

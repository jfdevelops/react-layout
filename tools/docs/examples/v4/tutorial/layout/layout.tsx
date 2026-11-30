import { layouts } from './base';
import { DefaultState } from './default-state';
import { ErrorState } from './error-state';
import { LoadingState } from './loading-state';

export const definition = layouts.defineResourceLayout({
  render: {
    ...DefaultState,
    ...LoadingState,
    ...ErrorState,
  },
});

export const { createResourceLayout, createResourceConfig } = definition;

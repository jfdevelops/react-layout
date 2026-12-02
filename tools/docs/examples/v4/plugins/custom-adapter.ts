import { createAdapter } from '@jfdevelops/react-layout-adapters';
import { z } from 'zod';
import type { ReactElement, ReactNode } from 'react';

// Wrap the React checks in your schema library's constructors.
export const { reactNode, reactElement } = createAdapter({
  node: (check) => z.custom<Exclude<ReactNode, undefined>>(check),
  element: (check) => z.custom<ReactElement>(check),
});

import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createRenderState } = createDefinedResourceLayout({
  resources: ['users'],
});

// A lazy state module exports exactly one state created by createRenderState.
export const auditState = createRenderState({
  state: 'Audit',
  props: {
    custom: {
      label: z.string(),
    },
  },
  render: ({ label }) => <p>{label}</p>,
});

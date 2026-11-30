import { createDefinedResourceLayout } from '@jfdevelops/react-layout';
import { createNavigationComposable } from '@jfdevelops/react-layout-composable-navigation/contract';
import { z } from 'zod';

const factory = createDefinedResourceLayout({
  resources: ['users', 'settings'],
  options: {
    title: z.string(),
  },
});

const { createResourceLayout } = factory.defineResourceLayout({
  props: {
    include: {
      title: true,
    },
  },
  render: ({ title }) => <h1>{title}</h1>,
});

export const Users = createResourceLayout({
  resource: 'users',
  title: 'Users',
});

// The component name is an exact literal, so no type argument is needed.
export const name: 'UsersLayout' = Users.displayName;

createResourceLayout({
  // @ts-expect-error 'billing' is not one of the declared resources.
  resource: 'billing',
  title: 'Billing',
});

// Bind the state names a shared state can be called from.
const createState = factory.createRenderState.forStates(
  'default',
  'Loading',
  'Error',
);

export const Frame = createState({
  state: 'Frame',
  render: (_props, { state }) => <p>Rendering {state}</p>,
});

// Take a prop's type out of a composable contract.
const itemsSchema = createNavigationComposable.getSchema('items');

export type NavigationItems = typeof itemsSchema.infer;

import { createActionsComposable } from '@jfdevelops/react-layout-composable-actions';
import { createActionsComposable as createActionsContract } from '@jfdevelops/react-layout-composable-actions/contract';

// Add an intent to the defaults.
export const extendedActions = createActionsComposable({
  intents: (defaults) => [...defaults, 'ghost'],
  render: ({ actions }) => (
    <div>
      {Object.entries(actions).map(([id, action]) => (
        <a key={id} href={action.href} data-intent={action.intent}>
          {action.value}
        </a>
      ))}
    </div>
  ),
});

// Replace the defaults, and give a second list its own component and prop.
export const createShortcutsComposable = createActionsContract.extend({
  name: 'Shortcuts',
  intents: ['quiet'],
  rename: {
    actions: 'shortcuts',
  },
});

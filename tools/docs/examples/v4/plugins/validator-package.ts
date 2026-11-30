import { builtIn } from '@jfdevelops/react-layout';
import {
  attachComponentPropDefinitions,
  normalizePropDefinitions,
  validateDefinition,
} from '@jfdevelops/react-layout-validator';

// Mix schemas and inline validators in one record.
const definitions = normalizePropDefinitions({
  title: builtIn.string,
  isCompact: ({ value, error }) => {
    if (typeof value !== 'boolean') {
      throw error('Expected true or false');
    }

    return value;
  },
});

// Validate one value against one definition.
export const title = validateDefinition(definitions.title, 'Users');

// Mark a component of your own so `createPropsFromComponent` can read its props.
function Panel() {
  return null;
}

export const PanelWithProps = attachComponentPropDefinitions(
  Panel,
  definitions,
);

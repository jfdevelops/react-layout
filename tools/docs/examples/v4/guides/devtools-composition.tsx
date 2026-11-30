import {
  ReactLayoutDevtoolsExplorer,
  ReactLayoutDevtoolsInspector,
  ReactLayoutDevtoolsProvider,
  ReactLayoutDevtoolsToolbar,
  useReactLayoutDevtools,
} from '@jfdevelops/react-layout-devtools-react';
import { layouts } from './devtools';

function SelectionLabel() {
  const devtools = useReactLayoutDevtools();

  return <p>{devtools.selection ? 'A node is selected' : 'No selection'}</p>;
}

// Arrange the pieces yourself. Every piece must be inside one provider.
export function CustomInspector() {
  return (
    <ReactLayoutDevtoolsProvider source={layouts} layout='split'>
      <ReactLayoutDevtoolsToolbar />
      <SelectionLabel />
      <div
        style={{
          display: 'flex',
          flex: 1,
          minHeight: 0,
        }}
      >
        <ReactLayoutDevtoolsExplorer />
        <ReactLayoutDevtoolsInspector />
      </div>
    </ReactLayoutDevtoolsProvider>
  );
}

import { ReactLayoutDevtools } from '@jfdevelops/react-layout-devtools-react';
import { layouts } from './layout/base';
import { routeFor } from './routes';

export function App({ segment }: { segment: string }) {
  const route = routeFor(segment);

  return (
    <>
      {route.component}
      <ReactLayoutDevtools source={layouts} />
    </>
  );
}

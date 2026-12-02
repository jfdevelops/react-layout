import { defineLayoutPreview } from '@jfdevelops/react-layout';
import { UsersPage } from './states';

if (process.env.NODE_ENV !== 'production') {
  // Fixture props used only while a state is forced from the inspector.
  defineLayoutPreview(UsersPage, {
    default: {
      title: 'Preview users',
    },
    Loading: {
      message: 'Loading preview',
    },
  });
}

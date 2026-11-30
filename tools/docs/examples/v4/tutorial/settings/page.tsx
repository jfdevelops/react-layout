import { createResourceLayout } from '../layout/layout';

// A lazy module exports exactly one page created by the library.
export const SettingsPage = createResourceLayout({
  resource: 'settings',
  name: 'SettingsPage',
  title: 'Settings',
});

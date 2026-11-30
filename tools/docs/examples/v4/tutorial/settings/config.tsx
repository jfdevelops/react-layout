import '../layout/lazy-defaults';
import { layouts } from '../layout/base';
import { createResourceConfig } from '../layout/layout';

// The settings code is downloaded the first time the page renders.
export const LazySettingsPage = layouts.defineResourceLayout.lazy({
  resource: 'settings',
  load: () => import('./page'),
});

export const settingsConfig = createResourceConfig.forResource('settings', {
  component: <LazySettingsPage />,
  pendingComponent: <p>Loading settings…</p>,
});

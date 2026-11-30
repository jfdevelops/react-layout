import { layouts } from './layout/base';
import { createResourceConfig } from './layout/layout';
import { settingsConfig } from './settings/config';
import { usersConfig } from './users/config';

const config = createResourceConfig({
  ...usersConfig,
  ...settingsConfig,
});

// A router-agnostic route function: map a URL segment to its components.
export function routeFor(segment: string) {
  const resource = layouts.resources.parse(segment);

  return {
    component: config.getComponent({
      resource,
      component: 'component',
    }),
    pendingComponent: config.getComponent({
      resource,
      component: 'pendingComponent',
    }),
  };
}

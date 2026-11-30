import { createResourceConfig } from '../layout/layout';
import { UsersPage } from './page';

// A fragment for one resource, spread into the full config later.
export const usersConfig = createResourceConfig.forResource('users', {
  component: (
    <UsersPage>
      <p>The user list</p>
    </UsersPage>
  ),
  pendingComponent: <UsersPage.Loading />,
});

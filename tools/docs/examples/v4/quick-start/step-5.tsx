import { UsersPage } from './step-3';

export function InvalidUsersRoute() {
  return (
    // @ts-expect-error The subtitle prop is a string, not a number.
    <UsersPage subtitle={42}>
      <p>The user list goes here.</p>
    </UsersPage>
  );
}

import { layouts } from './base';

// Declare the defaults once, before any lazy page is created.
layouts.defineLazyDefaults({
  Loading: ({ resource }) => <p>Loading {resource}…</p>,
  Error: ({ error, retry }) => (
    <div role='alert'>
      <p>{error.message}</p>
      <button type='button' onClick={retry}>
        Try again
      </button>
    </div>
  ),
});

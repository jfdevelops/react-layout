import {
  builtIn,
  createPropValidator,
  defineComposableComponent,
} from '@jfdevelops/react-layout';

const text = createPropValidator(({ value, error }) => {
  if (typeof value !== 'string') {
    throw error('Expected text');
  }

  return value;
});

// A composable that declares the props it needs.
export const createNoticeComposable = defineComposableComponent({
  name: 'Notice',
  props: {
    title: text,
    description: text.optional(),
    tags: builtIn.array(builtIn.string).optional(),
    isDismissible: ({ value }) => value === true,
  },
});

// Calling the factory with a render callback returns `{ Notice }`.
export const notice = createNoticeComposable(
  ({ title, description, isDismissible, children }) => (
    <aside>
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {isDismissible ? <button type='button'>Dismiss</button> : null}
      {children}
    </aside>
  ),
);

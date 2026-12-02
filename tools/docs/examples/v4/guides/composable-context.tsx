import {
  builtIn,
  createPropValidator,
  defineComposableComponent,
} from '@jfdevelops/react-layout';

// `tones` has a default that callers may change where they use the factory.
export const createNoticeComposable = defineComposableComponent
  .defineContext({
    tones: {
      value: ['info', 'warning'],
    },
  })
  .handler(({ tones }) => ({
    name: 'Notice',
    props: {
      message: builtIn.string,
      tone: createPropValidator(({ value, error }) => {
        if (typeof value !== 'string' || !tones.includes(value)) {
          throw error(`Expected one of ${tones.join(', ')}`);
        }

        return value;
      }).optional(),
    },
  }));

// Use the default tones.
export const defaultNotice = createNoticeComposable(({ message, tone }) => (
  <p data-tone={tone}>{message}</p>
));

// Add a tone by receiving the defaults and returning the new list.
export const extendedNotice = createNoticeComposable({
  tones: (defaults) => [...defaults, 'success'],
  render: ({ message, tone }) => <p data-tone={tone}>{message}</p>,
});

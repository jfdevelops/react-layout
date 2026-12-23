import { expect, it, vi } from 'vitest';

vi.mock('arktype', () => {
  throw new Error('Core must not load arktype.');
});

it('loads and validates without a schema library', async () => {
  const { InvalidPathError, PropError, defineResourceLayout } =
    await import('../src');
  const { enumDefinition, requiredChildren } =
    await import('../src/built-in-props');

  expect(requiredChildren['~standard'].validate('content')).toEqual({
    value: 'content',
  });
  expect(requiredChildren['~standard'].validate(undefined)).toEqual({
    issues: [
      {
        message: 'Expected a ReactNode',
      },
    ],
  });
  expect(enumDefinition(['users'])['~standard'].validate('posts')).toEqual({
    issues: [
      {
        message: 'Expected one of users',
      },
    ],
  });
  expect(defineResourceLayout).toBeTypeOf('function');
  expect(PropError).toBeTypeOf('function');
  expect(
    () =>
      new InvalidPathError({
        path: 'users.missing',
        // @ts-expect-error Error contexts are still validated at runtime.
        validPaths: [1],
      }),
  ).toThrow('Expected a string');
});

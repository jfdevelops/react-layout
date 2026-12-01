import { expect, expectTypeOf, it } from 'vitest';
import { createElement, type ReactNode } from 'react';
import { reactNode } from '@jfdevelops/react-layout-adapter-zod';
import { createDefinedResourceLayout } from '../../src';

it('preserves React nodes in reusable inputs, callbacks, and results', () => {
  const { createReusable } = createDefinedResourceLayout({
    resources: ['users'],
  });
  const ReusableError = createReusable({
    props: {
      custom: {
        children: reactNode().optional(),
      },
    },
    fn: function ReusableError({ children }) {
      expectTypeOf(children).toEqualTypeOf<ReactNode>();

      return <div>{children}</div>;
    },
  });
  const identity = createReusable({
    props: {
      custom: {
        children: reactNode(),
      },
    },
    fn: ({ children }): ReactNode => children,
  });
  const children = createElement('span', null, 'Unable to load this page.');

  expectTypeOf<Parameters<typeof ReusableError>[0]>().toEqualTypeOf<
    | {
        children?: ReactNode;
      }
    | undefined
  >();
  expectTypeOf<ReturnType<typeof identity>>().toEqualTypeOf<ReactNode>();
  expect(
    identity({
      children,
    }),
  ).toBe(children);
  expect(
    ReusableError({
      children,
    }).props.children,
  ).toBe(children);
});

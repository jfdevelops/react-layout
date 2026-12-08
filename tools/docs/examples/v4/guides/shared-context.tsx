import { useState } from 'react';
import { defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

export const defineSharedLayout = defineResourceLayout
  .config({
    resources: ['users', 'posts'],
    options: {
      section: z.string().default('Example'),
    },
  })
  .withContext({
    props: {
      include: {
        section: {
          required: true,
          suppliedVia: 'component',
        },
      },
      custom: {
        initialCount: z.number().default(0),
      },
    },
    render: function useSharedContext({ section, initialCount }) {
      const [count, setCount] = useState(initialCount);

      return {
        section,
        count,
        setCount,
      };
    },
  });

const sharedLayout = defineSharedLayout.withLayout({
  shell: {
    render: (_props, { context, children }) => (
      <div>
        <nav>
          {context.section}: {context.count}
        </nav>
        <main>{children}</main>
      </div>
    ),
  },
  layout: {
    render: (_props, { context, resources }) => (
      <section>
        <h1>
          {context.section}: {resources.current}
        </h1>
        <IncrementButton />
      </section>
    ),
  },
});

function IncrementButton() {
  const { count, setCount } = sharedLayout.useContext();

  return (
    <button type='button' onClick={() => setCount((value) => value + 1)}>
      Count: {count}
    </button>
  );
}

const UsersPage = sharedLayout.createResourceLayout.forResource({
  resource: 'users',
})();

const PostsPage = sharedLayout.createResourceLayout.forResource({
  resource: 'posts',
})();

export function App() {
  const [resource, setResource] = useState<'users' | 'posts'>('users');

  return (
    <sharedLayout.Shell section='Example' initialCount={2}>
      <button type='button' onClick={() => setResource('users')}>
        Show users
      </button>
      <button type='button' onClick={() => setResource('posts')}>
        Show posts
      </button>
      {resource === 'users' ? <UsersPage /> : <PostsPage />}
    </sharedLayout.Shell>
  );
}

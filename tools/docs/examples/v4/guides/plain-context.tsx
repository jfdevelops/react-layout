import { defineSharedLayout } from './shared-context';

const sharedLayout = defineSharedLayout({
  layout: {
    render: (_props, { context }) => (
      <section>
        <h1>{context.section}</h1>
        <button
          type='button'
          onClick={() => context.setCount((count) => count + 1)}
        >
          Count: {context.count}
        </button>
      </section>
    ),
  },
});

const UsersPage = sharedLayout.createResourceLayout.forResource({
  resource: 'users',
})();

export function StandaloneExample() {
  return <UsersPage section='Example' initialCount={2} />;
}

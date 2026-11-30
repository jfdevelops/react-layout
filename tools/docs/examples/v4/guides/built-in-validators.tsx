import {
  builtIn,
  createPropValidator,
  defineResourceLayout,
  PropError,
  validateProps,
} from '@jfdevelops/react-layout';

// A reusable validator that explains why a value was rejected.
const slug = createPropValidator(({ value, error }) => {
  if (typeof value !== 'string' || !/^[a-z0-9-]+$/.test(value)) {
    throw error('Use lowercase letters, numbers and hyphens');
  }

  return value;
});

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: builtIn.string,
    tags: builtIn.array(builtIn.string).optional(),
    slug,
  },
  layout: {
    props: {
      include: {
        title: true,
        tags: 'optional',
        slug: true,
      },
      custom: {
        isCompact: createPropValidator(({ value }) => value === true),
      },
    },
    render: ({ title, tags, slug: pageSlug, isCompact }) => (
      <h1 data-slug={pageSlug} data-compact={isCompact}>
        {title} {tags?.join(', ')}
      </h1>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  slug: 'users',
});

// Validate values with the same schemas outside a layout.
export function readPageProps(input: Record<string, unknown>) {
  try {
    return validateProps(
      {
        title: builtIn.string,
        slug,
      },
      input,
    );
  } catch (error) {
    if (error instanceof PropError) {
      // The path names the failing prop, such as "slug".
      return {
        failedAt: error.path,
      };
    }

    throw error;
  }
}

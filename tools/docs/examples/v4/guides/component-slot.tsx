import { componentSlot, defineResourceLayout } from '@jfdevelops/react-layout';
import { z } from 'zod';

const { createResourceLayout } = defineResourceLayout({
  resources: ['users'],
  options: {
    title: z.string(),
    actions: componentSlot({
      props: {
        label: z.string(),
      },
    }),
  },
  layout: {
    props: {
      include: {
        title: true,
        actions: true,
      },
    },
    render: (props) => (
      <section>
        <h1>{props.title}</h1>
        <props.Actions label='Invite user' />
      </section>
    ),
  },
});

export const UsersPage = createResourceLayout({
  resource: 'users',
  title: 'Users',
  Actions: ({ label }) => <button type='button'>{label}</button>,
});

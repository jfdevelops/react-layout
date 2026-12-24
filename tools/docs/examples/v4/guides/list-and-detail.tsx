import type { ReactNode } from 'react';
import { createDefinedResourceLayout } from '@jfdevelops/react-layout';

const { defineResourceLayout } = createDefinedResourceLayout({
  resources: ['reports'],
});

const { Shell, createResourceLayout } = defineResourceLayout.withShell({
  shell: {
    name: 'ReportList',
    render: (_props, { children, resources }) => {
      const isOpen = resources.current !== undefined;

      return (
        <div data-open={isOpen}>
          <ul>
            <li>Sales</li>
            <li>Traffic</li>
          </ul>
          {children}
        </div>
      );
    },
  },
  render: {
    default: () => <article>One report</article>,
    Loading: () => <p>Loading the report…</p>,
    Error: () => <p role='alert'>The report failed.</p>,
    NotFound: () => <p>That report does not exist.</p>,
  },
});

export const ReportPage = createResourceLayout({
  resource: 'reports',
});

// The parent route renders the list around its outlet.
export function ReportsRoute({ outlet }: { outlet: ReactNode }) {
  return <Shell>{outlet}</Shell>;
}

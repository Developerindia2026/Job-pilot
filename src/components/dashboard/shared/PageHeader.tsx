import type { ReactNode } from 'react';

/*
  Title row shown at the top of every dashboard page.
  Usage:
    <PageHeader title="Find Jobs" description="Search across 10+ job boards">
      <button>Some action</button>   <- optional buttons on the right
    </PageHeader>
*/
type PageHeaderProps = {
  title: string;
  description?: string;
  children?: ReactNode;
};

export default function PageHeader({ title, description, children }: PageHeaderProps) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-2xl font-bold text-white sm:text-[28px]">{title}</h1>
        {description && <p className="mt-1 text-sm text-slate-400">{description}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

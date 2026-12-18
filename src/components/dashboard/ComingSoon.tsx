import { Link, useLocation } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { findPage } from './navigation';
import PageHeader from './shared/PageHeader';
import { btnSecondary, card } from './shared/styles';

/*
  Shown for every sidebar page that is not built yet,
  so no link in the sidebar is ever broken.
*/
export default function ComingSoon() {
  const { pathname } = useLocation();
  const current = findPage(pathname);

  const title = current?.page?.title ?? 'Page not found';
  const description = current ? `Part of ${current.category.title}` : 'This link does not exist.';

  return (
    <>
      <PageHeader title={title} description={description} />

      <div className={`${card} flex flex-col items-center px-6 py-20 text-center`}>
        <span className="flex size-14 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-600 to-fuchsia-600 shadow-lg shadow-violet-600/30">
          <Sparkles size={26} className="text-white" />
        </span>
        <h2 className="mt-5 text-lg font-semibold text-white">
          {current ? 'This page is coming soon' : 'Nothing here'}
        </h2>
        <p className="mt-2 max-w-sm text-sm text-slate-400">
          {current
            ? "We're still building this part of JobPilot. Check back soon!"
            : 'The page you opened does not exist.'}
        </p>
        <Link to="/dashboard" className={`${btnSecondary} mt-6`}>
          Back to Overview
        </Link>
      </div>
    </>
  );
}

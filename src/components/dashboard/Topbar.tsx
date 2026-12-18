import { Bell, ChevronRight, Menu, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { findPage } from './navigation';
import ThemeToggle from '../ThemeToggle';

/*
  DASHBOARD TOP BAR
  Shows where the user is (Category › Page), a search box, notifications and the user.
*/
export default function Topbar({ onMenuClick }: { onMenuClick: () => void }) {
  const { pathname } = useLocation();
  const current = findPage(pathname); // e.g. { category: Job Management, page: Find Jobs }

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-white/10 bg-ink-950/85 px-4 backdrop-blur sm:px-6 lg:px-8">
      {/* Phones: open the sidebar */}
      <button
        type="button"
        onClick={onMenuClick}
        aria-label="Open menu"
        className="rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden"
      >
        <Menu size={20} />
      </button>

      {/* Where am I */}
      {current && (
        <p className="flex min-w-0 items-center gap-1.5 text-sm">
          <span className={current.page ? 'hidden truncate text-slate-500 sm:inline' : 'font-semibold text-white'}>
            {current.category.title}
          </span>
          {current.page && (
            <>
              <ChevronRight size={14} className="hidden shrink-0 text-slate-600 sm:block" />
              <span className="truncate font-semibold text-white">{current.page.title}</span>
            </>
          )}
        </p>
      )}

      <div className="ml-auto flex items-center gap-2">
        {/* Search (UI only) */}
        <label className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm md:flex md:w-64">
          <Search size={16} className="text-slate-500" />
          <input placeholder="Search jobs, companies…" className="w-full bg-transparent text-white placeholder:text-slate-500 outline-none" />
        </label>

        {/* Light / dark theme */}
        <ThemeToggle className="size-9" />

        {/* Notifications */}
        <button type="button" aria-label="Notifications" className="relative rounded-lg p-2 text-slate-300 hover:bg-white/10">
          <Bell size={19} />
          <span className="absolute top-1.5 right-1.5 size-2 rounded-full bg-fuchsia-500" />
        </button>

        {/* User */}
        <span className="flex size-9 items-center justify-center rounded-full bg-linear-to-br from-indigo-500 to-fuchsia-500 text-sm font-bold text-white">
          PS
        </span>
      </div>
    </header>
  );
}

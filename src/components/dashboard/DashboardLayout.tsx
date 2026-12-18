import { Suspense, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

/*
  DASHBOARD LAYOUT — the frame around every dashboard page:

  ┌──────────┬───────────────────────────┐
  │          │ Topbar                    │
  │ Sidebar  ├───────────────────────────┤
  │          │ <Outlet /> = current page │
  └──────────┴───────────────────────────┘

  <Outlet /> is where React Router puts the page that matches the URL
  (see the /dashboard routes in src/routes.tsx).
*/
export default function DashboardLayout() {
  const [menuOpen, setMenuOpen] = useState(false); // phones: is the sidebar open?
  const { pathname } = useLocation();

  return (
    <div className="min-h-screen bg-ink-950 text-slate-300">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />

      {/* Leave space for the 288px (w-72) sidebar on desktop */}
      <div className="lg:pl-72">
        <Topbar onMenuClick={() => setMenuOpen(true)} />

        {/* key={pathname} replays the fade-in animation on every page change */}
        <main key={pathname} className="animate-page mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {/* While a page's code downloads, only this area waits — the sidebar stays */}
          <Suspense fallback={<p className="text-sm text-slate-500">Loading…</p>}>
            <Outlet />
          </Suspense>
        </main>
      </div>
    </div>
  );
}

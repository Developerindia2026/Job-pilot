import { Code, Heart } from 'lucide-react';
import logo from '../../assets/logo-mark-opt.png';

/* ---------- Shared styles (same as Home.tsx) ---------- */
const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
const gradientText =
  'bg-linear-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent';

const FOOTER_COLUMNS = [
  {
    title: 'Product',
    links: [
      { label: 'About', href: '/#about' },
      { label: 'Features', href: '/#features' },
      { label: 'How it works', href: '/#how-it-works' },
      { label: 'Pricing', href: '/#pricing' },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'Sign up', href: '/signup' },
      { label: 'Log in', href: '/login' },
    ],
  },
  {
    // Placeholder links: pages not built yet
    title: 'Company',
    links: [
      { label: 'Contact', href: '/#contact' },
      { label: 'Privacy', href: '#' },
      { label: 'Terms', href: '#' },
    ],
  },
];

/* ---------- Logo ---------- */
function Logo() {
  return (
    <a href="/" className="inline-flex items-center gap-2">
      <img src={logo} alt="" width={28} height={27} />
      <span className="text-lg font-bold text-white">
        Job<span className={gradientText}>Pilot</span>
      </span>
    </a>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="relative border-t border-white/10 bg-ink-900/60">
      <div className={`${container} grid gap-10 py-12 md:grid-cols-[1.2fr_2fr] md:gap-12 md:py-16`}>
        {/* Brand */}
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
            Your AI-powered career copilot. Discover, match, apply and track — all from one place.
          </p>
        </div>

        {/* Link columns: always 3 in a row (also on phones) */}
        <div className="grid grid-cols-3 gap-4 sm:gap-8">
          {FOOTER_COLUMNS.map((col) => (
            <div key={col.title}>
              <h3 className="mb-3 text-sm font-semibold text-white sm:mb-4">{col.title}</h3>
              <ul className="space-y-2.5 text-[13px] text-slate-400 sm:space-y-3 sm:text-sm">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <a href={link.href} className="transition hover:text-white">
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/10">
        <div className={`${container} flex flex-col items-center gap-4 py-6 sm:gap-5 sm:py-8`}>
          {/* Developer credit: glowing pill with gradient border */}
          <div className="group/credit relative">
            <div className="absolute -inset-4 bg-[radial-gradient(closest-side,rgb(99_102_241/0.6),transparent)] opacity-40 transition duration-500 group-hover/credit:opacity-60" />
            <div className="relative rounded-full bg-linear-to-r from-[#1e7bff] via-[#8b3cf7] to-[#1e7bff] p-px">
              <p className="flex items-center gap-2 rounded-full bg-ink-950 px-4 py-2 text-xs sm:gap-3 sm:px-5 sm:py-2.5 sm:text-sm">
                <span className="hidden size-7 place-items-center rounded-full bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 text-white transition duration-500 group-hover/credit:rotate-12 sm:grid">
                  <Code size={14} />
                </span>
                <span className="text-slate-400">Designed & Developed by</span>
                <span className={`${gradientText} font-bold tracking-wide`}>Deepanshu Arya</span>
                <Heart size={14} className="animate-pulse fill-rose-500 text-rose-500" />
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-slate-500 sm:text-sm">© {year} JobPilot. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import logo from '../../assets/logo-mark-opt.png';
import ThemeToggle from '../ThemeToggle';

/* ---------- Shared styles (same as Home.tsx) ---------- */
const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-xl bg-linear-to-br from-indigo-600 via-violet-600 to-fuchsia-600 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5 hover:shadow-indigo-600/50';

const NAV_LINKS = [
  { label: 'About', href: '/#about' },
  { label: 'Features', href: '/#features' },
  { label: 'How it works', href: '/#how-it-works' },
  { label: 'Pricing', href: '/#pricing' },
  { label: 'Contact', href: '/#contact' },
];

/* ---------- Logo ---------- */
function Logo() {
  return (
    <a href="/" className="flex items-center gap-2">
      <img src={logo} alt="" width={28} height={35} />
      <span className="text-lg font-bold text-white">
        Job
        <span className="bg-linear-to-r from-indigo-400 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
          Pilot
        </span>
      </span>
    </a>
  );
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false); // dark background after scrolling a bit
  const [hidden, setHidden] = useState(false); // hide on scroll down, show on scroll up
  const [open, setOpen] = useState(false); // mobile menu open?
  const [progress, setProgress] = useState(0); // page scroll progress, 0 to 1

  useEffect(() => {
    let lastY = window.scrollY;
    let frame = 0;

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;

      setScrolled(y > 16);
      setProgress(maxScroll > 0 ? y / maxScroll : 0);

      if (Math.abs(y - lastY) < 6) return; // ignore tiny jitters
      setHidden(y > lastY && y > 300);
      lastY = y;
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update(); // correct state if the page opens mid-scroll
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, []);

  const closeMenu = () => setOpen(false);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-[translate,background-color,border-color] duration-300 ${
        hidden && !open ? '-translate-y-full' : ''
      } ${scrolled || open ? 'border-b border-white/10 bg-ink-950/95 lg:bg-ink-950/80 lg:backdrop-blur-md' : 'border-b border-transparent'}`}
    >
      {/* Scroll progress bar */}
      <div
        style={{ transform: `scaleX(${progress})` }}
        className="absolute inset-x-0 top-0 h-0.5 origin-left bg-linear-to-r from-indigo-500 via-violet-500 to-fuchsia-500"
      />

      <nav className={`${container} flex h-16 items-center justify-between`}>
        <Logo />

        {/* Desktop links (lg+) */}
        <ul className="hidden items-center gap-8 text-sm text-slate-300 lg:flex">
          {NAV_LINKS.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                className="relative transition after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:origin-left after:scale-x-0 after:bg-indigo-400 after:transition hover:text-white hover:after:scale-x-100"
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          {/* Light / dark theme (phones + desktop) */}
          <ThemeToggle />

          {/* Desktop buttons */}
          <div className="hidden items-center gap-3 lg:flex">
            <a
              href="/login"
              className="px-3 py-2 text-sm font-semibold text-slate-200 hover:text-white"
            >
              Log in
            </a>
            <a href="/signup" className={`${btnPrimary} px-4 py-2 text-sm`}>
              Get started free
            </a>
          </div>

          {/* Mobile menu button */}
          <button
            type="button"
            onClick={() => setOpen(!open)}
            aria-label={open ? 'Close menu' : 'Open menu'}
            aria-expanded={open}
            className="grid size-10 place-items-center rounded-xl text-white transition hover:bg-white/5 lg:hidden"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile / tablet menu */}
      {open && (
        <div
          className={`${container} flex max-h-[calc(100dvh-4rem)] flex-col gap-1 overflow-y-auto pb-6 lg:hidden`}
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={closeMenu}
              className="rounded-lg px-3 py-3 text-slate-300 hover:bg-white/5 hover:text-white"
            >
              {link.label}
            </a>
          ))}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <a
              href="/login"
              onClick={closeMenu}
              className="rounded-xl border border-white/15 py-3 text-center font-semibold text-white hover:bg-white/5"
            >
              Log in
            </a>
            <a href="/signup" onClick={closeMenu} className={`${btnPrimary} py-3`}>
              Sign up
            </a>
          </div>
        </div>
      )}
    </header>
  );
}

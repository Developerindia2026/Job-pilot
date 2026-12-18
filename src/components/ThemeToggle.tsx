import { useSyncExternalStore } from 'react';
import { Moon, Sun } from 'lucide-react';

/*
  THEME TOGGLE (sun / moon button) — used in the navbar, auth pages and dashboard.

  - Dark is the default theme.
  - Light theme = the class "light" on <html>. src/index.css swaps the colors for it.
  - The choice is saved in localStorage("theme"), and index.html applies it
    before the page shows, so there is no flash of the wrong theme.
*/

const root = document.documentElement;

// Lets every toggle on the page re-render when the <html> class changes
// (so two buttons on one page always show the same icon)
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root, { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

const isLightNow = () => root.classList.contains('light');

function setTheme(theme: 'light' | 'dark') {
  root.classList.add('theme-switching'); // smooth color fade, see index.css
  root.classList.toggle('light', theme === 'light');
  window.setTimeout(() => root.classList.remove('theme-switching'), 300);

  try {
    localStorage.setItem('theme', theme);
  } catch {
    // storage can be blocked (private mode): the theme still changes for this visit
  }
}

// className: extra classes, e.g. a different size (default size-10)
export default function ThemeToggle({ className = 'size-10' }: { className?: string }) {
  const isLight = useSyncExternalStore(subscribe, isLightNow);
  const label = isLight ? 'Switch to dark theme' : 'Switch to light theme';

  return (
    <button
      type="button"
      onClick={() => setTheme(isLight ? 'dark' : 'light')}
      aria-label={label}
      title={label}
      className={`grid shrink-0 place-items-center rounded-xl border border-white/10 text-slate-300 transition hover:border-white/20 hover:bg-white/5 hover:text-white ${className}`}
    >
      {/* Shows the theme you will switch TO */}
      {isLight ? <Moon size={18} /> : <Sun size={18} />}
    </button>
  );
}

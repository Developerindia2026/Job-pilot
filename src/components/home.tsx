import { useEffect, useRef, useState } from 'react';
import type {
  CSSProperties,
  FormEvent,
  InputHTMLAttributes,
  ReactNode,
  PointerEvent as ReactPointerEvent,
} from 'react';
import {
  ArrowRight,
  Bell,
  BellRing,
  Bot,
  Briefcase,
  Building2,
  CalendarClock,
  ChartColumn,
  Check,
  CircleCheck,
  Clock,
  Code,
  FileText,
  Info,
  LayoutDashboard,
  LoaderCircle,
  Lock,
  Mail,
  MessageSquare,
  Palette,
  Phone,
  Play,
  Radar,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  SquareKanban,
  Star,
  Target,
  TrendingUp,
  User,
  UserRound,
  type LucideIcon,
} from 'lucide-react';

import logoImg from '../assets/logo-mark-opt.png';
import dashboardImg from '../assets/dashboard-ui-opt.jpg';
import softwareImg from '../assets/software-opt.jpg';
import designImg from '../assets/design-opt.jpg';
import businessImg from '../assets/business-opt.jpg';

/* ==========================================================================
   JobPilot — Landing page (single file, Vite + React + Tailwind v4)
   Sections: Hero → Sources → About → Features → How it works → Match engine
             → Audience → Showcase → Testimonials → Trust → Pricing → CTA → Contact
   Requires the @theme + @custom-variant block in index.css (see setup notes).
   ========================================================================== */

/* ---------- Images (compressed copies in src/assets) ---------- */
const ASSETS = {
  logo: logoImg,
  dashboard: dashboardImg,
  audience: {
    software: softwareImg,
    design: designImg,
    business: businessImg,
  },
};

/* ---------- Contact form endpoint ----------
   Leave empty to simulate a successful send (useful while building the UI).
   Set it to your backend URL, e.g. "https://api.jobpilot.in/contact". */
const CONTACT_ENDPOINT = '';

/* ==========================================================================
   Shared styles
   ========================================================================== */
const container = 'mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8';
const btnPrimary =
  'bg-brand inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 font-semibold text-white shadow-lg shadow-indigo-600/30 transition hover:-translate-y-0.5 hover:shadow-xl hover:shadow-indigo-600/40 active:scale-[0.97]';

/* Custom classes used across the page. Wrapped in @layer components so
   Tailwind utilities (e.g. hover:border-*, bg-ink-900/80) still win. */
const GLOBAL_CSS = `
@property --jp-ring { syntax: "<number>"; inherits: false; initial-value: 0; }

@layer base {
  html { scroll-behavior: smooth; }
  @media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
}

@layer components {
  .bg-brand { background-image: linear-gradient(135deg, #4f46e5 0%, #7c3aed 55%, #c026d3 100%); }

  .text-gradient {
    background-image: linear-gradient(90deg, #818cf8, #a78bfa 35%, #e879f9 65%, #818cf8);
    background-size: 200% auto;
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .glass {
    background-color: rgb(255 255 255 / 0.035);
    border: 1px solid rgb(255 255 255 / 0.1);
    /* Spotlight: soft glow that follows the mouse (--mx/--my are set by <CustomCursor />) */
    background-image: radial-gradient(
      360px circle at var(--mx, -999px) var(--my, -999px),
      rgb(139 92 246 / 0.12),
      transparent 70%
    );
  }

  .bg-grid {
    background-image:
      linear-gradient(rgb(255 255 255 / 0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgb(255 255 255 / 0.045) 1px, transparent 1px);
    background-size: 56px 56px;
    -webkit-mask-image: radial-gradient(ellipse at 50% 0%, black 30%, transparent 75%);
    mask-image: radial-gradient(ellipse at 50% 0%, black 30%, transparent 75%);
  }

  @media (min-width: 768px) {
    .glass { -webkit-backdrop-filter: blur(12px); backdrop-filter: blur(12px); }
  }

  .surface-dark { color-scheme: dark; }

  /* ---------- Custom cursor (see <CustomCursor />) ----------
     The layer gets state classes: is-visible, is-hover, is-down, is-text */
  .cursor-dot, .cursor-ring {
    position: fixed; top: 0; left: 0; z-index: 100;
    border-radius: 9999px;
    pointer-events: none;
    opacity: 0;
    will-change: transform;
  }
  .cursor-dot {
    width: 6px; height: 6px;
    background: #fff;
    transition: opacity 0.2s, width 0.2s, height 0.2s;
  }
  .cursor-ring {
    width: 36px; height: 36px;
    border: 1.5px solid rgb(167 139 250 / 0.7);
    transition: opacity 0.3s, width 0.3s cubic-bezier(.2,.8,.2,1), height 0.3s cubic-bezier(.2,.8,.2,1),
      background-color 0.3s, border-color 0.3s;
  }
  .is-visible .cursor-dot, .is-visible .cursor-ring { opacity: 1; }
  /* over links / buttons: ring grows and fills, dot hides */
  .is-hover .cursor-ring { width: 60px; height: 60px; background: rgb(124 58 237 / 0.15); border-color: rgb(196 181 253 / 0.9); }
  .is-hover .cursor-dot { width: 0; height: 0; }
  /* mouse pressed: ring shrinks */
  .is-down .cursor-ring { width: 26px; height: 26px; }
  /* over text fields: hide everything, the normal text caret is shown */
  .is-text .cursor-dot, .is-text .cursor-ring { opacity: 0; }

  /* ---------- Light theme versions of the custom classes above ---------- */
  .light .glass { background-color: rgb(255 255 255 / 0.75); border-color: rgb(15 23 42 / 0.08); box-shadow: 0 1px 2px rgb(15 23 42 / 0.04); }
  .light .bg-grid {
    background-image:
      linear-gradient(rgb(15 23 42 / 0.06) 1px, transparent 1px),
      linear-gradient(90deg, rgb(15 23 42 / 0.06) 1px, transparent 1px);
  }
  .light .stay-dark .bg-grid {
    background-image:
      linear-gradient(rgb(255 255 255 / 0.045) 1px, transparent 1px),
      linear-gradient(90deg, rgb(255 255 255 / 0.045) 1px, transparent 1px);
  }
  .light .text-gradient { background-image: linear-gradient(90deg, #4f46e5, #7c3aed 35%, #c026d3 65%, #4f46e5); }
  .light .surface-dark:not(.stay-dark) { color-scheme: light; }
  .light .score-ring { background: conic-gradient(#7c6bff calc(var(--jp-ring) * 1%), rgb(15 23 42 / 0.08) 0); }
  .light .cursor-dot { background: #7c3aed; }
  .light .cursor-ring { border-color: rgb(124 58 237 / 0.6); }

  /* hide the normal arrow while the custom cursor is on (text fields keep their caret) */
  html.has-custom-cursor, html.has-custom-cursor * { cursor: none !important; }
  html.has-custom-cursor :is(input, textarea, select) { cursor: text !important; }

  .score-ring {
    background: conic-gradient(#7c6bff calc(var(--jp-ring) * 1%), rgb(255 255 255 / 0.1) 0);
    animation: jp-ring 1.4s 0.5s cubic-bezier(.2,.7,.2,1) forwards;
  }

  .animate-fade-up { animation: jp-fade-up 0.8s cubic-bezier(.2,.7,.2,1) both; }
  .animate-float { animation: jp-float 6s ease-in-out infinite; }
  .animate-glow { animation: jp-glow 8s ease-in-out infinite; }
  .animate-shine { animation: jp-shine 6s linear infinite; }
  .animate-marquee { animation: jp-marquee 45s linear infinite; }
  .animate-marquee-reverse { animation: jp-marquee 45s linear infinite reverse; }
  .animate-marquee:hover, .animate-marquee-reverse:hover { animation-play-state: paused; }
  .chart-draw { animation: jp-draw 1.1s cubic-bezier(.2,.7,.2,1) both; }

  /* Scroll-driven effects (progressive enhancement: Chrome/Edge, ignored elsewhere) */
  @supports (animation-timeline: view()) {
    @media (prefers-reduced-motion: no-preference) {
      .scroll-exit {
        animation: jp-exit linear both;
        animation-timeline: scroll(root);
        animation-range: 0px 70vh;
      }
      .dash-tilt {
        transform-origin: 50% 0%;
        animation: jp-tilt linear both;
        animation-timeline: view();
        animation-range: entry 0% cover 35%;
      }
      .parallax {
        animation: jp-parallax linear both;
        animation-timeline: view();
      }
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .animate-fade-up, .animate-float, .animate-glow, .animate-shine,
    .animate-marquee, .animate-marquee-reverse, .chart-draw, .score-ring { animation: none; }
    .score-ring { --jp-ring: var(--target); }
  }
}

@keyframes jp-fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: none; } }
@keyframes jp-float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-8px); } }
@keyframes jp-glow { 0%, 100% { opacity: 0.75; transform: scale(1); } 50% { opacity: 1; transform: scale(1.06); } }
@keyframes jp-shine { to { background-position: 200% center; } }
@keyframes jp-marquee { from { transform: translateX(0); } to { transform: translateX(-50%); } }
@keyframes jp-draw { from { clip-path: inset(-10% 100% -10% -10%); } to { clip-path: inset(-10% -10% -10% -10%); } }
@keyframes jp-ring { to { --jp-ring: var(--target); } }
@keyframes jp-exit { to { opacity: 0.1; transform: translateY(-48px) scale(0.94); } }
@keyframes jp-tilt {
  from { transform: perspective(1400px) rotateX(16deg) scale(0.94); }
  to { transform: perspective(1400px) rotateX(0deg) scale(1); }
}
@keyframes jp-parallax { from { transform: translateY(48px); } to { transform: translateY(-48px); } }
`;

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ==========================================================================
   UI helpers
   ========================================================================== */

/* Reveal — fades/slides its children in once it scrolls into view.
   Adds `group` + `data-visible`, so children can use `group-data-visible:*`. */
type RevealFrom = 'up' | 'left' | 'right' | 'scale';
const REVEAL_HIDDEN: Record<RevealFrom, string> = {
  up: 'translate-y-8',
  left: '-translate-x-10',
  right: 'translate-x-10',
  scale: 'scale-95',
};

function Reveal({
  children,
  from = 'up',
  delay = 0,
  className = '',
}: {
  children: ReactNode;
  from?: RevealFrom;
  delay?: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -60px 0px' }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-visible={visible || undefined}
      style={{ transitionDelay: `${delay}ms` }}
      className={`group transition duration-1000 ease-[cubic-bezier(.16,1,.3,1)] ${
        visible
          ? 'translate-x-0 translate-y-0 scale-100 opacity-100'
          : `opacity-0 ${REVEAL_HIDDEN[from]}`
      } ${className}`}
    >
      {children}
    </div>
  );
}

/* CustomCursor — a small dot + a ring that smoothly follows the mouse.
   Also powers two small effects:
   - magnetic buttons: primary (.bg-brand) buttons lean toward the mouse
   - card spotlight: .glass cards get a glow under the mouse (via --mx / --my)
   Only runs on devices with a real mouse, and is off for "reduce motion" users.
   Moves elements with direct style updates (no React re-renders) = smooth + light. */
const canUseCustomCursor = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
  !prefersReducedMotion();

const HOVER_TARGETS = 'a, button, [role="button"], label, summary, select';
const TEXT_TARGETS = 'input, textarea, [contenteditable="true"]';
const MAGNET_TARGETS = 'a.bg-brand, button.bg-brand';

function CustomCursor() {
  const [enabled] = useState(canUseCustomCursor);
  const layerRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const layer = layerRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    if (!enabled || !layer || !dot || !ring) return;

    document.documentElement.classList.add('has-custom-cursor');

    const mouse = { x: -100, y: -100 }; // where the mouse really is
    const ringPos = { x: -100, y: -100 }; // where the ring is drawn (trails behind)
    let raf = 0;
    let magnet: HTMLElement | null = null; // button currently pulled by the mouse
    let spotlight: HTMLElement | null = null; // card currently lit by the mouse

    const place = (el: HTMLElement, x: number, y: number) => {
      el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
    };

    // Ring eases toward the mouse a bit every frame; stops when it catches up (saves battery)
    const followMouse = () => {
      ringPos.x += (mouse.x - ringPos.x) * 0.2;
      ringPos.y += (mouse.y - ringPos.y) * 0.2;
      place(ring, ringPos.x, ringPos.y);

      const stillMoving = Math.abs(mouse.x - ringPos.x) > 0.1 || Math.abs(mouse.y - ringPos.y) > 0.1;
      raf = stillMoving ? requestAnimationFrame(followMouse) : 0;
    };

    const releaseMagnet = () => {
      if (magnet) magnet.style.transform = '';
      magnet = null;
    };

    const clearSpotlight = () => {
      spotlight?.style.removeProperty('--mx');
      spotlight?.style.removeProperty('--my');
      spotlight = null;
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      place(dot, mouse.x, mouse.y); // the dot sticks exactly to the mouse
      if (!raf) raf = requestAnimationFrame(followMouse);

      const target = e.target instanceof Element ? e.target : null;
      layer.classList.add('is-visible');
      layer.classList.toggle('is-hover', !!target?.closest(HOVER_TARGETS));
      layer.classList.toggle('is-text', !!target?.closest(TEXT_TARGETS));

      // Magnetic buttons: move up to 25% of the distance toward the mouse
      const button = target?.closest<HTMLElement>(MAGNET_TARGETS) ?? null;
      if (button !== magnet) releaseMagnet();
      if (button) {
        magnet = button;
        const box = button.getBoundingClientRect();
        const dx = (mouse.x - (box.left + box.width / 2)) * 0.25;
        const dy = (mouse.y - (box.top + box.height / 2)) * 0.25;
        button.style.transform = `translate(${dx}px, ${dy}px)`;
      }

      // Card spotlight: tell the card where the mouse is inside it
      const card = target?.closest<HTMLElement>('.glass') ?? null;
      if (card !== spotlight) clearSpotlight();
      if (card) {
        spotlight = card;
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${mouse.x - box.left}px`);
        card.style.setProperty('--my', `${mouse.y - box.top}px`);
      }
    };

    const onDown = () => layer.classList.add('is-down');
    const onUp = () => layer.classList.remove('is-down');
    const onLeaveWindow = () => {
      layer.classList.remove('is-visible');
      releaseMagnet();
      clearSpotlight();
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    document.documentElement.addEventListener('mouseleave', onLeaveWindow);

    return () => {
      cancelAnimationFrame(raf);
      releaseMagnet();
      clearSpotlight();
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      document.documentElement.removeEventListener('mouseleave', onLeaveWindow);
    };
  }, [enabled]);

  if (!enabled) return null; // phones, tablets and "reduce motion" users keep the normal cursor

  return (
    <div ref={layerRef} aria-hidden="true">
      <div ref={ringRef} className="cursor-ring" />
      <div ref={dotRef} className="cursor-dot" />
    </div>
  );
}

/* CountUp — counts from 0 to `to` when it first enters the viewport */
function CountUp({
  to,
  suffix = '',
  duration = 1600,
  className = '',
}: {
  to: number;
  suffix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [value, setValue] = useState(0);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (prefersReducedMotion() || typeof IntersectionObserver === 'undefined') {
      setValue(to);
      return;
    }
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const tick = (now: number) => {
          const t = Math.min(1, (now - start) / duration);
          setValue(Math.round(to * (1 - Math.pow(1 - t, 3))));
          if (t < 1) raf = requestAnimationFrame(tick);
        };
        raf = requestAnimationFrame(tick);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [to, duration]);

  return (
    <span ref={ref} className={`tabular-nums ${className}`}>
      {value.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

/* Centered section heading with eyebrow pill */
function SectionHeading({
  eyebrow,
  title,
  subtitle,
}: {
  eyebrow: string;
  title: ReactNode;
  subtitle?: string;
}) {
  return (
    <Reveal className="mx-auto mb-10 max-w-3xl text-center sm:mb-16">
      <p className="mb-4 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-widest text-indigo-300 uppercase">
        {eyebrow}
      </p>
      <h2 className="text-3xl font-bold tracking-tight text-balance text-white sm:text-4xl lg:text-5xl">
        {title}
      </h2>
      {subtitle && (
        <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg">
          {subtitle}
        </p>
      )}
    </Reveal>
  );
}

/* Text input with icon, label and error message */
type FieldProps = InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  label: string;
  icon: LucideIcon;
  error?: string;
};

function Field({ id, label, icon: Icon, error, ...rest }: FieldProps) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block text-sm font-medium text-slate-300">
        {label}
      </label>
      <div className="relative">
        <Icon
          size={18}
          className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-slate-500"
        />
        <input
          id={id}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
          className={`w-full rounded-xl border bg-ink-800 py-3 pr-4 pl-11 text-white outline-none transition placeholder:text-slate-500 focus:ring-4 ${
            error
              ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-500/20'
              : 'border-white/10 focus:border-indigo-400 focus:ring-indigo-500/20'
          }`}
          {...rest}
        />
      </div>
      {error && (
        <p id={`${id}-error`} className="mt-2 text-sm text-rose-400">
          {error}
        </p>
      )}
    </div>
  );
}

/* ==========================================================================
   1. HERO
   ========================================================================== */
const TRUST_POINTS = ['Free forever plan', 'No credit card needed', 'You approve every email'];

function Hero() {
  return (
    <section className="relative isolate overflow-hidden pt-28 pb-16 sm:pt-40 sm:pb-24">
      {/* Background: grid + pulsing brand glows */}
      <div className="bg-grid absolute inset-0 -z-10" />
      <div className="animate-glow absolute -top-40 left-1/2 -z-10 h-[700px] w-[min(1200px,170vw)] -translate-x-1/2 bg-[radial-gradient(closest-side,rgb(79_70_229/0.3),transparent)]" />
      <div
        style={{ animationDelay: '3s' }}
        className="animate-glow absolute top-[45%] -left-40 -z-10 size-96 bg-[radial-gradient(closest-side,rgb(30_123_255/0.2),transparent)]"
      />
      <div
        style={{ animationDelay: '5s' }}
        className="animate-glow absolute top-[60%] -right-40 -z-10 size-96 bg-[radial-gradient(closest-side,rgb(124_58_237/0.25),transparent)]"
      />

      <div className={container}>
        {/* Copy (shrinks + fades as you scroll past) */}
        <div className="scroll-exit mx-auto max-w-5xl text-center">
          <p className="animate-fade-up glass mb-8 inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs text-indigo-200 sm:text-sm">
            <Sparkles size={15} className="text-violet-300" /> AI-powered job search & application
            tracker
          </p>

          <h1
            style={{ animationDelay: '100ms' }}
            className="animate-fade-up text-[2.4rem] leading-[1.05] font-extrabold tracking-tight text-balance text-white sm:text-6xl lg:text-7xl"
          >
            The AI job search copilot that lands you{' '}
            <span className="text-gradient animate-shine">the right role</span>
          </h1>

          <p
            style={{ animationDelay: '200ms' }}
            className="animate-fade-up mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-400 sm:text-lg"
          >
            JobPilot finds jobs from LinkedIn, Naukri, Indeed and 10+ sources, scores how well you
            match each one, writes your application emails and tracks every step — all from one
            dashboard.
          </p>

          {/* CTAs */}
          <div
            style={{ animationDelay: '300ms' }}
            className="animate-fade-up mt-10 flex flex-col justify-center gap-4 sm:flex-row"
          >
            <a href="/signup" className={`${btnPrimary} group/cta px-8 py-4 text-lg`}>
              Start for free{' '}
              <ArrowRight size={20} className="transition group-hover/cta:translate-x-1" />
            </a>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-3 rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-lg font-semibold text-white transition hover:border-white/30 hover:bg-white/10"
            >
              <span className="bg-brand grid size-8 place-items-center rounded-full">
                <Play size={14} fill="currentColor" />
              </span>
              See how it works
            </a>
          </div>

          {/* Trust points */}
          <ul
            style={{ animationDelay: '400ms' }}
            className="animate-fade-up mt-8 flex flex-wrap justify-center gap-x-8 gap-y-2 text-sm text-slate-400"
          >
            {TRUST_POINTS.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check size={16} className="text-emerald-400" /> {t}
              </li>
            ))}
          </ul>
        </div>

        {/* Dashboard preview with floating notification */}
        <div className="relative">
          <DashboardPreview />

          <div
            style={{ animationDelay: '2s' }}
            className="animate-float glass absolute right-[12%] -bottom-7 z-10 hidden items-center gap-3 rounded-2xl bg-ink-900/80 px-4 py-3 text-sm xl:flex"
          >
            <Sparkles size={20} className="text-violet-300" />
            <span>
              <span className="block font-semibold text-white">Email drafted</span>
              <span className="text-xs text-slate-400">Waiting for your approval</span>
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- Hero product preview: interactive mock dashboard (sample data) ---------- */
const DASH_NAV = [
  { icon: LayoutDashboard, label: 'Dashboard' },
  { icon: Radar, label: 'Job feed' },
  { icon: Target, label: 'Matches' },
  { icon: FileText, label: 'Resumes' },
  { icon: SquareKanban, label: 'Applications' },
  { icon: Bot, label: 'AI assistant' },
  { icon: BellRing, label: 'Alerts' },
  { icon: ChartColumn, label: 'Analytics' },
];

const DASH_STATS = [
  {
    label: 'Jobs discovered',
    value: 248,
    delta: '+32 this week',
    trend: [12, 18, 15, 22, 26, 24, 32],
  },
  { label: 'Saved jobs', value: 36, delta: '+5 this week', trend: [3, 4, 4, 6, 5, 7, 8] },
  { label: 'Applications', value: 18, delta: '+4 this week', trend: [1, 2, 2, 3, 2, 4, 4] },
  { label: 'Interviews', value: 4, delta: '2 upcoming', trend: [0, 0, 1, 0, 1, 1, 2] },
];

type Mode = 'Remote' | 'Hybrid' | 'On-site';
const MATCHES: {
  role: string;
  company: string;
  city: string;
  mode: Mode;
  source: string;
  score: number;
}[] = [
  {
    role: 'Frontend Engineer',
    company: 'Postman',
    city: '₹18–24 LPA',
    mode: 'Remote',
    source: 'LinkedIn',
    score: 92,
  },
  {
    role: 'Full Stack Developer',
    company: 'CRED',
    city: 'Bengaluru',
    mode: 'Hybrid',
    source: 'Wellfound',
    score: 86,
  },
  {
    role: 'UI Engineer',
    company: 'Swiggy',
    city: '₹16–22 LPA',
    mode: 'Remote',
    source: 'Indeed',
    score: 83,
  },
  {
    role: 'React Developer',
    company: 'Zoho',
    city: 'Chennai',
    mode: 'On-site',
    source: 'Naukri',
    score: 78,
  },
  {
    role: 'SDE I — Web',
    company: 'Razorpay',
    city: 'Bengaluru',
    mode: 'Hybrid',
    source: 'Indeed',
    score: 71,
  },
];
const FILTERS = ['All', 'Remote', 'Hybrid'] as const;

const DASH_PIPELINE = [
  { stage: 'Applied', count: 18 },
  { stage: 'Assessment', count: 6 },
  { stage: 'Interview', count: 4 },
  { stage: 'Offer', count: 1 },
];

/* Applications sent per day (sample) */
const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((label, i) => ({
  label,
  value: [3, 5, 4, 7, 6, 2, 4][i],
}));
const MONTH = Array.from({ length: 30 }, (_, i) => ({
  label: `Nov ${i + 1}`,
  value: Math.round(3 + 2.5 * Math.sin(i / 2.3) + (i % 5 === 0 ? 2 : 0) + i / 10),
}));
const RANGES = { '7D': WEEK, '30D': MONTH } as const;

// Score colour bands: strong / good / fair
const scoreColor = (s: number) =>
  s >= 85
    ? 'bg-emerald-500/15 text-emerald-300'
    : s >= 75
      ? 'bg-indigo-500/20 text-indigo-200'
      : 'bg-amber-500/15 text-amber-300';

function Sparkline({ data }: { data: number[] }) {
  const max = Math.max(...data, 1);
  const pts = data
    .map((v, i) => `${(i / (data.length - 1)) * 100},${28 - (v / max) * 24}`)
    .join(' ');
  return (
    <svg
      aria-hidden
      viewBox="0 0 100 30"
      preserveAspectRatio="none"
      className="h-7 w-14 shrink-0 text-indigo-300 sm:w-20"
    >
      <polyline points={`0,30 ${pts} 100,30`} className="fill-current opacity-10" stroke="none" />
      <polyline
        points={pts}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

function ActivityChart() {
  const [range, setRange] = useState<keyof typeof RANGES>('7D');
  const [hover, setHover] = useState<number | null>(null);
  const data = RANGES[range];
  const n = data.length;
  const total = data.reduce((s, d) => s + d.value, 0);
  const yMax = Math.ceil(Math.max(...data.map((d) => d.value)) / 4) * 4;
  const x = (i: number) => (i / (n - 1)) * 100;
  const y = (v: number) => 100 - (v / yMax) * 100;
  const line = data.map((d, i) => `${i ? 'L' : 'M'}${x(i)},${y(d.value)}`).join(' ');
  const tickEvery = n > 7 ? 7 : 1;

  const onMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const i = Math.round(((e.clientX - rect.left) / rect.width) * (n - 1));
    const next = Math.min(n - 1, Math.max(0, i));
    if (next !== hover) setHover(next);
  };

  const active = hover !== null ? data[hover] : null;

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-sm font-semibold text-white">Applications sent</p>
          <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
            <span className="text-lg font-extrabold text-white">{total}</span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <TrendingUp size={12} /> {range === '7D' ? '+18%' : '+24%'}
            </span>
            vs previous {range === '7D' ? 'week' : 'month'}
          </p>
        </div>
        <div
          role="group"
          aria-label="Time range"
          className="flex rounded-lg border border-white/10 bg-white/5 p-0.5 text-xs"
        >
          {(Object.keys(RANGES) as (keyof typeof RANGES)[]).map((r) => (
            <button
              key={r}
              type="button"
              aria-pressed={range === r}
              onClick={() => {
                setRange(r);
                setHover(null);
              }}
              className={`rounded-md px-2.5 py-1 font-semibold transition-colors ${
                range === r ? 'bg-brand text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
      </div>

      <div className="flex gap-2">
        <div
          aria-hidden
          className="flex h-24 flex-col justify-between text-right text-[10px] text-slate-500 sm:h-28"
        >
          <span>{yMax}</span>
          <span>{yMax / 2}</span>
          <span>0</span>
        </div>

        <div className="min-w-0 flex-1">
          <div
            onPointerMove={onMove}
            onPointerDown={onMove}
            onPointerLeave={() => setHover(null)}
            className="relative h-24 cursor-crosshair touch-pan-y sm:h-28"
          >
            <div aria-hidden className="absolute inset-0 flex flex-col justify-between">
              <span className="border-t border-dashed border-white/10" />
              <span className="border-t border-dashed border-white/10" />
              <span className="border-t border-white/15" />
            </div>

            <svg
              key={range}
              role="img"
              aria-label={`Applications sent per day, last ${range === '7D' ? '7' : '30'} days, ${total} total`}
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
              className="chart-draw absolute inset-0 size-full overflow-visible"
            >
              <defs>
                <linearGradient id="activity-fill" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#7c6bff" stopOpacity="0.35" />
                  <stop offset="100%" stopColor="#7c6bff" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path d={`${line} L100,100 L0,100 Z`} fill="url(#activity-fill)" />
              <path
                d={line}
                fill="none"
                stroke="#7c6bff"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </svg>

            {active && hover !== null && (
              <>
                <span
                  aria-hidden
                  style={{ left: `${x(hover)}%` }}
                  className="pointer-events-none absolute inset-y-0 w-px -translate-x-1/2 bg-white/20"
                />
                <span
                  aria-hidden
                  style={{ left: `${x(hover)}%`, top: `${y(active.value)}%` }}
                  className="pointer-events-none absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7c6bff] ring-2 ring-ink-900"
                />
                <span
                  style={{ left: `clamp(3rem, ${x(hover)}%, calc(100% - 3rem))` }}
                  className="pointer-events-none absolute -top-2 z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-white/10 bg-ink-800 px-2.5 py-1.5 text-center text-xs whitespace-nowrap shadow-lg"
                >
                  <span className="block text-slate-400">{active.label}</span>
                  <span className="font-bold text-white">{active.value} applications</span>
                </span>
              </>
            )}
          </div>

          <div aria-hidden className="relative mt-2 h-3 text-[10px] text-slate-500">
            {data.map((d, i) =>
              i % tickEvery === 0 ? (
                <span
                  key={d.label}
                  style={{ left: `${x(i)}%` }}
                  className={`absolute top-0 -translate-x-1/2 ${i === 0 ? 'translate-x-0' : ''} ${i === n - 1 ? '-translate-x-full' : ''}`}
                >
                  {d.label}
                </span>
              ) : null
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function PipelineFunnel() {
  const top = DASH_PIPELINE[0].count;
  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <p className="mb-2 text-sm font-semibold text-white">Application pipeline</p>
      <div className="space-y-1">
        {DASH_PIPELINE.map((p, i) => (
          <div
            key={p.stage}
            className="group/row -mx-2 rounded-lg px-2 py-1 transition-colors hover:bg-white/5"
          >
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-400">{p.stage}</span>
              <span className="flex items-center gap-2">
                {i > 0 && (
                  <span className="text-[10px] text-slate-500 opacity-0 transition-opacity group-hover/row:opacity-100">
                    {Math.round((p.count / top) * 100)}% of applied
                  </span>
                )}
                <span className="font-semibold text-white">{p.count}</span>
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-white/5">
              <div
                style={{
                  width: `${Math.max(6, (p.count / top) * 100)}%`,
                  transitionDelay: `${700 + i * 150}ms`,
                }}
                className="bg-brand h-full origin-left scale-x-0 rounded-full transition-transform duration-1000 group-data-visible:scale-x-100"
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function TopMatches() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>('All');
  const rows = (filter === 'All' ? MATCHES : MATCHES.filter((m) => m.mode === filter)).slice(0, 3);

  return (
    <div className="rounded-xl border border-white/10 bg-white/[0.03] p-4">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-white">Top matches for you</p>
        <div role="group" aria-label="Filter by work mode" className="flex gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter === f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold transition-colors ${
                filter === f
                  ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-200'
                  : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-white'
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>
      <ul className="divide-y divide-white/5">
        {rows.map((m, i) => (
          <li
            key={`${filter}-${m.company}`}
            style={{ transitionDelay: `${600 + i * 150}ms` }}
            className="group/match -mx-2 flex translate-x-4 items-center gap-3 rounded-lg px-2 py-2 opacity-0 transition duration-700 group-data-visible:translate-x-0 group-data-visible:opacity-100 hover:bg-white/[0.04]"
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ink-800 text-sm font-bold text-indigo-200 transition-transform group-hover/match:scale-105">
              {m.company[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-white">{m.role}</p>
              <p className="truncate text-xs text-slate-400">
                {m.company} · {m.city} · {m.mode}
              </p>
            </div>
            <span className="hidden rounded-md bg-white/5 px-2 py-0.5 text-[11px] text-slate-400 sm:inline">
              {m.source}
            </span>
            <span className={`rounded-md px-2 py-1 text-xs font-bold ${scoreColor(m.score)}`}>
              {m.score}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function DashboardPreview() {
  const [activeNav, setActiveNav] = useState('Dashboard');

  return (
    <div className="dash-tilt relative mx-auto mt-14 max-w-6xl sm:mt-20">
      <div className="animate-glow absolute -inset-x-10 -top-10 -bottom-20 -z-10 bg-[radial-gradient(closest-side,rgb(79_70_229/0.35),transparent)]" />

      <Reveal from="scale">
        <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900 text-left shadow-2xl shadow-indigo-950/60">
          {/* Window chrome */}
          <div className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
            <span className="size-3 rounded-full bg-rose-400/70" />
            <span className="size-3 rounded-full bg-amber-400/70" />
            <span className="size-3 rounded-full bg-emerald-400/70" />
            <span className="mx-auto hidden rounded-md bg-white/5 px-4 py-1 text-xs text-slate-500 sm:block">
              app.jobpilot.in/dashboard
            </span>
          </div>

          <div className="flex">
            {/* Sidebar (md+) */}
            <aside className="hidden w-56 shrink-0 flex-col border-r border-white/10 p-4 md:flex">
              <div className="mb-5 flex items-center gap-2">
                <img src={ASSETS.logo} alt="" width={24} height={23} />
                <span className="font-bold text-white">
                  Job<span className="text-gradient">Pilot</span>
                </span>
              </div>
              <ul className="space-y-1 text-sm">
                {DASH_NAV.map(({ icon: Icon, label }) => {
                  const active = activeNav === label;
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() => setActiveNav(label)}
                        className={`relative flex w-full items-center gap-3 rounded-lg px-3 py-1.5 text-left transition-colors ${
                          active
                            ? 'bg-white/10 text-white'
                            : 'text-slate-400 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        {active && (
                          <span className="bg-brand absolute top-2 bottom-2 left-0 w-0.5 rounded-full" />
                        )}
                        <Icon size={16} /> {label}
                      </button>
                    </li>
                  );
                })}
              </ul>

              {/* Profile strength ring */}
              <div className="mt-4 flex items-center gap-3 rounded-xl bg-white/5 p-3">
                <div
                  style={{ '--target': 82 } as CSSProperties}
                  className="score-ring grid size-11 shrink-0 place-items-center rounded-full"
                >
                  <span className="grid size-8 place-items-center rounded-full bg-ink-900 text-[11px] font-bold text-white">
                    82
                  </span>
                </div>
                <div className="text-xs">
                  <p className="font-semibold text-white">Profile strength</p>
                  <p className="text-slate-500">Add 2 skills to reach 90</p>
                </div>
              </div>

              {/* AI credit meter */}
              <div className="mt-auto rounded-xl bg-white/5 p-3 text-xs">
                <div className="mb-2 flex justify-between text-slate-400">
                  <span>AI credits</span>
                  <span className="text-white">342 / 500</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div className="bg-brand h-full w-[68%] origin-left scale-x-0 rounded-full transition-transform delay-500 duration-1000 group-data-visible:scale-x-100" />
                </div>
                <p className="mt-2 text-slate-500">Pro plan · resets in 12 days</p>
              </div>
            </aside>

            {/* Main area */}
            <div className="min-w-0 flex-1 p-3 sm:p-5">
              <div className="mb-4 flex items-center justify-between gap-4">
                <div className="min-w-0">
                  <p className="truncate text-base font-bold text-white sm:text-lg">
                    Good morning, Priya
                  </p>
                  <p className="truncate text-xs text-slate-400">
                    24 new jobs match your profile today
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="hidden items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-500 lg:flex">
                    <Search size={14} /> Search jobs, companies, skills
                  </span>
                  <span className="relative grid size-8 place-items-center rounded-lg bg-white/5 text-slate-300">
                    <Bell size={16} />
                    <span className="absolute top-1.5 right-1.5 size-1.5 rounded-full bg-rose-400" />
                  </span>
                  <span className="bg-brand grid size-8 place-items-center rounded-full text-xs font-bold text-white">
                    PS
                  </span>
                </div>
              </div>

              {/* Stat tiles */}
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                {DASH_STATS.map((s) => (
                  <div
                    key={s.label}
                    className="rounded-xl border border-white/10 bg-white/[0.03] p-3 transition duration-300 hover:-translate-y-0.5 hover:border-indigo-400/30"
                  >
                    <p className="truncate text-xs text-slate-400">{s.label}</p>
                    <div className="mt-1 flex items-end justify-between gap-2">
                      <CountUp
                        to={s.value}
                        className="block text-xl font-extrabold text-white sm:text-2xl"
                      />
                      <Sparkline data={s.trend} />
                    </div>
                    <p className="text-[11px] text-emerald-400">{s.delta}</p>
                  </div>
                ))}
              </div>

              <div className="mt-3 grid gap-3 lg:grid-cols-3">
                <div className="grid gap-3 lg:col-span-2">
                  <ActivityChart />
                  <TopMatches />
                </div>
                <div className="grid content-start gap-3">
                  <PipelineFunnel />

                  <div className="hidden rounded-xl border border-white/10 bg-white/[0.03] p-4 sm:block">
                    <p className="mb-1 text-sm font-semibold text-white">Upcoming</p>
                    <div className="text-xs">
                      {[
                        {
                          icon: CalendarClock,
                          tone: 'text-violet-300',
                          title: 'Interview · CRED',
                          when: 'Tomorrow, 11:00 AM',
                        },
                        {
                          icon: Mail,
                          tone: 'text-sky-300',
                          title: 'Follow up · Razorpay',
                          when: 'Draft ready for your review',
                        },
                        {
                          icon: Target,
                          tone: 'text-emerald-300',
                          title: 'Assessment · Zoho',
                          when: 'Fri, due 6:00 PM',
                        },
                      ].map(({ icon: Icon, tone, title, when }) => (
                        <p
                          key={title}
                          className="-mx-2 flex gap-3 rounded-lg px-2 py-1.5 transition-colors hover:bg-white/5"
                        >
                          <Icon size={16} className={`shrink-0 ${tone}`} />
                          <span>
                            <span className="block text-white">{title}</span>
                            <span className="text-slate-400">{when}</span>
                          </span>
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Reveal>
    </div>
  );
}

/* ==========================================================================
   2. SOURCES — infinite marquee of job platforms
   ========================================================================== */
const SOURCES: { name: string; mark?: string; color: string }[] = [
  { name: 'LinkedIn', mark: 'in', color: '#0a66c2' },
  { name: 'Indeed', mark: 'i', color: '#2557a7' },
  { name: 'Naukri', mark: 'N', color: '#4a90e2' },
  { name: 'Glassdoor', mark: 'G', color: '#0caa41' },
  { name: 'Wellfound', mark: 'W', color: '#ec4899' },
  { name: 'Internshala', mark: 'IS', color: '#008bdc' },
  { name: 'Remote OK', mark: 'R', color: '#ff4742' },
  { name: 'Arbeitnow', mark: 'A', color: '#7c3aed' },
  { name: 'Career pages', color: '#f59e0b' },
];

function Sources() {
  return (
    <Reveal>
      <section className="border-y border-white/5 py-10">
        <p className={`${container} mb-8 text-center text-sm text-slate-500`}>
          One search across the platforms you already use
        </p>

        <div className="relative overflow-hidden [mask-image:linear-gradient(90deg,transparent,black_15%,black_85%,transparent)]">
          <div className="animate-marquee flex w-max">
            {[...SOURCES, ...SOURCES, ...SOURCES, ...SOURCES].map(({ name, mark, color }, i) => (
              <span
                key={i}
                aria-hidden={i >= SOURCES.length}
                className="group/src mr-10 flex items-center gap-3 text-xl font-bold whitespace-nowrap text-slate-500 transition hover:text-white sm:mr-16 sm:text-2xl"
              >
                <span
                  style={{ backgroundColor: color }}
                  className="grid size-9 shrink-0 place-items-center rounded-xl text-sm font-extrabold tracking-tight text-[#fff] shadow-md transition duration-300 group-hover/src:scale-110 sm:size-10"
                >
                  {mark ?? <Building2 size={18} />}
                </span>
                {name}
              </span>
            ))}
          </div>
        </div>
      </section>
    </Reveal>
  );
}

/* ==========================================================================
   3. ABOUT — "What is JobPilot?"
   ========================================================================== */
const ABOUT_POINTS = [
  {
    icon: FileText,
    title: 'You add your resume',
    text: 'Upload a PDF or DOCX once. Jobs flow in from LinkedIn, Naukri, Indeed, Glassdoor, Wellfound and career pages.',
  },
  {
    icon: Sparkles,
    title: 'JobPilot AI does the busywork',
    text: 'It collects, matches, writes and tracks, so you stop juggling five tabs and a spreadsheet.',
  },
  {
    icon: Target,
    title: 'You get a clear plan',
    text: 'Jobs ranked for you, skill gaps explained, emails drafted for your approval and every application tracked.',
  },
];

type AboutStat = { value: number; suffix: string; label: string } | { text: string; label: string };
const ABOUT_STATS: AboutStat[] = [
  { value: 10, suffix: '+', label: 'Job platforms' },
  { value: 6, suffix: '', label: 'Match signals explained' },
  { value: 100, suffix: '%', label: 'Emails need your approval' },
  { text: '₹0', label: 'To get started' },
];

function About() {
  return (
    <section id="about" className="scroll-mt-16 overflow-x-clip py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          {/* Left: content */}
          <Reveal from="left">
            <p className="mb-4 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-widest text-indigo-300 uppercase">
              About JobPilot
            </p>
            <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
              What is <span className="text-gradient">JobPilot?</span>
            </h2>
            <p className="mt-5 text-base leading-relaxed text-slate-400 sm:text-lg">
              Your AI career copilot. It finds the right jobs, shows how well you match, helps you
              apply and tracks it all in one place.
            </p>

            <ol className="relative mt-9 space-y-7">
              <span
                aria-hidden
                className="absolute top-6 bottom-6 left-5 w-px bg-linear-to-b from-indigo-400/50 via-violet-400/30 to-transparent"
              />
              {ABOUT_POINTS.map(({ icon: Icon, title, text }, i) => (
                <li
                  key={title}
                  style={{ transitionDelay: `${250 + i * 150}ms` }}
                  className="relative flex translate-y-3 gap-4 opacity-0 transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100"
                >
                  <span className="bg-brand grid size-10 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/30">
                    <Icon size={18} />
                  </span>
                  <div>
                    <h3 className="font-semibold text-white">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-400">{text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <a
              href="#how-it-works"
              className="group/link mt-9 inline-flex items-center gap-2 font-semibold text-indigo-300 hover:text-white"
            >
              See how it works{' '}
              <ArrowRight size={18} className="transition group-hover/link:translate-x-1" />
            </a>
          </Reveal>

          {/* Right: product screenshot */}
          <Reveal from="right" delay={150}>
            <div className="relative sm:px-4 sm:pb-6">
              <div className="absolute -inset-6 -z-10 bg-[radial-gradient(closest-side,rgb(79_70_229/0.28),transparent)]" />

              <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900 shadow-2xl shadow-indigo-950/30">
                <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
                  <span className="size-2.5 rounded-full bg-rose-400/70" />
                  <span className="size-2.5 rounded-full bg-amber-400/70" />
                  <span className="size-2.5 rounded-full bg-emerald-400/70" />
                  <span className="mx-auto hidden rounded-md bg-white/5 px-4 py-0.5 text-xs text-slate-500 sm:block">
                    app.jobpilot.in/dashboard
                  </span>
                </div>
                <div className="relative aspect-[16/10] overflow-hidden bg-ink-800">
                  <img
                    src={ASSETS.dashboard}
                    alt="JobPilot dashboard showing jobs discovered, top matches with compatibility scores and upcoming interviews"
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 size-full scale-105 object-cover object-top-left transition-transform duration-[1600ms] ease-out group-data-visible:scale-100"
                  />
                </div>
              </div>

              {/* Floating: match score (sm+) */}
              <div
                style={{ transitionDelay: '700ms' }}
                className="absolute bottom-0 left-0 hidden translate-y-3 items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 px-4 py-3 opacity-0 shadow-xl transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100 sm:-left-2 sm:flex"
              >
                <span className="animate-float flex items-center gap-3">
                  <span className="grid size-10 place-items-center rounded-xl bg-emerald-500/15 text-sm font-bold text-emerald-400">
                    92%
                  </span>
                  <span>
                    <span className="block text-sm font-semibold text-white">
                      Frontend Engineer
                    </span>
                    <span className="block text-xs text-slate-400">Postman · Remote</span>
                  </span>
                </span>
              </div>

              {/* Floating: email awaiting approval (sm+) */}
              <div
                style={{ transitionDelay: '900ms' }}
                className="absolute top-16 -right-2 hidden translate-y-3 items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 px-4 py-3 opacity-0 shadow-xl transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100 sm:flex"
              >
                <span className="grid size-9 place-items-center rounded-xl bg-indigo-500/15 text-indigo-300">
                  <Mail size={16} />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-white">Email drafted</span>
                  <span className="block text-xs text-slate-400">Waiting for your approval</span>
                </span>
              </div>
            </div>
          </Reveal>
        </div>

        {/* Key numbers strip */}
        <Reveal delay={200} className="mt-14">
          <div className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 lg:grid-cols-4">
            {ABOUT_STATS.map((s) => (
              <div
                key={s.label}
                className="flex flex-col items-center justify-center bg-ink-900 px-3 py-4 text-center"
              >
                <p className="text-gradient text-2xl font-extrabold sm:text-3xl">
                  {'value' in s ? <CountUp to={s.value} suffix={s.suffix} /> : s.text}
                </p>
                <p className="mt-0.5 text-xs text-slate-400 sm:text-sm">{s.label}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   4. FEATURES — bento grid
   ========================================================================== */
const FEATURES = [
  {
    icon: Radar,
    title: 'Multi-source job discovery',
    text: 'Jobs from LinkedIn, Indeed, Naukri, Wellfound, career pages and more — normalised, de-duplicated and checked for freshness.',
    wide: true,
  },
  {
    icon: Target,
    title: 'Explainable job matching',
    text: 'A compatibility score built from skills, experience, location and salary — with the reasons behind it.',
  },
  {
    icon: FileText,
    title: 'Resume intelligence',
    text: 'Upload PDF or DOCX. We extract your skills and experience and suggest ATS-friendly improvements. Your original is never overwritten.',
  },
  {
    icon: Mail,
    title: 'AI emails & cover letters',
    text: 'Personalised application emails, recruiter outreach and cover letters in formal or friendly tones.',
  },
  {
    icon: SquareKanban,
    title: 'Application tracker',
    text: 'Every application from Saved to Offer, with timelines, notes, recruiter contacts and interview dates.',
    wide: true,
  },
  {
    icon: Bot,
    title: 'AI career assistant',
    text: 'Ask in plain English: “Find remote backend jobs” or “Prepare interview questions for this role.”',
  },
  {
    icon: BellRing,
    title: 'Alerts & automation',
    text: 'Daily matching jobs, closing-date warnings, follow-up and interview reminders — on your schedule.',
    wide: true,
  },
  {
    icon: ChartColumn,
    title: 'Search analytics',
    text: 'Response rates, interview conversion and in-demand skills — calculated from your real activity.',
    wide: true,
  },
];

function Features() {
  return (
    <section id="features" className="scroll-mt-20 py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <SectionHeading
          eyebrow="Features"
          title={
            <>
              Everything your job search needs,{' '}
              <span className="text-gradient">in one cockpit</span>
            </>
          }
          subtitle="Eight connected tools that take you from discovering a role to accepting the offer."
        />

        <div className="grid grid-flow-dense gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text, wide }, i) => (
            <Reveal
              key={title}
              from="scale"
              delay={(i % 4) * 100}
              className={wide ? 'sm:col-span-2' : ''}
            >
              <article className="glass group/card relative h-full overflow-hidden rounded-3xl p-6 transition duration-300 hover:-translate-y-1.5 hover:border-indigo-400/40 sm:p-7">
                <div className="absolute -top-28 -right-28 size-64 bg-[radial-gradient(closest-side,rgb(124_92_255/0.6),transparent)] opacity-0 transition duration-500 group-hover/card:opacity-30" />
                <div className="bg-brand mb-5 grid size-12 place-items-center rounded-2xl shadow-lg shadow-indigo-600/30 transition duration-500 group-hover/card:scale-110 group-hover/card:rotate-6">
                  <Icon size={22} className="text-white" />
                </div>
                <h3 className="mb-2 text-lg font-bold text-white">{title}</h3>
                <p className="text-sm leading-relaxed text-slate-400">{text}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   5. HOW IT WORKS — pinned scroll story on desktop, stacked on mobile
   ========================================================================== */
type Step = {
  nav: string;
  navIcon: LucideIcon;
  title: string;
  text: string;
  points: string[];
  toast: { icon: LucideIcon; tone: string; title: string; detail: string };
  Screen: () => ReactNode;
};

const STEPS: Step[] = [
  {
    nav: 'Profile',
    navIcon: UserRound,
    title: 'Build your profile',
    text: 'Upload your resume and set your roles, locations, salary and work-mode preferences.',
    points: [
      'PDF or DOCX, parsed in seconds',
      'Your original is never overwritten',
      'Roles, cities, salary and work mode',
    ],
    toast: {
      icon: Check,
      tone: 'bg-emerald-500/15 text-emerald-400',
      title: 'Resume parsed',
      detail: '12 skills found',
    },
    Screen: ProfileScreen,
  },
  {
    nav: 'Job feed',
    navIcon: Radar,
    title: 'Discover matched jobs',
    text: 'Get a ranked feed of fresh jobs from every source, each with a clear compatibility score.',
    points: [
      'LinkedIn, Naukri, Indeed and 10+ more',
      'De-duplicated and checked for freshness',
      'Every score explained',
    ],
    toast: {
      icon: Sparkles,
      tone: 'bg-violet-500/15 text-violet-300',
      title: 'New 92% match',
      detail: 'Frontend Engineer · Postman',
    },
    Screen: FeedScreen,
  },
  {
    nav: 'Emails',
    navIcon: Mail,
    title: 'Apply with confidence',
    text: 'Generate tailored emails and cover letters. Review, edit, approve — then send.',
    points: [
      'Formal or friendly tone',
      'You edit and approve every send',
      'Cover letters in one click',
    ],
    toast: {
      icon: Mail,
      tone: 'bg-sky-500/15 text-sky-300',
      title: 'Draft ready',
      detail: 'Waiting for your approval',
    },
    Screen: EmailScreen,
  },
  {
    nav: 'Applications',
    navIcon: SquareKanban,
    title: 'Track to the offer',
    text: "Follow every application, get reminders and see what's working in your analytics.",
    points: [
      'Saved → Applied → Interview → Offer',
      'Follow-up and interview reminders',
      "Analytics on what's working",
    ],
    toast: {
      icon: BellRing,
      tone: 'bg-amber-500/15 text-amber-300',
      title: 'Interview reminder',
      detail: 'CRED · Tomorrow, 11:00 AM',
    },
    Screen: TrackScreen,
  },
];

const LAST_STEP = STEPS.length - 1;
const PIN_QUERY = '(min-width: 1024px) and (min-height: 640px)'; // must match @custom-variant pin in index.css
const num = (i: number) => String(i + 1).padStart(2, '0');

// Staggered entrance for items inside a screen, replayed each time the screen becomes active
const rise =
  'translate-y-2 opacity-0 transition duration-500 group-data-active/screen:translate-y-0 group-data-active/screen:opacity-100';
const d = (ms: number) => ({ transitionDelay: `${ms}ms` });

function HowItWorks() {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const pinned = window.matchMedia(PIN_QUERY);
    let frame = 0;

    // Progress 0 → 1 across the pinned scroll distance; each step owns an equal slice
    const update = () => {
      frame = 0;
      if (!pinned.matches) return;
      const r = track.getBoundingClientRect();
      const p = Math.min(1, Math.max(0, -r.top / (r.height - window.innerHeight)));
      setActive(Math.min(LAST_STEP, Math.floor(p * STEPS.length)));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    // Listen to scroll only while the section is near the viewport
    let listening = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        schedule();
        if (entry.isIntersecting && !listening) {
          listening = true;
          window.addEventListener('scroll', schedule, { passive: true });
        } else if (!entry.isIntersecting && listening) {
          listening = false;
          window.removeEventListener('scroll', schedule);
        }
      },
      { rootMargin: '20% 0px' }
    );
    observer.observe(track);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
    };
  }, []);

  // Rail dots jump to the middle of that step's scroll slice
  const goTo = (i: number) => {
    const track = trackRef.current;
    if (!track) return;
    const r = track.getBoundingClientRect();
    const distance = r.height - window.innerHeight;
    window.scrollTo({ top: window.scrollY + r.top + distance * ((i + 0.5) / STEPS.length) });
  };

  const toast = STEPS[active].toast;
  const ToastIcon = toast.icon;

  return (
    <section id="how-it-works" className="surface-dark relative scroll-mt-0 bg-ink-950">
      {/* Desktop: pinned scroll story */}
      <div ref={trackRef} className="relative hidden h-[320vh] pin:block">
        <div className="sticky top-0 flex h-dvh flex-col justify-center overflow-hidden pt-8">
          <div className="bg-grid absolute inset-0 -z-10" />
          <div className="absolute top-1/2 right-0 -z-10 h-[36rem] w-[52rem] -translate-y-1/2 bg-[radial-gradient(closest-side,rgb(79_70_229/0.16),transparent)]" />

          <div className={container}>
            <div className="mb-10 text-center xl:mb-12">
              <p className="mb-3 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-widest text-indigo-300 uppercase">
                How it works
              </p>
              <h2 className="text-4xl font-bold tracking-tight text-white xl:text-5xl">
                From profile to offer in <span className="text-gradient">four steps</span>
              </h2>
            </div>

            <div className="grid grid-cols-[minmax(0,5fr)_minmax(0,7fr)] items-center gap-12 xl:gap-20">
              {/* Left: dot rail + step copy */}
              <div className="flex items-center gap-8">
                <nav aria-label="How it works steps" className="flex flex-col items-center gap-3">
                  {STEPS.map((s, i) => (
                    <button
                      key={s.title}
                      type="button"
                      onClick={() => goTo(i)}
                      aria-label={`Step ${i + 1}: ${s.title}`}
                      aria-current={i === active ? 'step' : undefined}
                      className="grid w-6 place-items-center py-1"
                    >
                      <span
                        className={`block w-1.5 rounded-full transition-all duration-500 ${
                          i === active
                            ? 'bg-brand h-9'
                            : i < active
                              ? 'h-1.5 bg-indigo-400/70'
                              : 'h-1.5 bg-white/20 hover:bg-white/40'
                        }`}
                      />
                    </button>
                  ))}
                </nav>

                <div className="grid flex-1">
                  {STEPS.map((s, i) => (
                    <div
                      key={s.title}
                      aria-hidden={i !== active}
                      className={`col-start-1 row-start-1 transition duration-500 ease-out ${
                        i === active
                          ? 'translate-y-0 opacity-100'
                          : i < active
                            ? 'pointer-events-none -translate-y-6 opacity-0'
                            : 'pointer-events-none translate-y-6 opacity-0'
                      }`}
                    >
                      <StepCopy step={s} index={i} />
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: product screen + floating notification */}
              <div className="relative">
                <div className="absolute -inset-8 -z-10 bg-[radial-gradient(closest-side,rgb(79_70_229/0.22),transparent)]" />
                <Frame active={active}>
                  {STEPS.map(({ title, Screen }, i) => (
                    <div
                      key={title}
                      data-active={i === active || undefined}
                      aria-hidden={i !== active}
                      className={`group/screen col-start-1 row-start-1 transition duration-500 ease-out ${
                        i === active
                          ? 'translate-y-0 scale-100 opacity-100'
                          : 'pointer-events-none translate-y-3 scale-[0.98] opacity-0'
                      }`}
                    >
                      <Screen />
                    </div>
                  ))}
                </Frame>

                <div
                  key={active}
                  className="animate-fade-up absolute -bottom-10 -left-8 z-10 flex items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 px-4 py-3 shadow-2xl shadow-indigo-950/30"
                >
                  <span className={`grid size-9 place-items-center rounded-xl ${toast.tone}`}>
                    <ToastIcon size={17} />
                  </span>
                  <span className="text-sm">
                    <span className="block font-semibold text-white">{toast.title}</span>
                    <span className="text-xs text-slate-400">{toast.detail}</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / tablet / short screens: stacked */}
      <div className="py-14 sm:py-20 lg:py-24 pin:hidden">
        <div className={container}>
          <SectionHeading
            eyebrow="How it works"
            title={
              <>
                From profile to offer in <span className="text-gradient">four steps</span>
              </>
            }
          />
          <div className="space-y-12 sm:space-y-20">
            {STEPS.map(({ title, Screen }, i) => (
              <div key={title} className="grid items-center gap-8 md:grid-cols-2 md:gap-10">
                <Reveal from="left">
                  <StepCopy step={STEPS[i]} index={i} />
                </Reveal>
                <Reveal from="right" delay={100}>
                  <Frame active={i}>
                    <div data-active className="group/screen col-start-1 row-start-1">
                      <Screen />
                    </div>
                  </Frame>
                </Reveal>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function StepCopy({ step, index }: { step: Step; index: number }) {
  return (
    <div>
      <p className="mb-5 flex items-center gap-3 text-sm text-slate-500">
        <span className="bg-brand grid size-9 place-items-center rounded-xl text-sm font-bold text-white shadow-lg shadow-indigo-600/30">
          {num(index)}
        </span>
        Step {index + 1} of {STEPS.length}
      </p>
      <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl xl:text-4xl">
        {step.title}
      </h3>
      <p className="mt-4 text-base leading-relaxed text-slate-400 xl:text-lg">{step.text}</p>
      <ul className="mt-6 space-y-2.5">
        {step.points.map((p) => (
          <li key={p} className="flex items-center gap-3 text-sm text-slate-300">
            <span className="grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Check size={12} strokeWidth={3} />
            </span>
            {p}
          </li>
        ))}
      </ul>
    </div>
  );
}

function Frame({ active, children }: { active: number; children: ReactNode }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/10 bg-ink-900 text-left shadow-2xl shadow-indigo-950/40">
      <div className="flex items-center gap-2 border-b border-white/10 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-rose-400/70" />
        <span className="size-2.5 rounded-full bg-amber-400/70" />
        <span className="size-2.5 rounded-full bg-emerald-400/70" />
        <span className="ml-3 truncate text-xs text-slate-500">
          Workspace / <span className="text-slate-300">{STEPS[active].nav}</span>
        </span>
        <span className="ml-auto hidden items-center gap-1.5 rounded-md bg-white/5 px-2.5 py-1 text-[11px] text-slate-500 sm:flex">
          <Search size={12} /> Search jobs, companies
        </span>
      </div>
      <div className="flex min-h-[340px] pin:h-[340px] pin:xl:h-[360px]">
        <aside className="hidden w-40 shrink-0 border-r border-white/10 p-3 sm:block">
          <p className="mb-2 px-2 text-[10px] font-semibold tracking-wider text-slate-500 uppercase">
            JobPilot
          </p>
          <ul className="space-y-1 text-xs">
            {STEPS.map(({ nav, navIcon: Icon }, i) => (
              <li
                key={nav}
                className={`relative flex items-center gap-2 rounded-lg px-2 py-1.5 transition-colors duration-500 ${
                  i === active ? 'bg-white/10 text-white' : 'text-slate-500'
                }`}
              >
                {i === active && (
                  <span className="bg-brand absolute top-1.5 bottom-1.5 left-0 w-0.5 rounded-full" />
                )}
                <Icon size={14} /> {nav}
              </li>
            ))}
          </ul>
        </aside>
        <div className="grid min-w-0 flex-1 p-4 sm:p-5">{children}</div>
      </div>
    </div>
  );
}

function ScreenHeader({ title, sub, badge }: { title: string; sub: string; badge?: ReactNode }) {
  return (
    <div className="mb-4 flex items-start justify-between gap-3">
      <div className="min-w-0">
        <p className="truncate text-sm font-bold text-white">{title}</p>
        <p className="truncate text-[11px] text-slate-400">{sub}</p>
      </div>
      {badge}
    </div>
  );
}

function ProfileScreen() {
  return (
    <div className="text-xs">
      <ScreenHeader
        title="Your profile"
        sub="Matches get sharper as you add detail"
        badge={
          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            82% complete
          </span>
        }
      />

      <div
        style={d(80)}
        className={`${rise} flex items-center gap-3 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-3`}
      >
        <span className="bg-brand grid size-9 shrink-0 place-items-center rounded-lg text-white">
          <FileText size={16} />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-white">Priya_Sharma_Resume.pdf</p>
          <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
            <div className="bg-brand h-full origin-left scale-x-0 rounded-full transition-transform delay-200 duration-1000 group-data-active/screen:scale-x-100" />
          </div>
        </div>
        <Check size={16} className="shrink-0 text-emerald-400" />
      </div>

      <p style={d(180)} className={`${rise} mt-4 mb-2 text-[11px] font-semibold text-slate-400`}>
        Skills found
      </p>
      <div className="flex flex-wrap gap-1.5">
        {['React', 'TypeScript', 'Node.js', 'REST APIs', 'Git', 'Tailwind', '+6'].map((s, i) => (
          <span
            key={s}
            style={d(220 + i * 50)}
            className={`${rise} rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[11px] text-slate-300`}
          >
            {s}
          </span>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        {[
          ['Target role', 'Frontend Engineer'],
          ['Location', 'Bengaluru · Remote'],
          ['Salary', '₹18–24 LPA'],
          ['Work mode', 'Hybrid'],
        ].map(([k, v], i) => (
          <div
            key={k}
            style={d(450 + i * 70)}
            className={`${rise} rounded-lg bg-white/[0.04] px-3 py-2`}
          >
            <p className="text-[10px] text-slate-500">{k}</p>
            <p className="truncate font-semibold text-white">{v}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

const JOBS = [
  { role: 'Frontend Engineer', company: 'Postman', meta: 'Remote', source: 'LinkedIn', score: 92 },
  {
    role: 'Full Stack Developer',
    company: 'CRED',
    meta: 'Bengaluru · Hybrid',
    source: 'Wellfound',
    score: 86,
  },
  { role: 'UI Engineer', company: 'Swiggy', meta: 'Remote', source: 'Indeed', score: 83 },
  {
    role: 'React Developer',
    company: 'Zoho',
    meta: 'Chennai · On-site',
    source: 'Naukri',
    score: 78,
  },
];
const scoreTone = (s: number) =>
  s >= 85
    ? 'bg-emerald-500/15 text-emerald-300'
    : s >= 80
      ? 'bg-indigo-500/20 text-indigo-200'
      : 'bg-amber-500/15 text-amber-300';

function FeedScreen() {
  return (
    <div className="text-xs">
      <ScreenHeader title="Matched jobs" sub="24 new today from 6 sources" />
      <div style={d(60)} className={`${rise} mb-3 flex gap-1.5`}>
        {['All 24', 'Remote 9', 'Hybrid 11'].map((f, i) => (
          <span
            key={f}
            className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
              i === 0
                ? 'border-indigo-400/50 bg-indigo-500/15 text-indigo-200'
                : 'border-white/10 text-slate-400'
            }`}
          >
            {f}
          </span>
        ))}
      </div>
      <ul className="divide-y divide-white/5 rounded-xl border border-white/10 bg-white/[0.02]">
        {JOBS.map((j, i) => (
          <li
            key={j.company}
            style={d(140 + i * 90)}
            className={`${rise} flex items-center gap-3 px-3 py-2.5`}
          >
            <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-ink-800 text-sm font-bold text-indigo-200">
              {j.company[0]}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-semibold text-white">{j.role}</p>
              <p className="truncate text-[11px] text-slate-400">
                {j.company} · {j.meta}
              </p>
            </div>
            <span className="hidden rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-slate-400 md:inline">
              {j.source}
            </span>
            <span className={`rounded-md px-2 py-1 text-[11px] font-bold ${scoreTone(j.score)}`}>
              {j.score}%
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function EmailScreen() {
  return (
    <div className="flex h-full flex-col text-xs">
      <ScreenHeader
        title="Application email"
        sub="Frontend Engineer · Postman"
        badge={
          <span className="flex shrink-0 rounded-lg border border-white/10 bg-white/5 p-0.5 text-[11px]">
            <span className="bg-brand rounded-md px-2 py-0.5 font-semibold text-white">Formal</span>
            <span className="px-2 py-0.5 text-slate-400">Friendly</span>
          </span>
        }
      />
      <div className="flex-1 overflow-hidden rounded-xl border border-white/10 bg-white/[0.02]">
        <p
          style={d(60)}
          className={`${rise} truncate border-b border-white/5 px-3 py-2 text-slate-400`}
        >
          <span className="text-slate-500">To:</span> Hiring team, Postman
        </p>
        <p
          style={d(120)}
          className={`${rise} truncate border-b border-white/5 px-3 py-2 text-slate-400`}
        >
          <span className="text-slate-500">Subject:</span>{' '}
          <span className="text-white">Application for Frontend Engineer</span>
        </p>
        <div className="space-y-2 px-3 py-3 leading-relaxed text-slate-300">
          <p style={d(200)} className={rise}>
            Hi Ananya,
          </p>
          <p style={d(280)} className={rise}>
            I&apos;m excited to apply for the Frontend Engineer role. Over the last 2 years
            I&apos;ve built{' '}
            <span className="rounded bg-emerald-500/10 px-1 text-emerald-300">React</span> and{' '}
            <span className="rounded bg-emerald-500/10 px-1 text-emerald-300">TypeScript</span> apps
            used by thousands of users…
          </p>
          <div style={d(360)} className={`${rise} space-y-1.5 pt-1`}>
            <span className="block h-1.5 w-11/12 rounded-full bg-white/10" />
            <span className="block h-1.5 w-3/4 rounded-full bg-white/10" />
          </div>
        </div>
      </div>
      <div style={d(440)} className={`${rise} mt-3 flex flex-wrap items-center gap-2`}>
        <span className="flex items-center gap-1 text-[11px] text-slate-500">
          <Sparkles size={12} className="text-violet-300" /> Drafted by AI · 2 credits
        </span>
        <span className="ml-auto rounded-lg border border-white/10 px-3 py-1.5 font-semibold text-slate-300">
          Edit
        </span>
        <span className="bg-brand flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold text-white">
          <Send size={12} /> Approve & send
        </span>
      </div>
    </div>
  );
}

const BOARD = [
  { stage: 'Saved', color: 'bg-slate-400', jobs: ['Swiggy', 'Zoho'] },
  { stage: 'Applied', color: 'bg-brand-blue', jobs: ['Razorpay', 'Groww'] },
  { stage: 'Interview', color: 'bg-brand-violet', jobs: ['CRED'] },
  { stage: 'Offer', color: 'bg-emerald-400', jobs: ['Meesho'] },
];

function TrackScreen() {
  return (
    <div className="flex h-full flex-col text-xs">
      <ScreenHeader
        title="Applications"
        sub="6 active · 1 offer"
        badge={
          <span className="shrink-0 rounded-full bg-emerald-500/10 px-2.5 py-1 text-[11px] font-semibold text-emerald-300">
            +18% replies
          </span>
        }
      />
      <div className="grid flex-1 grid-cols-4 gap-2">
        {BOARD.map((col, c) => (
          <div key={col.stage} className="min-w-0 rounded-xl bg-white/[0.03] p-2">
            <p className="mb-2 flex items-center gap-1.5 truncate text-[10px] font-semibold text-slate-400">
              <span className={`size-1.5 shrink-0 rounded-full ${col.color}`} /> {col.stage}
            </p>
            <div className="space-y-1.5">
              {col.jobs.map((j, k) => (
                <div
                  key={j}
                  style={d(100 + c * 120 + k * 60)}
                  className={`${rise} truncate rounded-lg border bg-ink-800 px-2 py-2 text-[11px] ${
                    c === 3
                      ? 'border-emerald-400/30 text-emerald-300'
                      : 'border-white/10 text-slate-300'
                  }`}
                >
                  {j}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div
        style={d(620)}
        className={`${rise} mt-3 flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-3 py-2.5`}
      >
        <CalendarClock size={16} className="shrink-0 text-violet-300" />
        <span className="min-w-0 flex-1 truncate">
          <span className="font-semibold text-white">Interview · CRED</span>
          <span className="text-slate-400"> · Tomorrow, 11:00 AM</span>
        </span>
        <span className="hidden rounded-md bg-white/5 px-2 py-0.5 text-[10px] text-slate-400 sm:inline">
          Reminder on
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   6. MATCH ENGINE — score breakdown
   ========================================================================== */
const BREAKDOWN = [
  { label: 'Skills compatibility', score: 82 },
  { label: 'Experience', score: 90 },
  { label: 'Designation', score: 95 },
  { label: 'Location & work mode', score: 100 },
  { label: 'Salary expectations', score: 70 },
];

const MATCH_POINTS = [
  {
    title: 'Rule-based scoring',
    text: 'Measurable criteria like experience and salary are scored deterministically, never guessed.',
  },
  {
    title: 'Semantic understanding',
    text: 'Embeddings compare the meaning of your resume with the job description, not just keywords.',
  },
  {
    title: 'Plain-language explanations',
    text: 'AI explains the score and tells you exactly what would improve it.',
  },
];

function MatchEngine() {
  return (
    <section className="overflow-x-clip py-14 sm:py-20 lg:py-24">
      <div className={`${container} grid items-center gap-12 lg:grid-cols-2 lg:gap-16`}>
        <Reveal from="left">
          <p className="mb-4 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-widest text-indigo-300 uppercase">
            Matching engine
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-5xl">
            Know your fit <span className="text-gradient">before you apply</span>
          </h2>
          <p className="mt-5 text-base leading-relaxed text-slate-400 sm:text-lg">
            Every job gets a transparent compatibility score, so you spend your energy on roles
            where you actually stand out.
          </p>

          <div className="mt-10 space-y-6">
            {MATCH_POINTS.map((p, i) => (
              <div
                key={p.title}
                style={{ transitionDelay: `${400 + i * 150}ms` }}
                className="flex translate-y-4 gap-4 opacity-0 transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100"
              >
                <span className="bg-brand grid size-8 shrink-0 place-items-center rounded-lg text-sm font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-semibold text-white">{p.title}</h3>
                  <p className="text-sm text-slate-400">{p.text}</p>
                </div>
              </div>
            ))}
          </div>
        </Reveal>

        <div className="parallax">
          <Reveal from="right" delay={150}>
            <div className="glass rounded-3xl p-5 sm:p-8">
              <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-400">Overall compatibility</p>
                  <CountUp to={86} suffix="%" className="text-5xl font-extrabold text-white" />
                </div>
                <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-sm font-semibold text-emerald-300">
                  Strong match
                </span>
              </div>

              <div className="space-y-5">
                {BREAKDOWN.map((b, i) => (
                  <div key={b.label}>
                    <div className="mb-2 flex justify-between gap-3 text-sm">
                      <span className="text-slate-300">{b.label}</span>
                      <span className="font-semibold text-white">{b.score}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-white/5">
                      <div
                        style={{ width: `${b.score}%`, transitionDelay: `${500 + i * 150}ms` }}
                        className="bg-brand h-full origin-left scale-x-0 rounded-full transition-transform duration-1000 ease-out group-data-visible:scale-x-100"
                      />
                    </div>
                  </div>
                ))}
              </div>

              <p className="mt-8 flex gap-2 rounded-xl bg-white/5 p-4 text-xs text-slate-400">
                <Info size={16} className="shrink-0 text-indigo-300" />
                The score is an explainable compatibility estimate — not a prediction of whether
                you&apos;ll be hired.
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   7. AUDIENCE — alternating rows
   ========================================================================== */
type Group = {
  icon: LucideIcon;
  eyebrow: string;
  title: string;
  text: string;
  points: string[];
  roles: string[];
  image: string;
  alt: string;
  badge: { value: string; title: string; detail: string };
};

const GROUPS: Group[] = [
  {
    icon: Code,
    eyebrow: 'For developers & engineers',
    title: 'Software & IT',
    text: 'Get matched on your actual tech stack, not just keywords. See which skills a role needs and which ones you already have.',
    points: [
      'Matched on your stack and experience',
      'Missing skills shown for every role',
      'Remote, hybrid and on-site roles',
    ],
    roles: [
      'Frontend',
      'Backend',
      'Full Stack',
      'MERN',
      'Python',
      'Java',
      'DevOps',
      'AI Engineer',
      'Data Analyst',
    ],
    image: ASSETS.audience.software,
    alt: 'Software developer writing code across multiple monitors',
    badge: { value: '92%', title: 'Frontend Engineer', detail: 'React · TypeScript · Node.js' },
  },
  {
    icon: Palette,
    eyebrow: 'For designers & creators',
    title: 'Design & Creative',
    text: 'Find product teams, studios and agencies that value your craft, and send applications that feel personal.',
    points: [
      'Matched on your tools and design experience',
      'Cover letters tailored to each team',
      'Every portfolio review tracked',
    ],
    roles: [
      'UI/UX Designer',
      'Product Designer',
      'Graphic Designer',
      'Video Editor',
      'Motion Designer',
    ],
    image: ASSETS.audience.design,
    alt: 'Designer sketching app wireframes next to a laptop',
    badge: { value: '89%', title: 'Product Designer', detail: 'Figma · Prototyping · UX' },
  },
  {
    icon: Briefcase,
    eyebrow: 'For business professionals',
    title: 'Business & Management',
    text: 'From analytics to sales, JobPilot surfaces roles that fit your domain, designation and salary goals.',
    points: [
      'Matched on domain, designation and salary',
      'Professional emails drafted in seconds',
      'AI interview preparation',
    ],
    roles: ['Business Analyst', 'Digital Marketer', 'Sales', 'HR', 'Project Manager', 'Operations'],
    image: ASSETS.audience.business,
    alt: 'Business team in a meeting around a conference table',
    badge: { value: '88%', title: 'Business Analyst', detail: 'Strategy · Analytics · Bengaluru' },
  },
];

function Audience() {
  return (
    <section className="overflow-x-clip py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <SectionHeading
          eyebrow="Built for you"
          title={
            <>
              Whatever you do, <span className="text-gradient">we&apos;ve got your back</span>
            </>
          }
          subtitle="From freshers landing their first role to professionals making their next move."
        />

        <div className="space-y-16 sm:space-y-20 lg:space-y-28">
          {GROUPS.map(
            ({ icon: Icon, eyebrow, title, text, points, roles, image, alt, badge }, i) => {
              const flip = i % 2 === 1; // odd rows: photo on the left
              return (
                <div
                  key={title}
                  className="grid items-center gap-10 lg:grid-cols-2 lg:gap-16 xl:gap-24"
                >
                  {/* Content */}
                  <Reveal from={flip ? 'right' : 'left'} className={flip ? 'lg:order-2' : ''}>
                    <div className="mx-auto max-w-xl lg:mx-0">
                      <div className="mb-5 flex items-center gap-3">
                        <span className="bg-brand grid size-11 shrink-0 place-items-center rounded-xl text-white shadow-lg shadow-indigo-600/30">
                          <Icon size={20} />
                        </span>
                        <span className="text-xs font-semibold tracking-widest text-indigo-300 uppercase">
                          {eyebrow}
                        </span>
                      </div>

                      <h3 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                        {title}
                      </h3>
                      <p className="mt-3 text-base leading-relaxed text-slate-400">{text}</p>

                      <ul className="mt-6 space-y-3">
                        {points.map((p, j) => (
                          <li
                            key={p}
                            style={{ transitionDelay: `${300 + j * 100}ms` }}
                            className="flex translate-y-2 items-center gap-3 text-sm text-slate-300 opacity-0 transition duration-500 group-data-visible:translate-y-0 group-data-visible:opacity-100 sm:text-base"
                          >
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                              <Check size={14} strokeWidth={3} />
                            </span>
                            {p}
                          </li>
                        ))}
                      </ul>

                      <div className="mt-7 flex flex-wrap gap-2">
                        {roles.map((r, j) => (
                          <span
                            key={r}
                            style={{ transitionDelay: `${600 + j * 50}ms` }}
                            className="scale-75 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-300 opacity-0 transition duration-500 group-data-visible:scale-100 group-data-visible:opacity-100 sm:text-sm"
                          >
                            {r}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Reveal>

                  {/* Photo */}
                  <Reveal
                    from={flip ? 'left' : 'right'}
                    delay={150}
                    className={flip ? 'lg:order-1' : ''}
                  >
                    <div
                      className={`relative mx-auto max-w-xl pb-8 sm:pb-10 ${flip ? 'sm:pl-10' : 'sm:pr-10'}`}
                    >
                      <div className="absolute -inset-4 -z-10 bg-[radial-gradient(closest-side,rgb(79_70_229/0.3),transparent)]" />

                      <div className="relative aspect-[3/2] overflow-hidden rounded-3xl border border-white/10 bg-ink-800 shadow-2xl shadow-indigo-950/25">
                        <img
                          src={image}
                          alt={alt}
                          loading="lazy"
                          decoding="async"
                          className="absolute inset-0 size-full scale-110 object-cover transition-transform duration-[1600ms] ease-out group-data-visible:scale-100"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/25 via-transparent to-transparent" />
                      </div>

                      <div
                        style={{ transitionDelay: '800ms' }}
                        className={`absolute bottom-0 flex scale-90 items-center gap-3 rounded-2xl border border-white/10 bg-ink-900 px-4 py-3 opacity-0 shadow-xl transition duration-700 group-data-visible:scale-100 group-data-visible:opacity-100 ${
                          flip
                            ? 'right-4 sm:right-auto sm:left-0'
                            : 'left-4 sm:right-0 sm:left-auto'
                        }`}
                      >
                        <span className="animate-float flex items-center gap-3">
                          <span className="grid size-10 place-items-center rounded-xl bg-emerald-500/15 text-sm font-bold text-emerald-400">
                            {badge.value}
                          </span>
                          <span>
                            <span className="block text-sm font-semibold text-white">
                              {badge.title}
                            </span>
                            <span className="block text-xs text-slate-400">{badge.detail}</span>
                          </span>
                        </span>
                      </div>
                    </div>
                  </Reveal>
                </div>
              );
            }
          )}
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   8. SHOWCASE — AI assistant chat + application tracker
   ========================================================================== */
const SHOWCASE_PIPELINE = [
  { stage: 'Saved', color: 'bg-slate-400', jobs: ['Frontend Dev · Swiggy', 'React Dev · Zoho'] },
  { stage: 'Applied', color: 'bg-brand-blue', jobs: ['SDE I · Razorpay', 'MERN Dev · Groww'] },
  { stage: 'Interview', color: 'bg-brand-violet', jobs: ['Full Stack · CRED'] },
  { stage: 'Offer', color: 'bg-emerald-400', jobs: ['Frontend · Meesho'] },
];

const PROMPTS = [
  'Find remote backend jobs',
  'Compare my resume with this job',
  'Prepare interview questions',
];

const appear =
  'translate-y-4 opacity-0 transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100';

function Showcase() {
  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <SectionHeading
          eyebrow="Inside JobPilot"
          title={
            <>
              Your copilot for <span className="text-gradient">every step</span>
            </>
          }
          subtitle="Chat with an assistant that can search, match and draft for you — and watch every application move forward."
        />

        <div className="grid gap-6 lg:grid-cols-5">
          {/* AI assistant chat */}
          <Reveal from="left" className="lg:col-span-2">
            <div className="glass flex h-full flex-col rounded-3xl p-5 sm:p-6">
              <div className="mb-6 flex items-center gap-3">
                <div className="bg-brand grid size-10 place-items-center rounded-xl text-white">
                  <Bot size={20} />
                </div>
                <div>
                  <p className="font-semibold text-white">Career Assistant</p>
                  <p className="flex items-center gap-1.5 text-xs text-emerald-400">
                    <span className="size-1.5 animate-pulse rounded-full bg-emerald-400" /> Online
                  </p>
                </div>
              </div>

              <div className="flex-1 space-y-4 text-sm">
                <p
                  style={{ transitionDelay: '400ms' }}
                  className={`${appear} bg-brand ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-sm px-4 py-3 text-white`}
                >
                  Find 10 remote React jobs that match my profile
                </p>
                <p
                  style={{ transitionDelay: '1300ms' }}
                  className={`${appear} w-fit max-w-[90%] rounded-2xl rounded-bl-sm bg-white/5 px-4 py-3 text-slate-300`}
                >
                  Found 12 remote React roles. Your top match is{' '}
                  <b className="text-white">Frontend Engineer at Postman</b> (92%). You&apos;re
                  missing <b className="text-white">GraphQL</b> for 3 of them — want me to draft an
                  application email for the top one?
                </p>
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {PROMPTS.map((p, i) => (
                  <span
                    key={p}
                    style={{ transitionDelay: `${1900 + i * 120}ms` }}
                    className={`${appear} flex items-center gap-1 rounded-full border border-white/10 px-3 py-1.5 text-xs text-slate-300`}
                  >
                    <Sparkles size={12} className="text-violet-300" /> {p}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Application tracker */}
          <Reveal from="right" delay={150} className="lg:col-span-3">
            <div className="glass h-full rounded-3xl p-5 sm:p-6">
              <div className="mb-6 flex items-center justify-between gap-3">
                <p className="font-semibold text-white">Application tracker</p>
                <p className="text-xs text-slate-400">6 active · 1 offer</p>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                {SHOWCASE_PIPELINE.map((col, c) => (
                  <div key={col.stage} className="min-w-0">
                    <p className="mb-3 flex items-center gap-2 text-xs font-semibold text-slate-400">
                      <span className={`size-2 rounded-full ${col.color}`} /> {col.stage}
                    </p>
                    <div className="space-y-3">
                      {col.jobs.map((job, j) => (
                        <div
                          key={job}
                          style={{ transitionDelay: `${500 + c * 200 + j * 100}ms` }}
                          className={`${appear} rounded-xl border border-white/10 bg-ink-800 p-3 text-xs text-slate-300`}
                        >
                          {job}
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

/* ==========================================================================
   9. TESTIMONIALS — two opposite-direction marquees
   ========================================================================== */
// PLACEHOLDER content — replace with real user testimonials before launch
const TESTIMONIALS = [
  {
    name: 'Priya Sharma',
    role: 'Frontend Developer',
    quote:
      'I stopped juggling five job sites. The missing-skills view told me to learn Redis — two weeks later I cleared the interview that asked for it.',
  },
  {
    name: 'Rahul Verma',
    role: 'Full Stack Developer',
    quote:
      'The email drafts sound like me, not a robot. I review, tweak a line and send. Applying went from an hour to ten minutes.',
  },
  {
    name: 'Ananya Iyer',
    role: 'Product Designer',
    quote:
      "Finally a tracker that isn't a spreadsheet. Follow-up reminders alone got me two callbacks I would have missed.",
  },
  {
    name: 'Karan Mehta',
    role: 'Data Analyst · Fresher',
    quote:
      'As a fresher I had no idea which jobs I actually qualified for. The match score gave me clarity and confidence.',
  },
  {
    name: 'Sneha Reddy',
    role: 'Digital Marketer',
    quote:
      'The career assistant prepared interview questions tailored to the company. It felt like having a mentor on call.',
  },
  {
    name: 'Arjun Nair',
    role: 'DevOps Engineer',
    quote:
      'Every job shows where it came from and when it was last verified. No more applying to listings that closed months ago.',
  },
];

const TESTIMONIAL_ROWS = [
  { items: TESTIMONIALS.slice(0, 3), animation: 'animate-marquee' },
  { items: TESTIMONIALS.slice(3), animation: 'animate-marquee-reverse' },
];

function Testimonials() {
  return (
    <section id="testimonials" className="scroll-mt-20 py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <SectionHeading
          eyebrow="Testimonials"
          title={
            <>
              Loved by job seekers <span className="text-gradient">across India</span>
            </>
          }
        />
      </div>

      <Reveal delay={150}>
        <div className="space-y-6 [mask-image:linear-gradient(90deg,transparent,black_10%,black_90%,transparent)]">
          {TESTIMONIAL_ROWS.map((row) => (
            <div key={row.animation} className="overflow-hidden">
              <div className={`${row.animation} flex w-max`}>
                {[...row.items, ...row.items, ...row.items, ...row.items].map((t, i) => (
                  <figure
                    key={i}
                    aria-hidden={i >= row.items.length}
                    className="glass mr-6 w-[80vw] max-w-sm shrink-0 rounded-3xl p-6 transition hover:border-indigo-400/40 sm:p-7"
                  >
                    <div className="mb-4 flex gap-1 text-amber-400">
                      {Array.from({ length: 5 }).map((_, s) => (
                        <Star key={s} size={16} fill="currentColor" />
                      ))}
                    </div>
                    <blockquote className="text-sm leading-relaxed text-slate-300 sm:text-base">
                      “{t.quote}”
                    </blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <span className="bg-brand grid size-10 place-items-center rounded-full text-sm font-bold text-white">
                        {t.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')}
                      </span>
                      <span>
                        <span className="block font-semibold text-white">{t.name}</span>
                        <span className="text-sm text-slate-400">{t.role}</span>
                      </span>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Reveal>
    </section>
  );
}

/* ==========================================================================
   10. TRUST — product principles
   ========================================================================== */
const PRINCIPLES = [
  {
    icon: ShieldCheck,
    title: 'You approve every send',
    text: 'No email ever leaves your account without your explicit review and approval. No bulk spam.',
  },
  {
    icon: FileText,
    title: 'Your resume stays yours',
    text: 'AI suggestions are saved as new versions. Your original document is never silently overwritten.',
  },
  {
    icon: Lock,
    title: 'Private & secure',
    text: 'Encrypted data, private file storage, and full control to export or delete your data anytime.',
  },
];

function Trust() {
  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <Reveal from="scale" className="glass relative overflow-hidden rounded-[2rem] p-6 sm:p-12">
          <div className="absolute -bottom-32 -left-32 size-[28rem] bg-[radial-gradient(closest-side,rgb(30_123_255/0.2),transparent)]" />
          <h2 className="relative mb-10 max-w-xl text-3xl font-bold tracking-tight text-white sm:text-4xl">
            AI that works for you — <span className="text-gradient">with you in control</span>
          </h2>
          <div className="relative grid gap-8 md:grid-cols-3">
            {PRINCIPLES.map(({ icon: Icon, title, text }, i) => (
              <div
                key={title}
                style={{ transitionDelay: `${300 + i * 150}ms` }}
                className="translate-y-6 opacity-0 transition duration-700 group-data-visible:translate-y-0 group-data-visible:opacity-100"
              >
                <Icon className="mb-4 text-violet-300" />
                <h3 className="mb-2 font-bold text-white">{title}</h3>
                <p className="text-sm text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   11. PRICING — monthly/yearly toggle + plan cards
   ========================================================================== */
// SAMPLE plans — replace names, prices and limits with your real pricing
type Billing = 'monthly' | 'yearly';
const YEARLY_DISCOUNT = 0.2;

const PLANS = [
  {
    name: 'Free',
    tagline: 'Start your search, no strings attached.',
    monthly: 0,
    features: [
      'Job feed from 10+ platforms',
      'Match scores with explanations',
      'Track up to 25 applications',
      '50 AI credits / month',
    ],
    cta: 'Start for free',
    popular: false,
  },
  {
    name: 'Pro',
    tagline: 'For active job seekers applying every week.',
    monthly: 299,
    features: [
      'Everything in Free',
      'Unlimited application tracking',
      '500 AI credits / month',
      'AI emails & cover letters',
      'Daily job alerts & reminders',
    ],
    cta: 'Go Pro',
    popular: true,
  },
  {
    name: 'Premium',
    tagline: 'For a full-speed, high-stakes search.',
    monthly: 599,
    features: [
      'Everything in Pro',
      '1,500 AI credits / month',
      'AI interview preparation',
      'Advanced search analytics',
      'Priority support',
    ],
    cta: 'Get Premium',
    popular: false,
  },
];

const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

function PricingPlans() {
  const [billing, setBilling] = useState<Billing>('monthly');

  return (
    <>
      {/* Billing toggle */}
      <Reveal className="mb-10 flex justify-center">
        <div
          role="group"
          aria-label="Billing period"
          className="flex rounded-xl border border-white/10 bg-white/5 p-1 text-sm"
        >
          {(['monthly', 'yearly'] as Billing[]).map((b) => (
            <button
              key={b}
              type="button"
              aria-pressed={billing === b}
              onClick={() => setBilling(b)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2 font-semibold capitalize transition-colors ${
                billing === b
                  ? 'bg-brand text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {b}
              {b === 'yearly' && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                    billing === b ? 'bg-white/20 text-white' : 'bg-emerald-500/15 text-emerald-300'
                  }`}
                >
                  Save 20%
                </span>
              )}
            </button>
          ))}
        </div>
      </Reveal>

      {/* Plan cards */}
      <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-3 md:items-stretch">
        {PLANS.map((plan, i) => {
          const perMonth =
            billing === 'yearly' ? Math.round(plan.monthly * (1 - YEARLY_DISCOUNT)) : plan.monthly;
          return (
            <Reveal key={plan.name} from="scale" delay={i * 120} className="h-full">
              <article
                className={`relative flex h-full flex-col rounded-3xl p-6 transition duration-300 hover:-translate-y-1 sm:p-8 ${
                  plan.popular
                    ? 'border border-indigo-400/50 bg-indigo-500/[0.08] shadow-2xl shadow-indigo-950/40'
                    : 'glass hover:border-indigo-400/30'
                }`}
              >
                {plan.popular && (
                  <span className="bg-brand absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap text-white shadow-lg shadow-indigo-600/30">
                    Most popular
                  </span>
                )}

                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="mt-1 text-sm text-slate-400">{plan.tagline}</p>

                <p className="mt-6 flex items-end gap-1">
                  <span className="text-4xl font-extrabold tracking-tight text-white">
                    {inr(perMonth)}
                  </span>
                  <span className="mb-1 text-sm text-slate-400">/month</span>
                </p>
                <p className="mt-1 h-5 text-xs text-slate-500">
                  {plan.monthly === 0
                    ? 'Free forever'
                    : billing === 'yearly'
                      ? `Billed yearly · ${inr(perMonth * 12)}`
                      : 'Billed monthly'}
                </p>

                <ul className="mt-6 flex-1 space-y-3">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-3 text-sm text-slate-300">
                      <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                        <Check size={12} strokeWidth={3} />
                      </span>
                      {f}
                    </li>
                  ))}
                </ul>

                <a
                  href="/signup"
                  className={
                    plan.popular
                      ? `${btnPrimary} mt-8 w-full`
                      : 'mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-6 py-3 font-semibold text-white transition hover:border-white/30 hover:bg-white/10'
                  }
                >
                  {plan.cta}
                </a>
              </article>
            </Reveal>
          );
        })}
      </div>
    </>
  );
}

function PricingTeaser() {
  return (
    <section id="pricing" className="scroll-mt-20 py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <SectionHeading
          eyebrow="Pricing"
          title={
            <>
              Start free. <span className="text-gradient">Upgrade when you&apos;re ready.</span>
            </>
          }
          subtitle="Simple plans in rupees. No hidden fees, cancel anytime."
        />

        <PricingPlans />

        <Reveal className="mt-12 text-center">
          <a
            href="/pricing"
            className="group/link inline-flex items-center gap-2 font-semibold text-indigo-300 hover:text-white"
          >
            Compare all features{' '}
            <ArrowRight size={18} className="transition group-hover/link:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   12. CTA
   ========================================================================== */
function Cta({
  title = 'Ready to take control of your job search?',
  subtitle = 'Join JobPilot for free and let your copilot do the busywork.',
}: {
  title?: string;
  subtitle?: string;
}) {
  return (
    <section className="py-14 sm:py-20 lg:py-24">
      <div className={container}>
        <Reveal
          from="scale"
          className="surface-dark stay-dark relative isolate overflow-hidden rounded-[2rem] border border-white/10 px-5 py-14 text-center sm:px-16 sm:py-16"
        >
          <div className="bg-brand absolute inset-0 -z-10 opacity-90" />
          <div className="bg-grid absolute inset-0 -z-10" />
          <div className="animate-glow absolute -top-32 -left-32 -z-10 size-96 bg-[radial-gradient(closest-side,rgb(56_189_248/0.4),transparent)]" />
          <div
            style={{ animationDelay: '4s' }}
            className="animate-glow absolute -right-32 -bottom-32 -z-10 size-96 bg-[radial-gradient(closest-side,rgb(217_70_239/0.4),transparent)]"
          />

          <h2 className="mx-auto max-w-2xl text-3xl font-extrabold tracking-tight text-balance text-white sm:text-5xl">
            {title}
          </h2>
          <p className="mx-auto mt-5 max-w-xl text-base text-indigo-100 sm:text-lg">{subtitle}</p>
          <a
            href="/signup"
            className="group/cta mt-10 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-indigo-700 shadow-lg transition hover:-translate-y-0.5 hover:shadow-2xl"
          >
            Create your free account{' '}
            <ArrowRight size={18} className="transition group-hover/cta:translate-x-1" />
          </a>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   13. CONTACT — validated form
   ========================================================================== */
type ContactInput = { name: string; email: string; phone: string; message: string };
type ContactErrors = Partial<Record<keyof ContactInput, string>>;

const MESSAGE_MAX = 500;
const EMPTY_CONTACT: ContactInput = { name: '', email: '', phone: '', message: '' };

function validateContact({ name, email, phone, message }: ContactInput): ContactErrors {
  const errors: ContactErrors = {};
  const digits = phone.replace(/[\s\-()+]/g, '');

  if (name.trim().length < 2) errors.name = 'Please enter your name.';
  else if (name.trim().length > 80) errors.name = 'Name is too long.';

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim()))
    errors.email = 'Please enter a valid email address.';

  // Optional, but must look like a phone number when given (10–13 digits)
  if (phone.trim() && !/^\d{10,13}$/.test(digits))
    errors.phone = 'Please enter a valid phone number.';

  if (message.trim().length < 10)
    errors.message = 'Tell us a little more (at least 10 characters).';
  else if (message.length > MESSAGE_MAX)
    errors.message = `Please keep it under ${MESSAGE_MAX} characters.`;

  return errors;
}

const CONTACT_PROMISES = [
  { icon: Clock, text: 'We reply within 24 hours' },
  { icon: ShieldCheck, text: 'Your details stay private' },
];

function Contact() {
  const [values, setValues] = useState<ContactInput>(EMPTY_CONTACT);
  const [errors, setErrors] = useState<ContactErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof ContactInput, boolean>>>({});
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'failed'>('idle');

  // Update a field; re-check it live once the user has already left it
  const update = (key: keyof ContactInput, value: string) => {
    const next = { ...values, [key]: value };
    setValues(next);
    if (touched[key]) setErrors((e) => ({ ...e, [key]: validateContact(next)[key] }));
  };

  const blur = (key: keyof ContactInput) => {
    setTouched((t) => ({ ...t, [key]: true }));
    setErrors((e) => ({ ...e, [key]: validateContact(values)[key] }));
  };

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const found = validateContact(values);
    setErrors(found);
    setTouched({ name: true, email: true, phone: true, message: true });
    if (Object.keys(found).length > 0) return;

    setStatus('sending');

    // No endpoint configured yet: simulate a successful send
    if (!CONTACT_ENDPOINT) {
      await new Promise((r) => setTimeout(r, 900));
      setStatus('sent');
      return;
    }

    try {
      const res = await fetch(CONTACT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(values),
      });
      const data: { errors?: ContactErrors } = await res.json().catch(() => ({}));
      if (res.ok) {
        setStatus('sent');
      } else {
        if (data.errors) setErrors(data.errors);
        setStatus(data.errors ? 'idle' : 'failed');
      }
    } catch {
      setStatus('failed');
    }
  };

  const reset = () => {
    setValues(EMPTY_CONTACT);
    setErrors({});
    setTouched({});
    setStatus('idle');
  };

  return (
    <section id="contact" className="scroll-mt-16 py-12 sm:py-20">
      <div className={container}>
        <Reveal from="scale">
          <div className="glass relative isolate mx-auto grid max-w-5xl overflow-hidden rounded-[2rem] lg:grid-cols-5">
            <div className="absolute -top-32 -left-32 -z-10 size-80 bg-[radial-gradient(closest-side,rgb(79_70_229/0.25),transparent)]" />

            {/* Left: short pitch */}
            <div className="border-b border-white/10 p-6 sm:p-8 lg:col-span-2 lg:border-r lg:border-b-0 lg:p-10">
              <p className="mb-3 inline-block rounded-full border border-white/10 bg-white/5 px-4 py-1 text-xs font-semibold tracking-widest text-indigo-300 uppercase">
                Contact us
              </p>
              <h2 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
                Have a question? <span className="text-gradient">Let&apos;s talk.</span>
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-slate-400 sm:text-base">
                Questions about JobPilot, plans or your account? Send us a message and we&apos;ll
                get back to you.
              </p>

              <ul className="mt-6 space-y-3">
                {CONTACT_PROMISES.map(({ icon: Icon, text }, i) => (
                  <li
                    key={text}
                    style={{ transitionDelay: `${300 + i * 120}ms` }}
                    className="flex translate-y-2 items-center gap-3 text-sm text-slate-300 opacity-0 transition duration-500 group-data-visible:translate-y-0 group-data-visible:opacity-100"
                  >
                    <span className="grid size-8 place-items-center rounded-lg bg-indigo-500/15 text-indigo-300">
                      <Icon size={16} />
                    </span>
                    {text}
                  </li>
                ))}
              </ul>
            </div>

            {/* Right: form / thank-you */}
            <div className="p-6 sm:p-8 lg:col-span-3 lg:p-10">
              {status === 'sent' ? (
                <div
                  className="animate-fade-up flex h-full min-h-72 flex-col items-center justify-center text-center"
                  role="status"
                >
                  <span className="mb-4 grid size-16 place-items-center rounded-full bg-emerald-500/15 text-emerald-400">
                    <CircleCheck size={32} />
                  </span>
                  <p className="text-xl font-bold text-white">
                    Thanks, {values.name.trim().split(' ')[0]}!
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-slate-400">
                    Your message is on its way. We&apos;ll reply to{' '}
                    <span className="text-slate-200">{values.email}</span> soon.
                  </p>
                  <button
                    type="button"
                    onClick={reset}
                    className="mt-6 text-sm font-semibold text-indigo-300 hover:text-white"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={submit} noValidate className="space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field
                      id="contact-name"
                      label="Name"
                      icon={User}
                      autoComplete="name"
                      placeholder="Your name"
                      value={values.name}
                      onChange={(e) => update('name', e.target.value)}
                      onBlur={() => blur('name')}
                      error={errors.name}
                    />
                    <Field
                      id="contact-email"
                      label="Email"
                      icon={Mail}
                      type="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      value={values.email}
                      onChange={(e) => update('email', e.target.value)}
                      onBlur={() => blur('email')}
                      error={errors.email}
                    />
                  </div>

                  <Field
                    id="contact-phone"
                    label="Phone (optional)"
                    icon={Phone}
                    type="tel"
                    autoComplete="tel"
                    placeholder="+91 98765 43210"
                    value={values.phone}
                    onChange={(e) => update('phone', e.target.value)}
                    onBlur={() => blur('phone')}
                    error={errors.phone}
                  />

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="mb-2 flex items-center justify-between text-sm font-medium text-slate-300"
                    >
                      Message
                      <span
                        className={`text-xs ${values.message.length > MESSAGE_MAX ? 'text-rose-400' : 'text-slate-500'}`}
                      >
                        {values.message.length}/{MESSAGE_MAX}
                      </span>
                    </label>
                    <div className="relative">
                      <MessageSquare
                        size={18}
                        className="pointer-events-none absolute top-3.5 left-4 text-slate-500"
                      />
                      <textarea
                        id="contact-message"
                        rows={4}
                        placeholder="How can we help?"
                        value={values.message}
                        onChange={(e) => update('message', e.target.value)}
                        onBlur={() => blur('message')}
                        aria-invalid={!!errors.message}
                        aria-describedby={errors.message ? 'contact-message-error' : undefined}
                        className={`w-full resize-none rounded-xl border bg-ink-800 py-3 pr-4 pl-11 text-white outline-none transition placeholder:text-slate-500 focus:ring-4 ${
                          errors.message
                            ? 'border-rose-400/60 focus:border-rose-400 focus:ring-rose-500/20'
                            : 'border-white/10 focus:border-indigo-400 focus:ring-indigo-500/20'
                        }`}
                      />
                    </div>
                    {errors.message && (
                      <p id="contact-message-error" className="mt-2 text-sm text-rose-400">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  {status === 'failed' && (
                    <p
                      role="alert"
                      className="rounded-xl bg-rose-500/10 px-4 py-3 text-sm text-rose-300"
                    >
                      Something went wrong. Please try again in a moment.
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === 'sending'}
                    className={`${btnPrimary} group/send w-full disabled:cursor-wait disabled:opacity-70 sm:w-auto`}
                  >
                    {status === 'sending' ? (
                      <>
                        <LoaderCircle size={18} className="animate-spin" /> Sending…
                      </>
                    ) : (
                      <>
                        Send message{' '}
                        <ArrowRight
                          size={18}
                          className="transition group-hover/send:translate-x-1"
                        />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ==========================================================================
   PAGE
   ========================================================================== */
export default function Home() {
  return (
    <div className="min-h-screen overflow-x-clip bg-ink-950 text-slate-300 antialiased selection:bg-indigo-500/40 selection:text-white">
      <style>{GLOBAL_CSS}</style>
      <CustomCursor />
      <main>
        <Hero />
        <Sources />
        <About />
        <Features />
        <HowItWorks />
        <MatchEngine />
        <Audience />
        <Showcase />
        <Testimonials />
        <Trust />
        <PricingTeaser />
        <Cta />
        <Contact />
      </main>
    </div>
  );
}

/*
  Shared Tailwind class names for the dashboard.
  Use these instead of copying long class strings, so every page looks the same.
*/

// A box with a soft border (used for most sections)
// (light theme: plain white card with a soft shadow)
export const card = 'rounded-2xl border border-white/10 bg-white/[0.03] light:bg-ink-900 light:shadow-sm';

// Main gradient button
export const btnPrimary =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-linear-to-r from-indigo-600 via-violet-600 to-fuchsia-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-violet-600/20 transition hover:brightness-110 active:scale-[0.98]';

// Outline button
export const btnSecondary =
  'inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08]';

// Text input / select
export const input =
  'w-full rounded-lg border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-500/15';

// Small rounded label, e.g. "Remote"
export const tag = 'rounded-md bg-white/[0.06] px-2 py-0.5 text-xs text-slate-300';

// Filter chip: pass `true` when it is selected
export const chip = (selected: boolean) =>
  `rounded-full border px-3.5 py-1.5 text-sm transition ${
    selected
      ? 'border-violet-500 bg-violet-500/15 text-white'
      : 'border-white/10 text-slate-400 hover:border-white/20 hover:text-white'
  }`;

// Label above an input
export const label = 'mb-1.5 block text-sm font-medium text-slate-300';

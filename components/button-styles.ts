// Общие классы кнопок, чтобы все кнопки выглядели и фокусировались одинаково.
const base =
  "inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2 " +
  "focus-visible:ring-offset-paper disabled:cursor-not-allowed";

export const primaryButton = `${base} bg-teal-700 text-white shadow-sm hover:bg-teal-800 disabled:bg-teal-700/60`;

export const secondaryButton = `${base} bg-white text-stone-700 ring-1 ring-stone-300 hover:bg-stone-50 hover:text-stone-900 disabled:opacity-60`;

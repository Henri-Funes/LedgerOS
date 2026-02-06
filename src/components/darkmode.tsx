'use client';

import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark' | 'gray';

function SunIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <circle cx="12" cy="12" r="4" strokeWidth="1.7" />
      <path d="M12 2v2m0 16v2M22 12h-2M4 12H2m15.5-7.5L17 6M7 18l-1.5 1.5M19 19l-1.5-1.5M7 6 5.5 4.5" strokeWidth="1.7" />
    </svg>
  );
}
function MoonIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z" strokeWidth="1.7" />
    </svg>
  );
}
function CloudIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" {...props}>
      <path d="M17.5 19a4.5 4.5 0 0 0 .5-9 6 6 0 0 0-11.6 1.5A4 4 0 0 0 6 19Z" strokeWidth="1.7" />
    </svg>
  );
}

function cx(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(' ');
}

export default function DarkMode() {
  // null = aún no montado -> no renderizar para evitar hydration mismatch
  const [theme, setTheme] = useState<Theme | null>(null);

  // Lee el tema inicial del DOM después de montar
  useEffect(() => {
    const root = document.documentElement;
    const initial = (root.dataset.theme as Theme) || 'light';
    setTheme(initial);
  }, []);

  // Aplica y persiste cuando cambie (ignora si aún es null)
  useEffect(() => {
    if (!theme) return;
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.dataset.theme = theme;
    try { localStorage.setItem('theme', theme); } catch { /* ignore */ }
  }, [theme]);

  // SSR y primer render del cliente: no pintar nada (evita mismatch)
  if (theme === null) return null;

  const base =
    'h-9 w-9 grid place-items-center rounded-lg border transition ' +
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 ' +
    'border-[color:var(--border)] text-[color:var(--fg)] bg-[color:var(--surface)] ' +
    'hover:bg-[color-mix(in oklch,var(--brand-500) 6%, var(--surface))]';

  const selected =
    'text-white border-transparent ' +
    'bg-[color:var(--brand-500)] hover:bg-[color-mix(in oklch,var(--brand-500) 90%, black)] ' +
    'focus-visible:ring-[color:var(--brand-500)]';

  return (
    <div
      className="inline-flex items-center gap-1 rounded-xl border border-[color:var(--border)] bg-[color:var(--surface)] p-1 shadow-sm"
      role="group"
      aria-label="Selector de tema"
    >
      <button
        type="button"
        aria-label="Tema claro"
        aria-pressed={theme === 'light'}
        onClick={() => setTheme('light')}
        className={cx(base, theme === 'light' && selected)}
        title="Claro"
      >
        <SunIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Tema oscuro"
        aria-pressed={theme === 'dark'}
        onClick={() => setTheme('dark')}
        className={cx(base, theme === 'dark' && selected)}
        title="Oscuro"
      >
        <MoonIcon className="h-5 w-5" />
      </button>
      <button
        type="button"
        aria-label="Tema gris"
        aria-pressed={theme === 'gray'}
        onClick={() => setTheme('gray')}
        className={cx(base, theme === 'gray' && selected)}
        title="Gris"
      >
        <CloudIcon className="h-5 w-5" />
      </button>
    </div>
  );
}

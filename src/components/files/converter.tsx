// src/components/files/converter.tsx
'use client';

import * as React from 'react';
import { buttonClass, heading, subheading } from '../../styles/stylesHome';

type Props = {
  open: boolean;
  onClose: () => void;
};

type Rates = Record<string, number>; // 1 USD = X <code>

// Clave de cache local (por si no hay red)
const STORAGE_KEY = 'fx:usdRates:auto:v2';

// Lista de monedas (LatAm + USD)
const CURRENCIES = [
  { code: 'USD', name: 'Dólar estadounidense' },

  // México & Centroamérica
  { code: 'MXN', name: 'Peso mexicano' },
  { code: 'GTQ', name: 'Quetzal guatemalteco' },
  { code: 'HNL', name: 'Lempira hondureña' },
  { code: 'NIO', name: 'Córdoba nicaragüense' },
  { code: 'CRC', name: 'Colón costarricense' },
  { code: 'PAB', name: 'Balboa panameño' },
  { code: 'SVC', name: 'Colón salvadoreño (histórico)' },

  // Caribe hispano
  { code: 'CUP', name: 'Peso cubano' },
  { code: 'DOP', name: 'Peso dominicano' },

  // Sudamérica
  { code: 'ARS', name: 'Peso argentino' },
  { code: 'BOB', name: 'Boliviano' },
  { code: 'BRL', name: 'Real brasileño' },
  { code: 'CLP', name: 'Peso chileno' },
  { code: 'COP', name: 'Peso colombiano' },
  { code: 'PEN', name: 'Sol peruano' },
  { code: 'PYG', name: 'Guaraní paraguayo' },
  { code: 'UYU', name: 'Peso uruguayo' },
  { code: 'VES', name: 'Bolívar venezolano' },

  // Otros del área
  { code: 'BZD', name: 'Dólar beliceño' },
  { code: 'HTG', name: 'Gourde haitiano' },
  { code: 'TTD', name: 'Dólar trinitense' },
] as const;

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

// Función mejorada para manejar decimales correctamente
function parseNumDecimal(s: string): number {
  if (!s || s.trim() === '') return 0;

  // Reemplazar comas por puntos para normalizar
  let normalized = s.replace(',', '.');

  // Permitir múltiples puntos decimales mientras el usuario escribe
  const dotCount = (normalized.match(/\./g) || []).length;
  if (dotCount > 1) {
    const firstDotIndex = normalized.indexOf('.');
    normalized = normalized.slice(0, firstDotIndex + 1) +
      normalized.slice(firstDotIndex + 1).replace(/\./g, '');
  }

  // Si termina en punto, es válido mientras el usuario escribe
  if (normalized.endsWith('.')) {
    const beforeDot = normalized.slice(0, -1);
    if (beforeDot === '' || beforeDot === '-') return 0;
    const num = Number(beforeDot);
    return Number.isFinite(num) ? num : 0;
  }

  const n = Number(normalized);
  return Number.isFinite(n) ? n : 0;
}

// ✅ Acepta valores transitorios como ".", ",", "-", "-.", "-,"
function isValidDecimalInput(value: string): boolean {
  if (value === '' || value === '-') return true;
  const decimalRegex = /^-?(\d+([.,]\d*)?|[.,]\d*)$/;
  return decimalRegex.test(value);
}

function formatMoney(code: string, value: number) {
  try {
    return new Intl.NumberFormat(undefined, {
      style: 'currency',
      currency: code,
      maximumFractionDigits: 4,
    }).format(value);
  } catch {
    return `${value.toFixed(4)} ${code}`;
  }
}

/** amount * (rate[to] / rate[from]) */
function convert(amount: number, from: string, to: string, usdRates: Rates): number | null {
  if (from === to) return amount;
  const rFrom = from === 'USD' ? 1 : usdRates[from];
  const rTo = to === 'USD' ? 1 : usdRates[to];
  if (!rFrom || !rTo) return null;
  return amount * (rTo / rFrom);
}

export default function ConverterModal({ open, onClose }: Props) {
  const panelRef = React.useRef<HTMLDivElement | null>(null);

  // UI
  const [amount, setAmount] = React.useState<string>('1');
  const [from, setFrom] = React.useState<string>('USD');
  const [to, setTo] = React.useState<string>('MXN');

  // Exchange rates (1 USD = X code)
  const [rates, setRates] = React.useState<Rates>({ USD: 1 });
  const [lastDate, setLastDate] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  // Editor opcional
  const [editing, setEditing] = React.useState(false);

  // Borradores de tasas en modo edición (strings tal cual teclea el usuario)
  const [rateDrafts, setRateDrafts] = React.useState<Record<string, string>>({});

  // Posición flotante
  const [pos, setPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragInfo = React.useRef<{ dragging: boolean; dx: number; dy: number }>({
    dragging: false,
    dx: 0,
    dy: 0,
  });

  // Confirmar cambios en drafts a rates
  const commitRateDrafts = React.useCallback(() => {
    const next: Rates = { ...rates, USD: 1 };
    Object.entries(rateDrafts).forEach(([code, raw]) => {
      if (code === 'USD') return;
      const n = parseNumDecimal(raw);
      if (n > 0) {
        next[code] = n;
      } else {
        delete next[code]; // si borran o ponen 0, lo quitamos
      }
    });
    setRates(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ rates: next, date: lastDate ?? undefined }));
    } catch {
      // Error silencioso al guardar en localStorage
    }
  }, [rateDrafts, rates, lastDate]);

  // Cargar cache local al montar (por si no hay red)
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const { rates: cached, date } = JSON.parse(raw) as { rates: Rates; date?: string };
        setRates({ USD: 1, ...cached });
        if (date) setLastDate(date);
      }
    } catch {
      // Error silencioso al cargar desde localStorage
    }
  }, []);

  // Fetch automático al abrir + cada 30 min en background
  React.useEffect(() => {
    if (!open) return;

    const symbols = CURRENCIES.map(c => c.code).join(',');
    const fetchRates = async () => {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/fx?symbols=${encodeURIComponent(symbols)}`);
        if (!res.ok) throw new Error('No se pudo obtener tasas');
        const data = await res.json() as { rates: Rates; date?: string };
        const next = { USD: 1, ...(data?.rates ?? {}) };
        setRates(next);
        if (data?.date) setLastDate(data.date);
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ rates: next, date: data?.date }));
        } catch {
          // Error silencioso al guardar en localStorage
        }
      } catch (err: unknown) {
        const errorMessage = err instanceof Error ? err.message : 'Error obteniendo tasas';
        setError(errorMessage);
      } finally {
        setLoading(false);
      }
    };

    fetchRates();
    const id = setInterval(fetchRates, 30 * 60 * 1000); // 30 min
    return () => clearInterval(id);
  }, [open]);

  // Centrar al abrir
  React.useEffect(() => {
    if (!open) return;
    const el = panelRef.current;
    if (!el) return;
    requestAnimationFrame(() => {
      const rect = el.getBoundingClientRect();
      const x = (window.innerWidth - rect.width) / 2;
      const y = (window.innerHeight - rect.height) / 2;
      setPos({ x: Math.max(8, x), y: Math.max(8, y) });
    });
  }, [open]);

  // Inicializa borradores al abrir el editor
  React.useEffect(() => {
    if (!editing) return;
    const next: Record<string, string> = {};
    CURRENCIES.forEach(c => {
      if (c.code === 'USD') return;
      const v = rates[c.code];
      next[c.code] = (typeof v === 'number' && Number.isFinite(v) && v > 0) ? String(v) : '';
    });
    setRateDrafts(next);
  }, [editing, rates]);

  // Drag
  const onDragStart = (e: React.MouseEvent) => {
    const rect = panelRef.current?.getBoundingClientRect();
    if (!rect) return;
    dragInfo.current.dragging = true;
    dragInfo.current.dx = e.clientX - rect.left;
    dragInfo.current.dy = e.clientY - rect.top;

    const onMove = (ev: MouseEvent) => {
      if (!dragInfo.current.dragging) return;
      const el = panelRef.current;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const nextX = ev.clientX - dragInfo.current.dx;
      const nextY = ev.clientY - dragInfo.current.dy;
      const maxX = window.innerWidth - r.width - 8;
      const maxY = window.innerHeight - r.height - 8;
      setPos({ x: clamp(nextX, 8, Math.max(8, maxX)), y: clamp(nextY, 8, Math.max(8, maxY)) });
    };
    const onUp = () => {
      dragInfo.current.dragging = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  // Teclado: Escape cierra
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  // Manejar cambios en el input del monto
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    if (isValidDecimalInput(value) || value === '') {
      setAmount(value);
    }
  };

  // Manejar entrada de teclas para el monto
  const handleAmountKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const controlKeys = [
      'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
      'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
      'Home', 'End'
    ];
    if (controlKeys.includes(e.key)) return;
    if (e.ctrlKey || e.metaKey) return;
    if (/^\d$/.test(e.key)) return;
    if ((e.key === '.' || e.key === ',') && !amount.includes('.') && !amount.includes(',')) return;
    if (e.key === '-' && (amount === '' || amount === '0')) return;
    e.preventDefault();
  };

  // ⌨️ Enter en el editor = "Listo"
  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      commitRateDrafts();
      setEditing(false);
    }
  };

  // Cálculo
  const numericAmount = parseNumDecimal(amount);
  const result = convert(numericAmount, from, to, rates);

  const swap = () => {
    setFrom(to);
    setTo(from);
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[140] pointer-events-none"
      role="dialog"
      aria-modal={false}
      aria-labelledby="converter-title"
    >
      {/* Panel flotante */}
      <div
        ref={panelRef}
        style={{ left: pos.x, top: pos.y }}
        className={
          'absolute w-[28rem] max-w-[92vw] select-none rounded-2xl border shadow-xl ' +
          'border-[color:var(--border)] bg-[color:var(--surface)] pointer-events-auto'
        }
      >
        {/* Header draggable */}
        <div
          onMouseDown={onDragStart}
          className="cursor-move rounded-t-2xl px-4 py-3 border-b border-[color:var(--border)] flex items-center justify-between"
        >
          <div>
            <h2 id="converter-title" className={heading}>Conversor de Monedas</h2>
            <p className={subheading}>
              LatAm + USD (tasas automáticas)
              {lastDate ? ` — ${lastDate}` : ''}
              {loading ? ' — actualizando…' : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1 text-sm hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Cerrar"
          >
            ✖
          </button>
        </div>

        {/* Contenido */}
        <div className="p-4">
          {/* Aviso de error si falla el fetch */}
          {error && (
            <div className="mb-3 text-sm rounded-xl border p-2 border-amber-500/40 bg-amber-100/40 dark:bg-amber-900/20">
              ⚠️ No se pudieron actualizar las tasas en línea. Usando valores en caché/local.
            </div>
          )}

          {/* Monto + selects */}
          <div className="grid grid-cols-1 gap-3">
            {/* Monto */}
            <div className="flex items-center gap-2">
              <label className="text-sm w-16">Monto</label>
              <input
                type="text"
                inputMode="decimal"
                value={amount}
                onChange={handleAmountChange}
                onKeyDown={handleAmountKeyDown}
                className="flex-1 rounded-xl border px-3 py-2 text-sm border-[color:var(--border)] bg-[color:var(--surface)] tabular-nums"
                placeholder="1.00"
                autoComplete="off"
                spellCheck={false}
              />
            </div>

            {/* De */}
            <div className="flex items-center gap-2">
              <label className="text-sm w-16">De</label>
              <select
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="flex-1 rounded-xl border px-3 py-2 text-sm border-[color:var(--border)] bg-[color:var(--surface)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            {/* Swap centrado */}
            <div className="flex justify-center">
              <button
                type="button"
                onClick={swap}
                className={`${buttonClass('soft')} px-3`}
                aria-label="Intercambiar monedas (De/A)"
                title="Intercambiar monedas (De/A)"
              >
                ⇅
              </button>
            </div>

            {/* A */}
            <div className="flex items-center gap-2">
              <label className="text-sm w-16">A</label>
              <select
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="flex-1 rounded-xl border px-3 py-2 text-sm border-[color:var(--border)] bg-[color:var(--surface)]"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.code} — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Resultado */}
          <div className="mt-4 rounded-xl border border-[color:var(--border)] p-3 bg-[color:var(--surface)]/70">
            {result === null ? (
              <div className="text-sm">
                ⚠️ La fuente no tiene tasa para{' '}
                <strong>
                  {from !== 'USD' ? from : ''}
                  {from !== 'USD' && to !== 'USD' ? ' y ' : ''}
                  {to !== 'USD' ? to : ''}
                </strong>. Prueba otra fuente o ingresa manualmente en &quot;Editar tasas&quot;.
              </div>
            ) : (
              <>
                <div className="text-xs opacity-70 break-all">
                  {amount || '0'} {from} =
                </div>
                <div className="mt-1 text-right text-2xl font-medium tabular-nums break-all">
                  {formatMoney(to, result)}
                </div>
              </>
            )}
          </div>

          {/* Editor de tasas (sobrescribe localmente) */}
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setEditing((v) => !v)}
              className={buttonClass('outline')}
            >
              {editing ? 'Ocultar tasas' : 'Editar tasas (override local)'}
            </button>

            {editing && (
              <div
                className="mt-3 max-h-[36vh] overflow-auto rounded-xl border border-[color:var(--border)] p-3"
                onKeyDown={handleEditorKeyDown} // ⌨️ Enter = Listo
              >
                <div className="grid grid-cols-[auto,1fr,auto] gap-2 items-center">
                  {CURRENCIES.map((c) => (
                    <React.Fragment key={c.code}>
                      <div className="text-sm font-medium tabular-nums">{c.code}</div>
                      <div className="text-xs opacity-70 truncate">{c.name}</div>
                      <div className="flex items-center gap-2">
                        {c.code === 'USD' ? (
                          <span className="text-xs px-2 py-1 rounded-lg bg-black/5 dark:bg-white/10">
                            1
                          </span>
                        ) : (
                          <input
                            type="text"
                            inputMode="decimal"
                            value={rateDrafts[c.code] ?? ''} // ✅ borrador string
                            onChange={(e) => {
                              const value = e.target.value;
                              if (isValidDecimalInput(value)) {
                                setRateDrafts(d => ({ ...d, [c.code]: value }));
                              }
                            }}
                            onKeyDown={(e) => {
                              const controlKeys = [
                                'Backspace', 'Delete', 'Tab', 'Escape', 'Enter',
                                'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'
                              ];
                              if (controlKeys.includes(e.key)) return;
                              if (e.ctrlKey || e.metaKey) return;
                              if (/^\d$/.test(e.key)) return;

                              const currentValue = rateDrafts[c.code] ?? '';
                              if ((e.key === '.' || e.key === ',') && !currentValue.includes('.') && !currentValue.includes(',')) return;
                              if (e.key === '-' && (currentValue === '' || currentValue === '0')) return;

                              e.preventDefault();
                            }}
                            className="w-28 rounded-lg border px-2 py-1 text-sm border-[color:var(--border)] bg-[color:var(--surface)] tabular-nums"
                            placeholder="ej. 17.25"
                            aria-label={`1 USD = X ${c.code}`}
                            autoComplete="off"
                            spellCheck={false}
                          />
                        )}
                      </div>
                    </React.Fragment>
                  ))}
                </div>

                <div className="mt-3 flex items-center justify-end gap-2">
                  <button
                    type="button"
                    className={buttonClass('outline')}
                    onClick={() => {
                      const base: Rates = { USD: 1 };
                      CURRENCIES.forEach(c => { if (c.code !== 'USD' && rates[c.code]) base[c.code] = rates[c.code]; });
                      setRates(base);
                      setRateDrafts({});
                    }}
                    title="Quita overrides ingresados en esta sesión"
                  >
                    Quitar overrides
                  </button>

                  <button
                    type="button"
                    className={buttonClass('solid')}
                    onClick={() => {
                      commitRateDrafts();
                      setEditing(false);
                    }}
                    title="Aplicar cambios (Enter)"
                  >
                    Listo
                  </button>
                </div>
              </div>
            )}

            <p className="mt-2 text-xs text-gray-600 dark:text-gray-300">
              Fuente: <span className="font-medium">API gratuita</span> (base USD, cache server 30&nbsp;min).
              Los cambios manuales se guardan localmente como overrides.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
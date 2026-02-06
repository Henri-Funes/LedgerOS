// src/components/files/calculator.tsx
'use client';

import * as React from 'react';
import {
  buttonClass,
  heading,
  subheading,
} from '../../styles/stylesHome';

type Props = {
  open: boolean;
  onClose: () => void;
};

function clamp(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

export default function CalculatorModal({ open, onClose }: Props) {
  const panelRef = React.useRef<HTMLDivElement | null>(null);

  // Estado UI
  const [expr, setExpr] = React.useState<string>('');     // expresión en curso
  const [result, setResult] = React.useState<string>('0'); // resultado mostrado

  // Posición flotante (px)
  const [pos, setPos] = React.useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragInfo = React.useRef<{ dragging: boolean; dx: number; dy: number }>({
    dragging: false,
    dx: 0,
    dy: 0,
  });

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

  // Drag handlers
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
      setPos({
        x: clamp(nextX, 8, Math.max(8, maxX)),
        y: clamp(nextY, 8, Math.max(8, maxY)),
      });
    };
    const onUp = () => {
      dragInfo.current.dragging = false;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const sanitize = React.useCallback((s: string) =>
    s
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/,/g, '.')
      .replace(/[^\d+\-*/().% ]/g, ''),
  []);

  const safeEval = React.useCallback((s: string): string => {
    const sanitized = sanitize(s).trim();
    if (!sanitized) return '0';
    try {
      const val = Function(`"use strict"; return (${sanitized});`)();
      if (typeof val === 'number' && Number.isFinite(val)) {
        const fixed = +val.toPrecision(12);
        return String(fixed);
      }
      return String(val ?? '0');
    } catch {
      return 'Error';
    }
  }, [sanitize]);

  const append = React.useCallback((token: string) => {
    setExpr((prev) => (prev + token).replace(/\s+/g, ''));
  }, []);

  const handleClear = React.useCallback(() => {
    setExpr('');
    setResult('0');
  }, []);

  const handleBackspace = React.useCallback(() => {
    setExpr((prev) => prev.slice(0, -1));
  }, []);

  const handleEquals = React.useCallback(() => {
    const r = safeEval(expr || result);
    setResult(r);
    if (r !== 'Error') setExpr(r);
  }, [expr, result, safeEval]);

  // Keyboard
  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      const k = e.key;
      if (k === 'Escape') {
        e.preventDefault();
        onClose();
        return;
      }
      if (k === 'Enter' || k === '=') {
        e.preventDefault();
        handleEquals();
        return;
      }
      if (k === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (/^[0-9+\-*/().%]$/.test(k)) {
        e.preventDefault();
        append(k);
      }
      if (k === ',') {
        e.preventDefault();
        append('.');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [append, handleBackspace, handleEquals, onClose, open]);
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[130] pointer-events-none"     // ← no captura clics fuera del panel
      role="dialog"
      aria-modal={false}                                        // ← no modal
      aria-labelledby="calculator-title"
    >
      {/* Panel flotante (clickeable y draggable) */}
      <div
        ref={panelRef}
        style={{ left: pos.x, top: pos.y }}
        className={
          'absolute w-[22rem] select-none rounded-2xl border shadow-xl ' +
          'border-[color:var(--border)] bg-[color:var(--surface)] pointer-events-auto' // ← sí captura
        }
      >
        {/* Header (zona draggable) */}
        <div
          onMouseDown={onDragStart}
          className="cursor-move rounded-t-2xl px-4 py-3 border-b border-[color:var(--border)] flex items-center justify-between"
        >
          <div>
            <h2 id="calculator-title" className={heading}>Calculadora</h2>
            <p className={subheading}>Flotante y movible</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1 text-sm hover:bg-black/5 dark:hover:bg-white/5"
            aria-label="Cerrar"
          >
            ✖
          </button>
        </div>

        {/* Display */}
        <div className="px-4 pt-4">
          <div className="rounded-xl border border-[color:var(--border)] p-3 bg-[color:var(--surface)]/70">
            <div className="text-xs opacity-70 break-all min-h-[1.25rem]">{expr || '—'}</div>
            <div className="mt-1 text-right text-2xl font-medium tabular-nums break-all">
              {result}
            </div>
          </div>
        </div>

        {/* Teclado */}
        <div className="p-4">
          <div className="grid grid-cols-4 gap-2">
            <CalcKey label="C" onClick={handleClear} variant="soft" />
            <CalcKey label="⌫" onClick={handleBackspace} variant="soft" />
            <CalcKey label="%" onClick={() => append('%')} />
            <CalcKey label="÷" onClick={() => append('÷')} />

            <CalcKey label="7" onClick={() => append('7')} />
            <CalcKey label="8" onClick={() => append('8')} />
            <CalcKey label="9" onClick={() => append('9')} />
            <CalcKey label="×" onClick={() => append('×')} />

            <CalcKey label="4" onClick={() => append('4')} />
            <CalcKey label="5" onClick={() => append('5')} />
            <CalcKey label="6" onClick={() => append('6')} />
            <CalcKey label="-" onClick={() => append('-')} />

            <CalcKey label="1" onClick={() => append('1')} />
            <CalcKey label="2" onClick={() => append('2')} />
            <CalcKey label="3" onClick={() => append('3')} />
            <CalcKey label="+" onClick={() => append('+')} />

            <CalcKey label="(" onClick={() => append('(')} />
            <CalcKey label=")" onClick={() => append(')')} />
            <CalcKey label="0" onClick={() => append('0')} />
            <CalcKey label="." onClick={() => append('.')} />
          </div>

          <button
            type="button"
            onClick={handleEquals}
            className={`${buttonClass('solid')} mt-3 w-full justify-center`}
          >
            =
          </button>
        </div>
      </div>
    </div>
  );
}

function CalcKey({
  label,
  onClick,
  variant = 'outline',
}: {
  label: string;
  onClick: () => void;
  variant?: 'solid' | 'outline' | 'soft';
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`${buttonClass(variant)} h-10 w-full px-0 text-base`}
    >
      {label}
    </button>
  );
}

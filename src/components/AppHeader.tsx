'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import DarkMode from './darkmode';
import CalculatorModal from './files/calculator';
import ConverterModal from './files/converter';
import PreferencesModal from './files/preferences';

import { SignOutButton } from '@/components/auth/SignOutButton';
import { useAuth } from '@/hooks/useAuth';

import { usePreferences } from '../contexts/preferencesContext';

import {
  cn,
  container,
  header,
  iconMd,
  tile,
  tileDesc,
  tileIconWrap,
  tileInner,
  tileTitle,
} from '../styles/stylesHome';

type ReportKey = 'general' | 'transaccion' | 'saldos' | 'historicos';
type ArchivoKey = 'preferencias' | 'calculadora' | 'conversor' | 'salir';
type ConsultaKey = 'movements' | 'voucher' | 'incomeAndCost' | 'financialAnalysis';

/* — Modal base (Reportes ya existente) — */
function ReportesModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (key: ReportKey) => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const opciones: Array<{ key: ReportKey; icon: string; titulo: string; desc: string }> = [
    { key: 'general', icon: '🧾', titulo: 'Catálogo de Cuentas', desc: 'Catálogo y vistas base.' },
    { key: 'transaccion', icon: '🔁', titulo: 'Comprobantes', desc: 'Movimientos y actividad.' },
    { key: 'saldos', icon: '🏦', titulo: 'Reportes de Libros', desc: 'Saldos por cuenta/periodo.' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reportes-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-2xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-xl"
      >
        <div className="flex items-start justify-between p-5 border-b border-[color:var(--border)]">
          <div>
            <h2 id="reportes-title" className="text-lg font-semibold">Contabilidad</h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Elige qué reporte quieres consultar.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1 text-sm hover:bg-black/5 dark:hover:bg:white/5"
            aria-label="Cerrar"
          >
            ✖
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {opciones.map((op) => (
            <button
              key={op.key}
              type="button"
              onClick={() => { onSelect(op.key); onClose(); }}
              className={cn(
                tile,
                'text-left transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-500)]'
              )}
            >
              <div className={tileInner}>
                <div className={tileIconWrap}>
                  <span className={`${iconMd} emoji-icon`} aria-hidden>{op.icon}</span>
                </div>
                <h3 className={tileTitle}>{op.titulo}</h3>
                <p className={tileDesc}>{op.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="p-5 pt-0 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm border border-[color:var(--border)] hover:bg-black/5 dark:hover:bg:white/5"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* — Modal de Archivos — */
function ArchivosModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (key: ArchivoKey) => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const opciones: Array<{ key: ArchivoKey; icon: string; titulo: string; desc: string }> = [
    { key: 'preferencias', icon: '🔧', titulo: 'Preferencias', desc: 'Ajustes de la aplicación.' },
    { key: 'calculadora', icon: '🧮', titulo: 'Calculadora', desc: 'Operaciones rápidas.' },
    { key: 'conversor', icon: '🔄', titulo: 'Conversor', desc: 'Monedas, unidades, etc.' },
    { key: 'salir', icon: '🚪', titulo: 'Salir', desc: 'Cerrar sesión / volver.' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="archivos-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-2xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-xl"
      >
        <div className="flex items-start justify-between p-5 border-b border-[color:var(--border)]">
          <div>
            <h2 id="archivos-title" className="text-lg font-semibold">Archivos</h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Accesos rápidos a utilidades y preferencias.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1 text-sm hover:bg-black/5 dark:hover:bg:white/5"
            aria-label="Cerrar"
          >
            ✖
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {opciones.map((op) => (
            <button
              key={op.key}
              type="button"
              onClick={() => { onSelect(op.key); onClose(); }}
              className={cn(
                tile,
                'text-left transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-500)]'
              )}
            >
              <div className={tileInner}>
                <div className={tileIconWrap}>
                  <span className={`${iconMd} emoji-icon`} aria-hidden>{op.icon}</span>
                </div>
                <h3 className={tileTitle}>{op.titulo}</h3>
                <p className={tileDesc}>{op.desc}</p>
              </div>
            </button>
          ))}
        </div>

        <div className="p-5 pt-0 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm border border-[color:var(--border)] hover:bg-black/5 dark:hover:bg:white/5"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

/* — Modal de Consultas — */
function ConsultasModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (key: ConsultaKey) => void;
}) {
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const opciones: Array<{ key: ConsultaKey; icon: string; titulo: string; desc: string }> = [
    { key: 'movements', icon: '🏦', titulo: 'Auxiliar de Bancos', desc: 'Movimientos y saldos por cuenta bancaria.' },
    { key: 'voucher', icon: '🧾', titulo: 'Comprobantes Financieros', desc: 'Mayor, auxiliares y detalle por cuenta.' },
    { key: 'incomeAndCost', icon: '💵', titulo: 'Ingresos y Costos', desc: 'Análisis de ingresos y gastos.' },
    { key: 'financialAnalysis', icon: '📈', titulo: 'Análisis Financiero', desc: 'Vista de analíticas financieras.' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-black/40 backdrop-blur-sm p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="consultas-title"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={dialogRef}
        className="w-full max-w-2xl rounded-2xl border border-[color:var(--border)] bg-[color:var(--surface)] shadow-xl"
      >
        <div className="flex items-start justify-between p-5 border-b border-[color:var(--border)]">
          <div>
            <h2 id="consultas-title" className="text-lg font-semibold">Consultas</h2>
            <p className="text-sm text-gray-600 dark:text-gray-300">
              Elige el tipo de consulta que necesitas.
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-xl px-3 py-1 text-sm hover:bg-black/5 dark:hover:bg:white/5"
            aria-label="Cerrar"
          >
            ✖
          </button>
        </div>

        <div className="p-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
          {opciones.map((op, index) => {
            // Solo habilitar el primero (Auxiliar de Bancos)
            const isEnabled = index === 0;
            
            return isEnabled ? (
              // Botón habilitado (Auxiliar de Bancos)
              <button
                key={op.key}
                type="button"
                onClick={() => { onSelect(op.key); onClose(); }}
                className={cn(
                  tile,
                  'text-left transition-transform active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-500)]'
                )}
              >
                <div className={tileInner}>
                  <div className={tileIconWrap}>
                    <span className={`${iconMd} emoji-icon`} aria-hidden>{op.icon}</span>
                  </div>
                  <h3 className={tileTitle}>{op.titulo}</h3>
                  <p className={tileDesc}>{op.desc}</p>
                </div>
              </button>
            ) : (
              // Botón deshabilitado con candado
              <div key={op.key} className="relative">
                <button
                  type="button"
                  disabled
                  className={cn(
                    tile,
                    'text-left cursor-not-allowed opacity-60'
                  )}
                >
                  <div className={tileInner}>
                    <div className={tileIconWrap}>
                      <span className={`${iconMd} emoji-icon`} aria-hidden>{op.icon}</span>
                    </div>
                    <h3 className={tileTitle}>{op.titulo}</h3>
                    <p className={tileDesc}>{op.desc}</p>
                  </div>
                </button>
                {/* Overlay con candado y texto "Próximamente" */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 backdrop-blur-[2px] rounded-xl pointer-events-none">
                  <span className="text-4xl mb-2">🔒</span>
                  <span className="text-sm font-semibold text-white bg-black/50 px-3 py-1 rounded-full">
                    Próximamente
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="p-5 pt-0 flex justify-end gap-2">
          <button
            onClick={onClose}
            className="rounded-xl px-4 py-2 text-sm border border-[color:var(--border)] hover:bg-black/5 dark:hover:bg-white/5"
          >
            Cerrar
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AppHeader() {
  const [openReportes, setOpenReportes] = useState(false);
  const [openArchivos, setOpenArchivos] = useState(false);
  const [openConsultas, setOpenConsultas] = useState(false);
  const [openPrefs, setOpenPrefs] = useState(false);
  const [openCalc, setOpenCalc] = useState(false);
  const [openConv, setOpenConv] = useState(false);

  const router = useRouter();
  const { settings, updateSettings } = usePreferences();
  const { logout } = useAuth();

  const handleSelectReportes = (key: ReportKey) => {
    switch (key) {
      case 'general':
        router.push('/reports/routeGeneralList');
        break;
      case 'transaccion':
        router.push('/reports/routeTransactionReport');
        break;
      case 'saldos':
        router.push('/reports/routeBalanceReport');
        break;
      default:
        break;
    }
  };

  const handleSelectArchivos = async (key: ArchivoKey) => {
    switch (key) {
      case 'preferencias':
        setOpenPrefs(true);
        break;
      case 'calculadora':
        setOpenCalc(true);
        break;
      case 'conversor':
        setOpenConv(true);
        break;
      case 'salir':
        await logout();
        router.replace('/');
        break;
      default:
        break;
    }
  };

  const handleSelectConsultas = (key: ConsultaKey) => {
    switch (key) {
      case 'movements':
        router.push('/querisFinance/movements');
        break;
      case 'voucher':
        router.push('/querisFinance/vouchers');
        break;
      case 'incomeAndCost':
        router.push('/querisFinance/IncomeAndCost');
        break;
      case 'financialAnalysis':
        router.push('/querisFinance/financialanalysis');
        break;
      default:
        break;
    }
  };

  return (
    <>
      <header className={header}>
        <div className={cn(container, 'flex items-center justify-between gap-4 py-3')}>
          {/* IZQUIERDA: botón back + logo + títulos + botones */}
          <div className="flex items-center gap-4 flex-1">
            <div className="flex items-center gap-3">
              <Link
                href="/"
                aria-label="Ir al inicio"
                title="Inicio"
                className="rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--brand-500)]"
              >
                <Image
                  src="/ledger.png"
                  alt="Company Logo"
                  width={40}
                  height={40}
                  priority
                  className="h-10 w-10 rounded-lg object-cover ring-1 ring-[color:var(--border)] bg-[color:var(--surface)] transition-transform hover:scale-[1.03]"
                />
              </Link>

              <div>
                <h1 className="text-lg font-bold text-[color:var(--text)]">LedgerOS</h1>
                <h3 className="text-sm font-medium text-[color:var(--text-muted)]">Contabilidad General</h3>
              </div>
            </div>

            <div className="flex items-center gap-2 ml-6">
              {/* Archivos abre modal */}
              <button
                type="button"
                onClick={() => setOpenArchivos(true)}
                className="rounded-lg bg-[color:var(--brand-500)] px-3 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-600)] transition-colors flex items-center gap-2"
              >
                <span className="emoji-icon text-sm">⚙️</span> Configuraciones
              </button>

              {/* Contabilidad abre modal */}
              <button
                type="button"
                onClick={() => setOpenReportes(true)}
                className="rounded-lg bg-[color:var(--brand-500)] px-3 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-600)] transition-colors flex items-center gap-2"
              >
                <span className="emoji-icon text-sm">📊</span> Contabilidad
              </button>

              {/* Consultas abre modal */}
              <button
                type="button"
                onClick={() => setOpenConsultas(true)}
                className="rounded-lg bg-[color:var(--brand-500)] px-3 py-2 text-sm font-medium text-white hover:bg-[color:var(--brand-600)] transition-colors flex items-center gap-2"
              >
                <span className="emoji-icon text-sm">💬</span> Consultas
              </button>
            </div>
          </div>

          {/* DERECHA: selector de tema + botón salir */}
          <DarkMode />
          <SignOutButton className="ml-1 rounded-lg px-3 py-2 text-sm border border-[color:var(--border)] hover:bg-black/5 dark:hover:bg-white/5">
            Cerrar sesión
          </SignOutButton>
        </div>
      </header>

      {/* Modales */}
      <ReportesModal
        open={openReportes}
        onClose={() => setOpenReportes(false)}
        onSelect={handleSelectReportes}
      />

      <ArchivosModal
        open={openArchivos}
        onClose={() => setOpenArchivos(false)}
        onSelect={handleSelectArchivos}
      />

      <ConsultasModal
        open={openConsultas}
        onClose={() => setOpenConsultas(false)}
        onSelect={handleSelectConsultas}
      />

      <PreferencesModal
        open={openPrefs}
        onClose={() => setOpenPrefs(false)}
        initialSettings={settings}
        onSave={(s) => updateSettings(s)}
      />

      <CalculatorModal
        open={openCalc}
        onClose={() => setOpenCalc(false)}
      />

      <ConverterModal
        open={openConv}
        onClose={() => setOpenConv(false)}
      />
    </>
  );
}

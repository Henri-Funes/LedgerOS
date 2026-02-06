// src/components/reports/historicalReports.tsx
'use client';

import React, { useMemo, useState } from 'react';
import { cn } from '@/styles/stylesHome';
import BackButton from "@/contexts/BackButton";

type HistRow = {
    periodo: string; // e.g. 2025-01
    debitos: number;
    creditos: number;
};

const demoHist: HistRow[] = [
    { periodo: '2024-12', debitos: 1200, creditos: 1100 },
    { periodo: '2025-01', debitos: 1500, creditos: 1650 },
    { periodo: '2025-02', debitos: 980, creditos: 1020 },
];

export default function HistoricalReports() {
    // Valores iniciales para permitir "Limpiar"
    const initialDesde = '2024-12';
    const initialHasta = '2025-02';
    const initialGranularidad: 'Mensual' | 'Trimestral' | 'Anual' = 'Mensual';

    const [desde, setDesde] = useState<string>(initialDesde);
    const [hasta, setHasta] = useState<string>(initialHasta);
    const [granularidad, setGranularidad] = useState<'Mensual' | 'Trimestral' | 'Anual'>(initialGranularidad);

    const cardClass = cn(
        'rounded-2xl border shadow-sm transition-all',
        'border-[color:var(--border)] bg-[color:var(--surface)]'
    );
    const inputClass = cn(
        'rounded-xl border transition-all',
        'border-[color:var(--border)] bg-[color:var(--surface)]',
        'text-[color:var(--fg)] placeholder-gray-500',
        'px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]',
        'text-[calc(0.875rem*var(--font-scale))]'
    );
    const buttonClass = cn(
        'inline-flex items-center justify-center gap-2 rounded-xl',
        'px-5 py-3 text-[calc(0.875rem*var(--font-scale))] font-medium',
        'text-white shadow-sm bg-[color:var(--brand-500)]',
        'hover:bg-[color-mix(in oklch,var(--brand-500) 88%, black)]',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
        'focus-visible:ring-[color:var(--brand-500)]'
    );
    const th = cn(
        'px-4 py-3 text-left text-xs font-medium uppercase tracking-wider',
        'text-gray-500 dark:text-gray-400 border-b border-[color:var(--border)]'
    );
    const td = cn('px-4 py-3 border-b border-[color:var(--border)] text-[calc(0.875rem*var(--font-scale))]');

    const onExport = () => window.print();
    const onReset = () => {
        setDesde(initialDesde);
        setHasta(initialHasta);
        setGranularidad(initialGranularidad);
    };

    const rows = useMemo(() => {
        // TODO: si cambias granularidad, agrega un agregador por Q/Year
        return demoHist.filter((r) => r.periodo >= desde && r.periodo <= hasta);
    }, [desde, hasta]);

    const variaciones = useMemo(() => {
        // % variación de débitos y créditos contra el periodo anterior
        return rows.map((r, i) => {
            if (i === 0) return { deb: 0, cred: 0 };
            const prev = rows[i - 1];
            const deb = prev.debitos === 0 ? 0 : ((r.debitos - prev.debitos) / prev.debitos) * 100;
            const cred = prev.creditos === 0 ? 0 : ((r.creditos - prev.creditos) / prev.creditos) * 100;
            return { deb, cred };
        });
    }, [rows]);

    return (
        <div className="min-h-screen">
            <div className="mx-auto max-w-7xl px-4 py-6">
                {/* Botón Atrás reutilizable */}
                <div className="mb-4 flex justify-start">
                    <BackButton variant="secondary" fallbackHref="/" />
                </div>
                {/* Header */}
                <div className={cn(cardClass, 'p-6 mb-6')}>

                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-2xl font-bold text-[color:var(--fg)]">Reportes Históricos</h1>
                            <p className="text-sm text-gray-600 dark:text-gray-300">Evolución por periodo y comparativos.</p>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                            <div>Fecha: {new Date().toLocaleDateString('es-ES')}</div>
                        </div>
                    </div>
                </div>

                {/* Filtros */}
                <div className={cn(cardClass, 'p-6 mb-6')}>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="flex flex-col gap-1">
                            <label className="text-sm text-gray-600">Desde</label>
                            <input
                                type="month"
                                value={desde}
                                onChange={(e) => setDesde(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-sm text-gray-600">Hasta</label>
                            <input
                                type="month"
                                value={hasta}
                                onChange={(e) => setHasta(e.target.value)}
                                className={inputClass}
                            />
                        </div>
                        <div className="flex flex-col gap-1 md:col-span-2">
                            <label className="text-sm text-gray-600">Granularidad</label>
                            <select
                                value={granularidad}
                                onChange={(e) => setGranularidad(e.target.value as 'Mensual' | 'Trimestral' | 'Anual')}
                                className={inputClass}
                            >
                                <option>Mensual</option>
                                <option>Trimestral</option>
                                <option>Anual</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-4 flex items-center gap-2">
                        <button className={buttonClass} onClick={onExport}>📄 Exportar</button>
                        <button
                            className={cn(
                                buttonClass,
                                'bg-transparent text-[color:var(--fg)] border border-[color:var(--border)] hover:bg-[color:var(--muted)]'
                            )}
                            onClick={onReset}
                        >
                            🔄 Limpiar
                        </button>
                    </div>
                </div>

                {/* Mini "gráfico" placeholder */}
                <div className={cn(cardClass, 'p-6 mb-6')}>
                    <div className="text-xs text-gray-600 dark:text-gray-300 mb-2">Tendencia (placeholder)</div>
                    <div className="h-24 w-full rounded-lg border border-dashed border-[color:var(--border)] grid place-items-center text-gray-500">
                        Aquí puedes montar un gráfico (líneas/columnas).
                    </div>
                </div>

                {/* Tabla histórica */}
                <div className={cn(cardClass, 'overflow-hidden')}>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gray-50 dark:bg-gray-800/50">
                                <tr>
                                    <th className={th}>Periodo</th>
                                    <th className={cn(th, 'text-right')}>Débitos</th>
                                    <th className={cn(th, 'text-right')}>Créditos</th>
                                    <th className={cn(th, 'text-right')}>% Var Déb</th>
                                    <th className={cn(th, 'text-right')}>% Var Cred</th>
                                </tr>
                            </thead>
                            <tbody>
                                {rows.map((r, i) => (
                                    <tr key={r.periodo}>
                                        <td className={td}>{r.periodo}</td>
                                        <td className={cn(td, 'text-right')}>
                                            {r.debitos.toLocaleString('es-SV', { style: 'currency', currency: 'USD' })}
                                        </td>
                                        <td className={cn(td, 'text-right')}>
                                            {r.creditos.toLocaleString('es-SV', { style: 'currency', currency: 'USD' })}
                                        </td>
                                        <td className={cn(td, 'text-right')}>{variaciones[i]?.deb.toFixed(1)}%</td>
                                        <td className={cn(td, 'text-right')}>{variaciones[i]?.cred.toFixed(1)}%</td>
                                    </tr>
                                ))}
                                {rows.length === 0 && (
                                    <tr>
                                        <td className={td} colSpan={5}>
                                            <div className="text-center text-gray-500 py-10">
                                                No hay datos en el rango seleccionado.
                                            </div>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>

                {/* Footer */}
                <div className={cn(cardClass, 'mt-6 p-4 text-sm text-gray-600 dark:text-gray-300')}>
                    Generado el {new Date().toLocaleDateString('es-ES')} a las {new Date().toLocaleTimeString('es-ES')}
                </div>

                <style jsx>{`
          @media print {
            button, input, select { display: none !important; }
            table { width: 100% !important; font-size: 12px !important; }
            th, td { padding: 4px 6px !important; border: 1px solid #ccc !important; }
            thead { background: #f5f5f5 !important; }
          }
        `}</style>
            </div>
        </div>
    );
}
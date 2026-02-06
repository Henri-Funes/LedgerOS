// src/contexts/FilterReport.tsx
"use client";

import React, { useEffect, useRef, useState } from "react";
import BackButton from "@/contexts/BackButton";
import { cn } from "@/styles/stylesHome";

type Scope = "page" | "filtered" | "all";

interface FilterReportProps {
  /** Título del reporte (p.ej. “Catálogo de Cuentas”). */
  title: string;
  /** Versión o etiqueta. */
  version?: string;
  /** Cantidad total mostrada. */
  totalCount: number;
  /** Etiqueta para la cantidad total (default: “registros”). */
  totalLabel?: string;

  /** Valor del buscador. */
  searchTerm: string;
  /** Callback al cambiar el buscador. */
  onSearchChange: (value: string) => void;

  /** 
   * Acción de impresión con alcance.
   * IMPORTANTE: Cada reporte debe implementar su propia función usando generateReportPDF
   * Ver: src/lib/pdf/generateReportPDF.ts
   * 
   * Ejemplo de implementación:
   * ```typescript
   * const handlePrint = async (scope: Scope) => {
   *   const data = scope === 'page' ? currentPageData : allData;
   *   const tableContent = createTableContent(
   *     ['Columna 1', 'Columna 2'],
   *     data.map(item => [item.col1, item.col2])
   *   );
   *   await generateReportPDF({
   *     title: 'Mi Reporte',
   *     content: [tableContent],
   *     fileName: 'mi-reporte',
   *   });
   * };
   * ```
   */
  onPrint?: (scope: Scope) => void;

  /** Exportar a Excel con alcance. */
  exportExcel: (scope: Scope) => void;

  /** NUEVO: si se incluye el encabezado al imprimir (controlado por el padre). */
  includeHeader?: boolean;
  /** NUEVO: toggle para incluir/excluir encabezado. */
  onToggleIncludeHeader?: (value: boolean) => void;
  
  /** Ocultar botón de imprimir */
  hidePrintButton?: boolean;
  /** Ocultar botón de Excel */
  hideExcelButton?: boolean;
}

const FilterReport: React.FC<FilterReportProps> = ({
  title,
  version,
  totalCount,
  totalLabel = "registros",
  searchTerm,
  onSearchChange,
  onPrint,
  exportExcel,
  includeHeader = true,
  onToggleIncludeHeader,
  hidePrintButton = false,
  hideExcelButton = false,
}) => {
  const COMPANY_NAME = process.env.NEXT_PUBLIC_COMPANY_NAME || "Your Company Name";

  const [showExcelMenu, setShowExcelMenu] = useState(false);
  const [showPrintMenu, setShowPrintMenu] = useState(false);
  const actionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (!actionsRef.current) return;
      if (!actionsRef.current.contains(e.target as Node)) {
        setShowExcelMenu(false);
        setShowPrintMenu(false);
      }
    };
    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const cardClass = cn(
    "rounded-2xl border shadow-sm transition-all",
    "border-[color:var(--border)] bg-[color:var(--surface)]"
  );

  const inputClass = cn(
    "rounded-xl border transition-all",
    "border-[color:var(--border)] bg-[color:var(--surface)]",
    "text-[color:var(--fg)] placeholder-gray-500",
    "px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]",
    "text-[calc(0.875rem*var(--font-scale))]",
    "focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-500)] focus:border-transparent"
  );

  const buttonClass = cn(
    "inline-flex items-center justify-center",
    "gap-[calc(0.5rem*var(--spacing-scale))]",
    "rounded-xl",
    "px-[calc(1.25rem*var(--spacing-scale))]",
    "py-[calc(0.75rem*var(--spacing-scale))]",
    "text-[calc(0.875rem*var(--font-scale))]",
    "font-medium",
    "transition-all duration-200 ease-out will-change-transform",
    "hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    "text-white shadow-sm",
    "bg-[color:var(--brand-500)]",
    "hover:bg-[color-mix(in oklch,var(--brand-500) 88%, black)]",
    "focus-visible:ring-[color:var(--brand-500)]"
  );

  const secondaryButtonClass = cn(
    "inline-flex items-center justify-center",
    "gap-[calc(0.5rem*var(--spacing-scale))]",
    "rounded-xl",
    "px-[calc(1.25rem*var(--spacing-scale))]",
    "py-[calc(0.75rem*var(--spacing-scale))]",
    "text-[calc(0.875rem*var(--font-scale))]",
    "font-medium",
    "transition-all duration-200 ease-out",
    "border border-[color:var(--border)]",
    "bg-[color:var(--surface)] text-[color:var(--fg)]",
    "hover:bg-[color:var(--muted)]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
    "focus-visible:ring-[color:var(--brand-500)]"
  );

  const menuClass = cn(
    "absolute right-0 mt-2 w-64 rounded-xl border bg-[color:var(--surface)]",
    "border-[color:var(--border)] shadow-lg z-20 p-1"
  );
  const menuItemClass = cn(
    "w-full text-left px-3 py-2 rounded-lg hover:bg-[color:var(--muted)]",
    "text-[calc(0.875rem*var(--font-scale))]"
  );

  return (
    <>
      {/* Back */}
      <div className="mb-4 flex justify-start no-print">
        <BackButton variant="secondary" fallbackHref="/" />
      </div>

      {/* Header (se imprime como tarjeta si el padre no lo suprime; el padre controla visibilidad) */}
      <div
        id="print-header"
        className={cn(
          cardClass,
          "p-[calc(1.5rem*var(--spacing-scale))] mb-[calc(1.5rem*var(--spacing-scale))]"
        )}
      >
        <div className="flex items-center justify-between mb-[calc(1rem*var(--spacing-scale))]">
          <div className="flex items-center space-x-[calc(0.75rem*var(--spacing-scale))]">
            <div
              className={cn(
                "inline-flex items-center justify-center rounded-xl",
                "min-h-[calc(3rem*var(--spacing-scale))] min-w-[calc(3rem*var(--spacing-scale))]",
                "text-[color:var(--brand-700)]",
                "bg-[color-mix(in oklch,var(--brand-500) 15%, white)]"
              )}
            >
              <span className="emoji-icon text-[calc(2rem*var(--font-scale))]">📑</span>
            </div>
            <div>
              <h1
                className={cn(
                  "text-[calc(1.5rem*var(--font-scale))] font-bold",
                  "text-[color:var(--fg)]"
                )}
              >
                {COMPANY_NAME}
              </h1>
              <p
                className={cn(
                  "text-[calc(0.875rem*var(--font-scale))]",
                  "text-gray-600 dark:text-gray-300"
                )}
              >
                {title}{version ? ` - ${version}` : ""}
              </p>
            </div>
          </div>
          <div className="text-right">
            <p className={cn("text-[calc(0.75rem*var(--font-scale))]", "text-gray-500 dark:text-gray-400")}>
              Fecha: {new Date().toLocaleDateString("es-ES")}
            </p>
            <p className={cn("text-[calc(0.75rem*var(--font-scale))]", "text-gray-500 dark:text-gray-400")}>
              Total: {totalCount} {totalLabel}
            </p>
          </div>
        </div>
      </div>

      {/* Controles (no se imprime) */}
      <div
        ref={actionsRef}
        className={cn(
          cardClass,
          "p-[calc(1rem*var(--spacing-scale))] mb-[calc(1.5rem*var(--spacing-scale))]",
          "no-print"
        )}
      >
        <div className="flex flex-col gap-[calc(1rem*var(--spacing-scale))]">
          {/* Buscador */}
          <div className="relative">
            <div className="absolute left-[calc(0.75rem*var(--spacing-scale))] top-1/2 transform -translate-y-1/2">
              <span className="emoji-icon text-[calc(1rem*var(--font-scale))] text-gray-400">🔍</span>
            </div>
            <input
              type="text"
              placeholder="Buscar…"
              value={searchTerm}
              onChange={(e) => onSearchChange(e.target.value)}
              className={cn(inputClass, "w-full pl-[calc(2.5rem*var(--spacing-scale))]")}
            />
          </div>

          {/* Acciones */}
          <div className="flex items-center justify-between">
            <div className="text-[calc(0.875rem*var(--font-scale))] text-gray-600 dark:text-gray-300">
              Mostrando {totalCount} resultados
            </div>

            <div className="flex items-center gap-2 relative">
              {/* Menú Print - Condicional (solo UI, lógica en el padre) */}
              {!hidePrintButton && onPrint && (
                <div className="relative">
                  <button
                    onClick={() => setShowPrintMenu((v) => !v)}
                    className={buttonClass}
                    aria-haspopup="menu"
                    aria-expanded={showPrintMenu}
                    title="Imprimir"
                  >
                    <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">🖨️</span>
                    Print ▾
                  </button>
                  {showPrintMenu && (
                    <div className={menuClass} role="menu">
                    {/* Checkbox incluir encabezado */}
                    {onToggleIncludeHeader && (
                      <>
                        <label className="flex items-center gap-2 px-3 py-2 hover:bg-[color:var(--muted)] rounded-lg cursor-pointer">
                          <input
                            type="checkbox"
                            checked={includeHeader}
                            onChange={(e) => onToggleIncludeHeader(e.target.checked)}
                            className="w-4 h-4 rounded"
                          />
                          <span>Incluir encabezado</span>
                        </label>
                        <hr className="my-1 border-[color:var(--border)]" />
                      </>
                    )}
                    <button
                      className={menuItemClass}
                      onClick={() => {
                        setShowPrintMenu(false);
                        onPrint("page");
                      }}
                    >
                      Imprimir <strong>página actual</strong>
                    </button>
                    <button
                      className={menuItemClass}
                      onClick={() => {
                        setShowPrintMenu(false);
                        onPrint("filtered");
                      }}
                    >
                      Imprimir <strong>todo el filtrado</strong>
                    </button>
                  </div>
                )}
                </div>
              )}

              {/* Menú Excel - Condicional */}
              {!hideExcelButton && (
                <div className="relative">
                  <button
                    onClick={() => setShowExcelMenu((v) => !v)}
                    className={secondaryButtonClass}
                    aria-haspopup="menu"
                    aria-expanded={showExcelMenu}
                    title="Exportar a Excel"
                  >
                    <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">🧾</span>
                    Excel ▾
                  </button>
                  {showExcelMenu && (
                    <div className={menuClass} role="menu">
                    <button
                      className={menuItemClass}
                      onClick={() => {
                        setShowExcelMenu(false);
                        exportExcel("page");
                      }}
                    >
                      Excel de <strong>página actual</strong>
                    </button>
                    <button
                      className={menuItemClass}
                      onClick={() => {
                        setShowExcelMenu(false);
                        exportExcel("filtered");
                      }}
                    >
                      Excel de <strong>todo el filtrado</strong>
                    </button>
                    <button
                      className={menuItemClass}
                      onClick={() => {
                        setShowExcelMenu(false);
                        exportExcel("all");
                      }}
                    >
                      Excel de <strong>todo</strong>
                    </button>
                  </div>
                )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* CSS de impresión: header más pequeño y ocultar controles */}
      <style jsx global>{`
        @media print {
          @page { margin: 12mm; }

          /* Ocultar elementos no imprimibles */
          .no-print {
            display: none !important;
          }

          /* Estilos para el header de impresión */
          #print-header {
            padding: 8px 10px !important;
            margin-bottom: 8px !important;
            box-shadow: none !important;
            border: 1px solid #ddd !important;
          }
          #print-header h1 { 
            font-size: 14px !important; 
            margin: 0 !important;
          }
          #print-header p { 
            font-size: 11px !important; 
            margin: 0 !important;
          }
        }
      `}</style>
    </>
  );
};

export default FilterReport;

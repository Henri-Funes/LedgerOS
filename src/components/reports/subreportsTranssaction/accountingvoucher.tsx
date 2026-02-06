// src/components/reports/subreportsTranssaction/accountingVoucher.tsx
"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/styles/stylesHome";
import FilterReport from "@/contexts/FilterReport";
import { BankMovement } from "@/server/transaction/accountingvoucher/types";
import { useAccountingVoucher } from "@/hooks/useAccountingVoucher";
import { useActivityLogger } from "@/hooks/useActivityTracker";
import ReceiptDetails from "./reciptdetails";
import {
  logMaxModalsReached,
  logOutOfRangeDates,
  logRangeFetchError,
  logServerDataLoaded,
  logServerRangeError,
  logSheetJsMissing,
} from '@/debug/componentsdebug/reports/subreportsTranssaction/accountingvoucherDebug';

type Scope = "page" | "filtered" | "all";

/**
 * Parsea una fecha en formato YYYY-MM-DD a un objeto Date sin problemas de timezone
 * Evita que JavaScript interprete la fecha como UTC y la ajuste a la zona horaria local
 * @param dateString Fecha en formato YYYY-MM-DD
 * @returns Date object con la fecha correcta en hora local
 */
const parseLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

const AccountingVoucher: React.FC = () => {
  // Hook que carga TODOS los datos de una vez
  const { allData, loading, error, totalFromServer, refresh } = useAccountingVoucher();
  const { trackComprobante } = useActivityLogger();
  const [version] = useState("v4.0 - Paginación Frontend (Todos los datos)");

  // Paginación LOCAL en frontend
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 25;

  // Estado de búsqueda local
  const [searchTerm, setSearchTerm] = useState("");

  // Estados para filtros de fecha
  const [fechaDesde, setFechaDesde] = useState("");
  const [fechaHasta, setFechaHasta] = useState("");
  const [dataWithDateFilter, setDataWithDateFilter] = useState<BankMovement[]>([]);
  const [loadingDateFilter, setLoadingDateFilter] = useState(false);

  // Estado para múltiples modales (máximo 5)
  const [openModals, setOpenModals] = useState<Array<{
    id: number;
    movementId: number;
    isMinimized: boolean;
  }>>([]);

  const handleRowClick = (movementId: number) => {
    // Buscar el movimiento para obtener su número
    const movement = allData.find(m => m.id === movementId);
    
    // Registrar actividad
    if (movement) {
      trackComprobante(movement.numero || `Comprobante #${movementId}`);
    }
    
    // Verificar si el modal ya está abierto
    const existingModal = openModals.find(m => m.movementId === movementId);
    if (existingModal) {
      // Si ya existe, restaurarlo (desmininizarlo)
      setOpenModals(prev => 
        prev.map(m => m.movementId === movementId ? { ...m, isMinimized: false } : m)
      );
      return;
    }

    // Si hay 5 modales, mostrar advertencia y cerrar el más antiguo
    if (openModals.length >= 5) {
      // Opcional: mostrar notificación
  logMaxModalsReached();
      setOpenModals(prev => prev.slice(1));
    }

    // Agregar nuevo modal
    const newModal = {
      id: Date.now(),
      movementId,
      isMinimized: false,
    };
    setOpenModals(prev => [...prev, newModal]);
  };

  const handleCloseModal = (modalId: number) => {
    setOpenModals(prev => prev.filter(m => m.id !== modalId));
  };

  const handleMinimizeModal = (modalId: number, isMinimized: boolean) => {
    setOpenModals(prev =>
      prev.map(m => m.id === modalId ? { ...m, isMinimized } : m)
    );
  };

  // Debounce para filtros de fecha (evitar que se trabe al escribir)
  const [debouncedFechaDesde, setDebouncedFechaDesde] = useState("");
  const [debouncedFechaHasta, setDebouncedFechaHasta] = useState("");

  // Efecto de debounce para fechaDesde
  useEffect(() => {
    const timer = setTimeout(() => {
      // Solo aplicar si está vacío o tiene formato completo (YYYY-MM-DD = 10 caracteres)
      if (fechaDesde === "" || fechaDesde.length === 10) {
        setDebouncedFechaDesde(fechaDesde);
      }
    }, 500); // 500ms de delay

    return () => clearTimeout(timer);
  }, [fechaDesde]);

  // Efecto de debounce para fechaHasta
  useEffect(() => {
    const timer = setTimeout(() => {
      // Solo aplicar si está vacío o tiene formato completo (YYYY-MM-DD = 10 caracteres)
      if (fechaHasta === "" || fechaHasta.length === 10) {
        setDebouncedFechaHasta(fechaHasta);
      }
    }, 500); // 500ms de delay

    return () => clearTimeout(timer);
  }, [fechaHasta]);

  // Función para verificar si una fecha está en el rango de los datos cargados
  const isDateOutOfRange = React.useCallback((desde: string, hasta: string): boolean => {
    if (allData.length === 0) return false;
    
    const fechas = allData.map(r => r.fecha).sort();
    const minFecha = fechas[0];
    const maxFecha = fechas[fechas.length - 1];
    
    return desde < minFecha || hasta > maxFecha;
  }, [allData]);

  // Función para consultar al servidor con rango de fechas
  const fetchByDateRange = React.useCallback(async (desde: string, hasta: string) => {
    setLoadingDateFilter(true);
    try {
      const response = await fetch(
        `/api/v1/transactions/accountingvoucher?desde=${desde}&hasta=${hasta}`
      );
      const result = await response.json();
      
      if (result.success) {
        setDataWithDateFilter(result.data);
        logServerDataLoaded(result.data.length);
      } else {
        logServerRangeError(result.error);
      }
    } catch (error: unknown) {
      logRangeFetchError(error);
    } finally {
      setLoadingDateFilter(false);
    }
  }, []);

  // Efecto para aplicar filtros de fecha
  useEffect(() => {
    const applyDateFilter = async () => {
      // Si ambos están vacíos, mostrar todos los datos
      if (!debouncedFechaDesde && !debouncedFechaHasta) {
        setDataWithDateFilter(allData);
        return;
      }

      // Si solo uno está lleno, no hacer nada (esperar a que ambos estén completos)
      if ((debouncedFechaDesde && !debouncedFechaHasta) || (!debouncedFechaDesde && debouncedFechaHasta)) {
        // Opcional: podrías mostrar un mensaje de advertencia aquí
        return;
      }

      // Validar formato completo YYYY-MM-DD
      const isValidDate = (d: string) => /^\d{4}-\d{2}-\d{2}$/.test(d);
      if (!isValidDate(debouncedFechaDesde) || !isValidDate(debouncedFechaHasta)) {
        // No hacer nada si alguna fecha no está completa
        return;
      }

      const desde = debouncedFechaDesde;
      const hasta = debouncedFechaHasta;

      // Verificar si las fechas están fuera del rango de datos cargados
      if (allData.length > 0 && isDateOutOfRange(desde, hasta)) {
        logOutOfRangeDates();
        await fetchByDateRange(desde, hasta);
      } else {
        // Filtrar en memoria
        const filtered = allData.filter((r) => {
          const fecha = r.fecha;
          return fecha >= desde && fecha <= hasta;
        });
        setDataWithDateFilter(filtered);
      }
    };

    applyDateFilter();
  }, [debouncedFechaDesde, debouncedFechaHasta, allData, fetchByDateRange, isDateOutOfRange]);

  // Filtrado local sobre TODOS los datos
  const filteredData = React.useMemo(() => {
    const dataToFilter = dataWithDateFilter.length > 0 ? dataWithDateFilter : allData;
    const t = searchTerm.trim().toLowerCase();
    if (!t) return dataToFilter;
    return dataToFilter.filter((r) =>
      [
        r.numero,
        r.concepto,
        r.cuenta_banco_nombre,
        r.cuenta_banco_id,
        r.estado_label,
        r.tipo_label,
        r.fecha,
        r.referencia,
        r.titular,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(t))
    );
  }, [dataWithDateFilter, allData, searchTerm]);

  // Paginación LOCAL
  const totalPages = Math.max(1, Math.ceil(filteredData.length / itemsPerPage));
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const paginatedData = filteredData.slice(startIndex, endIndex);

  // Navegar a una página específica
  const goToPage = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  // Resetear página cuando cambia el filtro
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm]);

  // Generar array de números de página para mostrar
  const getPageNumbers = () => {
    const pages: (number | string)[] = [];
    const maxVisiblePages = 7; // Máximo de botones visibles

    if (totalPages <= maxVisiblePages) {
      // Si hay pocas páginas, mostrar todas
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Lógica para muchas páginas: 1, 2, 3, ..., 28, 29, 30
      if (currentPage <= 3) {
        // Al inicio: 1, 2, 3, 4, ..., última
        for (let i = 1; i <= 4; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      } else if (currentPage >= totalPages - 2) {
        // Al final: 1, ..., 27, 28, 29, 30
        pages.push(1);
        pages.push('...');
        for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i);
      } else {
        // En medio: 1, ..., 14, 15, 16, ..., 30
        pages.push(1);
        pages.push('...');
        for (let i = currentPage - 1; i <= currentPage + 1; i++) pages.push(i);
        pages.push('...');
        pages.push(totalPages);
      }
    }

    return pages;
  };

  // Export Excel
  const exportExcel = async (scope: Scope) => {
    let rows: BankMovement[];
    if (scope === "page") {
      rows = paginatedData; // Solo la página actual
    } else if (scope === "filtered") {
      rows = filteredData; // Todo el filtrado
    } else {
      rows = allData; // Todos los datos
    }

    const mod: unknown = await import("xlsx");
    const XLSX = (mod as Record<string, unknown>)?.default ?? mod;

    if (!XLSX || !(XLSX as Record<string, unknown>).utils) {
  logSheetJsMissing(mod);
      alert('No se pudo cargar la librería de Excel. Revisa la instalación de "xlsx".');
      return;
    }

    const XLSXTyped = XLSX as {
      utils: {
        json_to_sheet: (data: unknown[], opts?: Record<string, unknown>) => unknown;
        book_new: () => unknown;
        book_append_sheet: (wb: unknown, ws: unknown, name: string) => void;
      };
      write: (wb: unknown, opts: Record<string, unknown>) => ArrayBuffer;
    };

    const sheetRows = rows.map((r) => ({
      ID: r.id,
      NUMERO: r.numero,
      TIPO: r.tipo_label,
      FECHA: r.fecha,
      CONCEPTO: r.concepto,
      ESTADO: r.estado_label,
      REFERENCIA: r.referencia,
      TITULAR: r.titular,
      NUM_CHEQUE: r.numero_cheque,
      CUENTA_ID: r.cuenta_banco_id,
      CUENTA_NOMBRE: r.cuenta_banco_nombre,
      MONEDA: r.moneda,
    }));

    const ws = XLSXTyped.utils.json_to_sheet(sheetRows, {
      header: [
        "ID",
        "NUMERO",
        "TIPO",
        "FECHA",
        "CONCEPTO",
        "ESTADO",
        "REFERENCIA",
        "TITULAR",
        "NUM_CHEQUE",
        "CUENTA_ID",
        "CUENTA_NOMBRE",
        "MONEDA",
      ],
    }) as Record<string, unknown>;

    ws["!cols"] = [
      { wch: 8 },   // ID
      { wch: 20 },  // NUMERO
      { wch: 10 },  // TIPO
      { wch: 12 },  // FECHA
      { wch: 50 },  // CONCEPTO
      { wch: 12 },  // ESTADO
      { wch: 15 },  // REFERENCIA
      { wch: 30 },  // TITULAR
      { wch: 15 },  // NUM_CHEQUE
      { wch: 18 },  // CUENTA_ID
      { wch: 25 },  // CUENTA_NOMBRE
      { wch: 8 },   // MONEDA
    ];

    const dateStr = new Date().toISOString().slice(0, 10);
    const scopeLabel =
      scope === "page"
        ? `pagina_${currentPage}`
        : scope === "filtered"
        ? "filtrado"
        : "completo";
    const filename = `Movimientos_Bancarios_${scopeLabel}_${dateStr}.xlsx`;

    const wb = XLSXTyped.utils.book_new();
    XLSXTyped.utils.book_append_sheet(wb, ws, "Movimientos");
    const wbout = XLSXTyped.write(wb, { bookType: "xlsx", type: "array" });

    const blob = new Blob([wbout], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Función de impresión removida - ahora se maneja en el modal individual

  const cardClass = cn(
    "rounded-2xl border shadow-sm transition-all",
    "border-[color:var(--border)] bg-[color:var(--surface)]"
  );

  const tableHeaderClass = cn(
    "px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider",
    "text-gray-600 dark:text-gray-300 border-b-2 border-[color:var(--border)]"
  );

  const tableCellClass = cn(
    "px-4 py-3 border-b border-[color:var(--border)]",
    "text-sm text-[color:var(--fg)]"
  );

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-[calc(1rem*var(--spacing-scale))] py-[calc(1.5rem*var(--spacing-scale))]">
          <div className={cn(cardClass, "p-12 text-center")}>
            <div
              className="animate-spin inline-block w-10 h-10 border-4 border-current border-t-transparent rounded-full text-blue-600"
              role="status"
              aria-label="Cargando"
            >
              <span className="sr-only">Cargando...</span>
            </div>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
              Cargando movimientos bancarios...
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error) {
    return (
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-[calc(1rem*var(--spacing-scale))] py-[calc(1.5rem*var(--spacing-scale))]">
          <div className={cn(cardClass, "p-12 text-center")}>
            <div className="text-red-600 dark:text-red-400 text-2xl mb-4">
              ⚠️ Error al cargar datos
            </div>
            <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium"
            >
              🔄 Recargar Página
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-[calc(1rem*var(--spacing-scale))] py-[calc(1.5rem*var(--spacing-scale))]">
          {/* Header con FilterReport - Sin botón de imprimir */}
          <div className="mb-4">
            <FilterReport
              title="Movimientos Bancarios (Comprobantes Contables)"
              version={version}
              totalCount={totalFromServer}
              totalLabel="movimientos totales"
              searchTerm={searchTerm}
              onSearchChange={(v) => setSearchTerm(v)}
              exportExcel={exportExcel}
              hidePrintButton={true}
              hideExcelButton={true}
            />
          </div>
          
          {/* Indicador de Modales Abiertos */}
          {openModals.length > 0 && (
            <div className="mb-4 flex justify-end">
              <div className="flex items-center gap-2 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg px-4 py-2">
                <span className="text-sm font-medium text-blue-700 dark:text-blue-300">
                  📄 {openModals.length} comprobante{openModals.length !== 1 ? 's' : ''} abierto{openModals.length !== 1 ? 's' : ''}
                </span>
                {openModals.filter(m => m.isMinimized).length > 0 && (
                  <span className="text-xs text-blue-600 dark:text-blue-400">
                    ({openModals.filter(m => m.isMinimized).length} minimizado{openModals.filter(m => m.isMinimized).length !== 1 ? 's' : ''})
                  </span>
                )}
              </div>
            </div>
          )}

          {/* Filtros de Fecha */}
          <div className={cn(cardClass, "mb-6 p-4")}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  📅 Desde
                </label>
                <input
                  type="date"
                  value={fechaDesde}
                  onChange={(e) => setFechaDesde(e.target.value)}
                  disabled={loadingDateFilter}
                  className="w-full px-3 py-2 border-2 border-[color:var(--border)] rounded-lg bg-[color:var(--surface)] text-[color:var(--fg)] focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex-1 min-w-[200px]">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  📅 Hasta
                </label>
                <input
                  type="date"
                  value={fechaHasta}
                  onChange={(e) => setFechaHasta(e.target.value)}
                  disabled={loadingDateFilter}
                  className="w-full px-3 py-2 border-2 border-[color:var(--border)] rounded-lg bg-[color:var(--surface)] text-[color:var(--fg)] focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setFechaDesde("");
                    setFechaHasta("");
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                  disabled={loadingDateFilter || loading}
                  className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Limpiar todos los filtros"
                >
                  🧹 Limpiar Filtros
                </button>
                <button
                  onClick={() => {
                    refresh();
                    setFechaDesde("");
                    setFechaHasta("");
                    setSearchTerm("");
                    setCurrentPage(1);
                  }}
                  disabled={loadingDateFilter || loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  title="Refrescar datos del servidor"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
                      Actualizando...
                    </>
                  ) : (
                    <>🔄 Refrescar</>
                  )}
                </button>
              </div>
            </div>
            {loadingDateFilter && (
              <div className="mt-3 flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400">
                <div className="animate-spin inline-block w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
                <span>Consultando fechas al servidor...</span>
              </div>
            )}
          </div>

          {/* Tabla de Movimientos - con más espacio arriba */}
          <div id="print-table" className={cn(cardClass, "mt-6 overflow-hidden")}>
            {filteredData.length === 0 ? (
              <div className="text-center py-16 text-gray-500">
                {allData.length === 0
                  ? "📭 No hay movimientos disponibles"
                  : "🔍 No se encontraron resultados para tu búsqueda."}
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-700">
                    <tr>
                      <th className={cn(tableHeaderClass, "text-white")}>Número</th>
                      <th className={cn(tableHeaderClass, "text-white")}>Tipo</th>
                      <th className={cn(tableHeaderClass, "text-white")}>Fecha del Comprobante</th>
                      <th className={cn(tableHeaderClass, "text-white")}>Concepto</th>
                      <th className={cn(tableHeaderClass, "text-white")}>Cuenta Banco</th>
                      <th className={cn(tableHeaderClass, "text-white")}>Moneda</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {paginatedData.map((r, i) => (
                      <tr
                        key={`${r.id}-${i}`}
                        onClick={() => handleRowClick(r.id)}
                        className={cn(
                          "hover:bg-gradient-to-r hover:from-blue-50 hover:to-indigo-50",
                          "dark:hover:from-blue-900/20 dark:hover:to-indigo-900/20",
                          "transition-all duration-200 cursor-pointer",
                          i % 2 === 0 ? "bg-white dark:bg-gray-900" : "bg-gray-50 dark:bg-gray-800/50"
                        )}
                        title="Click para ver detalles"
                      >
                        <td className={cn(tableCellClass, "font-mono text-sm font-bold text-blue-600 dark:text-blue-400")}>
                          {r.numero}
                        </td>
                        <td className={tableCellClass}>
                          <span
                            className={cn(
                              "inline-flex items-center justify-center px-4 py-1.5 rounded-lg text-xs font-bold shadow-sm",
                              r.tipo === "credit"
                                ? "bg-gradient-to-r from-green-400 to-emerald-500 text-white"
                                : "bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 text-purple-800 dark:text-purple-200"
                            )}
                          >
                            {r.tipo_label}
                          </span>
                        </td>
                        <td className={cn(tableCellClass, "font-semibold text-gray-800 dark:text-gray-200")}>
                          📅 {parseLocalDate(r.fecha).toLocaleDateString('es-ES', { 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </td>
                        <td className={cn(tableCellClass, "max-w-md")}>
                          <div 
                            className="truncate text-gray-700 dark:text-gray-300 font-medium" 
                            title={r.concepto}
                          >
                            {r.concepto}
                          </div>
                        </td>
                        <td className={tableCellClass}>
                          <div className="space-y-1.5">
                            <div className="font-bold text-sm text-indigo-600 dark:text-indigo-400 flex items-center gap-2">
                              🏦 {r.cuenta_banco_nombre}
                            </div>
                            <div className="font-mono text-xs text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded inline-block">
                              {r.cuenta_banco_id}
                            </div>
                          </div>
                        </td>
                        <td className={cn(tableCellClass, "text-center")}>
                          <span className="inline-flex items-center px-3 py-1.5 rounded-lg bg-gradient-to-r from-purple-100 to-pink-100 dark:from-purple-900/50 dark:to-pink-900/50 text-purple-800 dark:text-purple-200 font-bold text-sm shadow-sm">
                            💵 {r.moneda}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Paginación Frontend con números */}
          {totalPages > 1 && (
            <div className={cn(cardClass, "mt-4 p-6 bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-800 dark:to-blue-900/30")}>
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div className="flex items-center gap-2 flex-wrap">
                  {/* Botón Primera */}
                  <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm rounded-lg border-2 border-blue-300 dark:border-blue-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-100 dark:hover:bg-blue-800 transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
                    title="Primera página"
                  >
                    ⏮ Primera
                  </button>
                  
                  {/* Botón Anterior */}
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="px-4 py-2 text-sm rounded-lg border-2 border-blue-300 dark:border-blue-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-100 dark:hover:bg-blue-800 transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
                    title="Anterior"
                  >
                    ← Anterior
                  </button>

                  {/* Botones numerados */}
                  {getPageNumbers().map((pageNum, idx) => (
                    <React.Fragment key={idx}>
                      {pageNum === '...' ? (
                        <span className="px-2 text-gray-400 font-bold">...</span>
                      ) : (
                        <button
                          onClick={() => goToPage(pageNum as number)}
                          className={cn(
                            "px-4 py-2 text-sm rounded-lg border-2 transition-all duration-200 font-bold min-w-[44px] shadow-sm hover:shadow-md",
                            currentPage === pageNum
                              ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-blue-600 scale-110 shadow-lg"
                              : "border-blue-200 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-800 hover:border-blue-400 dark:hover:border-blue-600"
                          )}
                        >
                          {pageNum}
                        </button>
                      )}
                    </React.Fragment>
                  ))}

                  {/* Botón Siguiente */}
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm rounded-lg border-2 border-blue-300 dark:border-blue-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-100 dark:hover:bg-blue-800 transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
                    title="Siguiente"
                  >
                    Siguiente →
                  </button>

                  {/* Botón Última */}
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 text-sm rounded-lg border-2 border-blue-300 dark:border-blue-700 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-blue-100 dark:hover:bg-blue-800 transition-all duration-200 font-semibold shadow-sm hover:shadow-md"
                    title="Última página"
                  >
                    Última ⏭
                  </button>
                </div>

                <div className="text-sm font-semibold bg-white dark:bg-gray-800 px-4 py-2 rounded-lg shadow-sm border-2 border-blue-200 dark:border-blue-700">
                  <span className="text-blue-600 dark:text-blue-400">📊 Mostrando</span>{" "}
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">{startIndex + 1}-{Math.min(endIndex, filteredData.length)}</span>{" "}
                  <span className="text-gray-600 dark:text-gray-300">de</span>{" "}
                  <span className="text-indigo-600 dark:text-indigo-400 font-bold">{filteredData.length}</span>
                  {searchTerm && (
                    <span className="text-gray-500 dark:text-gray-400 text-xs ml-2">
                      (filtrados de {allData.length} totales)
                    </span>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Múltiples Modales de Detalles */}
  {openModals.map((modal) => (
        <ReceiptDetails
          key={modal.id}
          modalId={modal.id}
          movementId={modal.movementId}
          isOpen={true}
          isMinimized={modal.isMinimized}
          minimizedIndex={modal.isMinimized ? openModals.filter(m => m.isMinimized).indexOf(modal) : 0}
          onClose={() => handleCloseModal(modal.id)}
          onMinimize={(isMin) => handleMinimizeModal(modal.id, isMin)}
        />
      ))}
    </>
  );
};

export default AccountingVoucher;

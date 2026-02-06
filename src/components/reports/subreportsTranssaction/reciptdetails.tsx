// src/components/reports/subreportsTranssaction/reciptdetails.tsx
"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useReactToPrint } from "react-to-print";
import { cn } from "@/styles/stylesHome";
import type { BankMovementDetail, AccountingLine } from "@/server/transaction/accountingvoucher/detailTypes";
import { pdfMake } from "@/lib/pdf/pdfMakeConfig";
import { generateReceiptPDF } from "@/lib/pdf/generateReceiptPDF";

/**
 * Parsea una fecha en formato YYYY-MM-DD a un objeto Date sin problemas de timezone
 */
const parseLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

/**
 * Determina el tipo de comprobante basado en el prefijo del número
 * @param numero - Número del comprobante (ej: "IN-202509-00795" o "EG-202509-00123")
 * @returns "I" para Ingresos, "E" para Egresos
 */
const getReceiptType = (numero: string): string => {
  if (!numero) return "E"; // Por defecto Egreso
  const prefix = numero.substring(0, 2).toUpperCase();
  return prefix === "IN" ? "I" : "E";
};

interface ReceiptDetailsProps {
  modalId: number;
  movementId: number;
  isOpen: boolean;
  isMinimized: boolean;
  minimizedIndex: number;
  onClose: () => void;
  onMinimize: (isMinimized: boolean) => void;
}

const ReceiptDetails: React.FC<ReceiptDetailsProps> = ({
  modalId,
  movementId,
  isOpen,
  isMinimized: externalIsMinimized,
  minimizedIndex,
  onClose,
  onMinimize,
}) => {
  const [details, setDetails] = useState<BankMovementDetail | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [resizeStart, setResizeStart] = useState({ x: 0, y: 0, width: 0, height: 0 });
  const [viewMode, setViewMode] = useState<'classic' | 'modern'>('classic');

  const modalRef = useRef<HTMLDivElement>(null);
  const printRef = useRef<HTMLDivElement>(null);
  const isMinimized = externalIsMinimized;

  // Nueva función de impresión con PDFMake
  const handlePrintPDF = useCallback(() => {
    if (!details) {
      console.error('No hay datos del comprobante para imprimir');
      return;
    }

    console.log('🖨️ Generando PDF del comprobante...');
    
    try {
      const docDefinition = generateReceiptPDF(details);
      pdfMake.createPdf(docDefinition).print();
      console.log('✅ PDF generado correctamente');
    } catch (error) {
      console.error('❌ Error al generar PDF:', error);
    }
  }, [details]);

  // Configurar react-to-print (mantenido como fallback)
  const handlePrint = useReactToPrint({
    contentRef: printRef,
    documentTitle: `Comprobante-${details?.numero || movementId}`,
    pageStyle: `
      @page {
        size: letter portrait;
        margin: 0.5in;
      }
      @media print {
        body {
          -webkit-print-color-adjust: exact !important;
          print-color-adjust: exact !important;
        }
      }
    `,
    onBeforePrint: async () => {
      console.log('🖨️ Iniciando impresión del comprobante...');
      // Cambiar a vista clásica si estamos en moderna
      if (viewMode !== 'classic') {
        setViewMode('classic');
      }
    },
    onAfterPrint: async () => {
      console.log('✅ Impresión completada');
    },
  });


  // Inicializar en fullscreen cuando se abre
  useEffect(() => {
    if (isOpen && !isMinimized && typeof window !== 'undefined') {
      const fullWidth = window.innerWidth - 40;
      const fullHeight = window.innerHeight - 40;
      setSize({ width: fullWidth, height: fullHeight });
      setPosition({ x: 20, y: 20 });
    }
  }, [isOpen, modalId, isMinimized]);

  // Manejar dragging
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - dragStart.x;
      const deltaY = e.clientY - dragStart.y;

      const newX = Math.max(0, Math.min(window.innerWidth - 200, position.x + deltaX));
      const newY = Math.max(0, Math.min(window.innerHeight - 50, position.y + deltaY));

      setPosition({ x: newX, y: newY });
      setDragStart({ x: e.clientX, y: e.clientY });
    };

    const handleMouseUp = () => setIsDragging(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragStart, position]);

  // Manejar resizing
  useEffect(() => {
    if (!isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      const deltaX = e.clientX - resizeStart.x;
      const deltaY = e.clientY - resizeStart.y;

      const newWidth = Math.max(400, Math.min(window.innerWidth - 40, resizeStart.width + deltaX));
      const newHeight = Math.max(300, Math.min(window.innerHeight - 40, resizeStart.height + deltaY));

      setSize({ width: newWidth, height: newHeight });
    };

    const handleMouseUp = () => setIsResizing(false);

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isResizing, resizeStart]);

  const handleDragStart = (e: React.MouseEvent) => {
    if (isMinimized) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
  };

  const handleResizeStart = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
    setResizeStart({
      x: e.clientX,
      y: e.clientY,
      width: size.width,
      height: size.height,
    });
  };

  const toggleMinimize = () => {
    onMinimize(!isMinimized);
  };

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(`/api/v1/transactions/accountingvoucher/${movementId}`);
      const result = await response.json();

      if (result.success) {
        setDetails(result.data);
      } else {
        setError(result.error || "Error al cargar los detalles");
      }
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Error de conexión al cargar los detalles";
      setError(message);
    } finally {
      setLoading(false);
    }
  }, [movementId]);

  useEffect(() => {
    if (isOpen && movementId) {
      fetchDetails();
    }
  }, [isOpen, movementId, fetchDetails]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("es-HN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return parseLocalDate(dateString).toLocaleDateString("es-ES", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Datos para gráficos (vista moderna)
  const chartData = useMemo(() => {
    if (!details) return null;

    const total = details.totales.debe + details.totales.haber;
    const debePercent = total > 0 ? (details.totales.debe / total) * 100 : 50;
    const haberPercent = total > 0 ? (details.totales.haber / total) * 100 : 50;

    const cuentasConMonto = details.lineas.map((linea) => ({
      nombre: linea.nombre_cuenta,
      codigo: linea.codigo_cuenta,
      monto: Math.max(linea.debe, linea.haber),
      tipo: linea.debe > 0 ? "debe" : "haber",
    }));

    const topCuentas = [...cuentasConMonto]
      .sort((a, b) => b.monto - a.monto)
      .slice(0, 5);

    const maxMonto = Math.max(...topCuentas.map((c) => c.monto));

    return { debePercent, haberPercent, topCuentas, maxMonto };
  }, [details]);

  if (!isOpen) return null;

  const getMinimizedStyle = () => {
    if (!isMinimized) return {};

    const baseRight = 16;
    const baseBottom = 16;
    const width = 320;
    const gap = 8;

    return {
      width: `${width}px`,
      right: `${baseRight + (minimizedIndex * (width + gap))}px`,
      bottom: `${baseBottom}px`,
      left: 'auto',
      top: 'auto',
    };
  };

  return (
    <>
      {/* Backdrop */}
      {!isMinimized && (
        <div
          className="fixed inset-0 bg-black bg-opacity-30 transition-opacity z-40"
          onClick={onClose}
        />
      )}

      {/* Modal */}
      <div
        ref={modalRef}
        className={cn(
          "fixed bg-white dark:bg-gray-900 shadow-2xl transition-all duration-300",
          isMinimized ? "rounded-lg animate-in slide-in-from-bottom-4" : "rounded-2xl",
          (isDragging || isResizing) && "select-none transition-none",
          isDragging && "shadow-blue-500/50 ring-2 ring-blue-500",
          isResizing && "shadow-indigo-500/50 ring-2 ring-indigo-500"
        )}
        style={{
          ...(isMinimized
            ? getMinimizedStyle()
            : {
              left: `${position.x}px`,
              top: `${position.y}px`,
              width: `${size.width}px`,
              height: `${size.height}px`,
            }),
          zIndex: isMinimized ? 50 : 50 + modalId % 10,
        }}
      >
        {/* Header */}
        <div
          className={cn(
            "bg-gradient-to-r from-blue-600 to-indigo-600 dark:from-blue-700 dark:to-indigo-700 px-4 py-3 flex items-center justify-between",
            isMinimized ? "rounded-lg cursor-pointer hover:from-blue-700 hover:to-indigo-700" : "rounded-t-2xl cursor-move",
            isDragging && "cursor-grabbing"
          )}
          onMouseDown={handleDragStart}
          onClick={isMinimized ? toggleMinimize : undefined}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {isMinimized && (
              <div className="flex items-center justify-center w-6 h-6 bg-white/20 rounded-full text-xs font-bold">
                {minimizedIndex + 1}
              </div>
            )}
            <h2 className="text-sm font-medium text-white flex items-center gap-2 truncate">
              📄 {isMinimized ? (
                <span className="flex items-center gap-2">
                  <span className="font-semibold">#{details?.numero || movementId}</span>
                  {details && (
                    <>
                      <span className="text-xs opacity-75">•</span>
                      <span className="text-xs opacity-90 truncate">{details.concepto}</span>
                    </>
                  )}
                </span>
              ) : (
                'Detalles del Comprobante'
              )}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            {!isMinimized && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  toggleMinimize();
                }}
                className="text-white hover:bg-white/20 rounded p-1.5 transition-colors"
                title="Minimizar"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                </svg>
              </button>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onClose();
              }}
              className="text-white hover:bg-white/20 rounded p-1.5 transition-colors"
              title="Cerrar"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        {!isMinimized && (
          <>
            {/* Barra de control */}
            <div className="px-6 py-3 border-b border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex items-center justify-between print:hidden">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Vista:</span>
                  <button
                    onClick={() => setViewMode('classic')}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                      viewMode === 'classic'
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                        : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                    )}
                  >
                    📄 Clásica
                  </button>
                  <button
                    onClick={() => setViewMode('modern')}
                    className={cn(
                      "px-3 py-1.5 text-xs font-medium rounded-lg transition-all",
                      viewMode === 'modern'
                        ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md"
                        : "bg-white dark:bg-gray-700 text-gray-600 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-600"
                    )}
                  >
                    ✨ Moderna
                  </button>
                </div>
              </div>

              {/* Botón de imprimir - Usa PDFMake */}
              <button
                onClick={handlePrintPDF}
                className="px-4 py-1.5 bg-green-600 hover:bg-green-700 text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-2 shadow-md hover:shadow-lg"
                title="Imprimir comprobante con PDFMake"
              >
                🖨️ Imprimir
              </button>
            </div>



            <div
              className="px-6 py-4 overflow-y-auto"
              style={{ height: `calc(${size.height}px - 180px)` }}
            >
              {loading && (
                <div className="flex flex-col items-center justify-center py-8">
                  <div className="animate-spin inline-block w-10 h-10 border-4 border-current border-t-transparent rounded-full text-blue-600"></div>
                  <p className="mt-3 text-sm text-gray-600 dark:text-gray-400">
                    Cargando detalles...
                  </p>
                </div>
              )}

              {error && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg p-4 text-center">
                  <div className="text-red-600 dark:text-red-400 text-base mb-1">⚠️ Error</div>
                  <p className="text-sm text-red-700 dark:text-red-300">{error}</p>
                </div>
              )}

              {details && (
                <>
                  {/* Vista Clásica */}
                  {viewMode === 'classic' && (
                    <div
                      ref={printRef}
                      id={`print-receipt-${modalId}`}
                      className="bg-white text-black mx-auto relative print-container"
                      style={{
                        width: '100%',
                        maxWidth: '800px',
                        minHeight: 'auto',
                        padding: '1.5rem',
                        paddingBottom: '1.5rem',
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                    >
                      {/* Contenido principal (crece para empujar el footer abajo) */}
                      <div style={{ flex: '1 1 auto' }}>
                        {/* Encabezado */}
                        <div className="border-2 border-black mb-4 shadow-lg">
                        <div className="relative text-center py-3 border-b-2 border-black bg-gradient-to-b from-gray-50 to-white">
                          {/* Letra E o I en la esquina superior derecha */}
                          <div className="absolute top-3 right-4">
                            <span className="font-bold text-2xl text-gray-900">{getReceiptType(details.numero)}</span>
                          </div>
                          
                          <h1 className="text-lg font-light tracking-wide uppercase mb-1 text-gray-900" style={{ fontFamily: 'Georgia, serif' }}>
                            {process.env.NEXT_PUBLIC_COMPANY_NAME || "Your Company Name"}
                          </h1>
                          <p className="text-xs font-semibold tracking-wider uppercase text-gray-900 mb-2">
                            Comprobante Contable No.
                          </p>
                          <div className="flex items-center justify-center">
                            <span className="font-mono text-base tracking-wide font-semibold text-gray-900">{details.numero}</span>
                          </div>
                        </div>

                        <div className="bg-white border-b-2 border-black">
                          <div className="p-3 bg-gray-50">
                            <div className="flex justify-center items-center gap-6 text-xs font-light">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900">Página</span>
                                <span className="font-mono text-gray-900">1</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900">Fecha de impresión:</span>
                                <span className="font-mono text-gray-900">{new Date().toLocaleDateString('es-HN')}</span>
                              </div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-gray-900">Hora</span>
                                <span className="font-mono text-gray-900">{new Date().toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' })}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="p-2 bg-gray-50">
                          <div className="text-xs font-light">
                            <span className="font-semibold text-gray-900">FECHA COMPROBANTE:</span>{' '}
                            <span className="font-mono tracking-wide text-gray-900">{details.fecha}</span>
                          </div>
                        </div>
                      </div>

                      {/* Tabla de Cuentas */}
                      <div className="shadow-md mb-4">
                        <table className="w-full border-2 border-black text-black">
                          <thead>
                            <tr className="border-b-2 border-black bg-gradient-to-b from-gray-100 to-gray-50">
                              <th className="border-r-2 border-black px-2 py-2 text-left text-xs font-bold uppercase tracking-wider text-gray-900">
                                Cuenta Contable
                              </th>
                              <th className="border-r-2 border-black px-2 py-2 text-left text-xs font-bold uppercase tracking-wider text-gray-900">
                                Concepto
                              </th>
                              <th className="border-r-2 border-black px-2 py-2 text-right text-xs font-bold uppercase tracking-wider text-gray-900">
                                Debe
                              </th>
                              <th className="px-2 py-2 text-right text-xs font-bold uppercase tracking-wider text-gray-900">
                                Haber
                              </th>
                            </tr>
                          </thead>
                          <tbody>
                            {details.lineas.map((linea: AccountingLine, idx: number) => (
                              <tr
                                key={idx}
                                className={cn(
                                  "border-b border-black transition-colors",
                                  idx % 2 === 0 ? "bg-white" : "bg-gray-50/50"
                                )}
                              >
                                <td className="border-r-2 border-black px-2 py-2 text-xs align-top">
                                  <div className="font-mono font-bold text-sm text-gray-900">{linea.codigo_cuenta}</div>
                                  <div className="text-xs font-normal text-gray-800 mt-0.5 leading-tight">{linea.nombre_cuenta}</div>
                                </td>
                                <td className="border-r-2 border-black px-2 py-2 text-xs align-top font-normal text-gray-900">
                                  {linea.descripcion || details.concepto}
                                </td>
                                <td className="border-r-2 border-black px-2 py-2 text-right text-xs align-top">
                                  {linea.debe > 0 ? (
                                    <span className="font-mono font-semibold text-gray-900">{formatCurrency(linea.debe)}</span>
                                  ) : (
                                    <span className="text-gray-400">-</span>
                                  )}
                                </td>
                                <td className="px-2 py-2 text-right text-xs align-top">
                                  {linea.haber > 0 ? (
                                    <span className="font-mono font-semibold text-gray-900">{formatCurrency(linea.haber)}</span>
                                  ) : (
                                    <span className="text-gray-400">-</span>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      {/* Fin del contenido principal */}
                      </div>

                      {/* Footer con totales - siempre al final */}
                      <div
                        className="mt-auto border-2 border-black bg-white print-footer"
                        style={{ marginTop: 'auto' }}
                      >
                        <table className="w-full border-collapse">
                          <tbody>
                            <tr className="border-black">
                              <td className="border-r border-black px-3 py-3" style={{ width: '60%' }}>
                                <div className="font-bold text-xs text-gray-900 mb-3">TOTALES...</div>

                                <div className="grid grid-cols-3 gap-4 mt-2 text-xs">
                                  <div className="text-center">
                                    <div className="border-t border-black pt-1 font-normal text-gray-800">
                                      Hecho por.
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="border-t border-black pt-1 font-normal text-gray-800">
                                      Revisado
                                    </div>
                                  </div>
                                  <div className="text-center">
                                    <div className="border-t border-black pt-1 font-normal text-gray-800">
                                      Autorizado
                                    </div>
                                  </div>
                                </div>
                              </td>

                              <td className="px-3 py-3" style={{ width: '40%' }}>
                                <div className="space-y-0">
                                  <div className="flex items-center justify-end border-b border-gray-300 pb-2 mb-2">
                                    <span className="text-xs font-semibold text-gray-700 mr-4">DEBE:</span>
                                    <span className="font-mono font-bold text-sm text-gray-900">
                                      {formatCurrency(details.totales.debe)}
                                    </span>
                                  </div>
                                  <div className="flex items-center justify-end">
                                    <span className="text-xs font-semibold text-gray-700 mr-4">HABER:</span>
                                    <span className="font-mono font-bold text-sm text-gray-900">
                                      {formatCurrency(details.totales.haber)}
                                    </span>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          </tbody>
                        </table>
                      </div>

                      {/* Información adicional */}
                      <div className="mt-4 pt-4 border-t-2 border-gray-300 text-xs text-gray-600 font-light print:hidden">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <span className="font-semibold">Cuenta Bancaria:</span>{' '}
                            <span className="font-mono">{details.cuenta_banco_id}</span> - {details.cuenta_banco_nombre}
                          </div>
                          <div className="text-right">
                            <span className="font-semibold">Moneda:</span>{' '}
                            <span className="font-mono font-bold">{details.moneda}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Vista Moderna */}
                  {viewMode === 'modern' && (
                    <div className="space-y-4">
                      {/* Información General */}
                      <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-3 border border-blue-200 dark:border-blue-800">
                          <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                            Número de Comprobante
                          </div>
                          <div className="text-lg font-semibold text-blue-600 dark:text-blue-400">
                            {details.numero}
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-3 border border-purple-200 dark:border-purple-800">
                          <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                            Tipo de Movimiento
                          </div>
                          <div className="text-base font-semibold text-purple-600 dark:text-purple-400">
                            {details.tipo}
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20 rounded-lg p-3 border border-green-200 dark:border-green-800">
                          <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                            Fecha
                          </div>
                          <div className="text-base font-semibold text-green-600 dark:text-green-400">
                            {formatDate(details.fecha)}
                          </div>
                        </div>

                        <div className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-900/20 dark:to-amber-900/20 rounded-lg p-3 border border-orange-200 dark:border-orange-800">
                          <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                            Moneda
                          </div>
                          <div className="text-base font-semibold text-orange-600 dark:text-orange-400">
                            {details.moneda}
                          </div>
                        </div>
                      </div>

                      {/* Concepto */}
                      <div className="bg-gray-50 dark:bg-gray-800/50 rounded-lg p-3 border border-gray-200 dark:border-gray-700">
                        <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                          Concepto
                        </div>
                        <div className="text-gray-800 dark:text-gray-200 font-normal text-sm">
                          {details.concepto}
                        </div>
                      </div>

                      {/* Cuenta Banco */}
                      <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-3 border border-indigo-200 dark:border-indigo-800">
                        <div className="text-xs font-light text-gray-600 dark:text-gray-400 mb-1">
                          Cuenta Bancaria
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="text-base font-medium text-indigo-600 dark:text-indigo-400">
                            {details.cuenta_banco_nombre}
                          </div>
                          <div className="font-mono text-xs bg-white dark:bg-gray-800 px-2 py-1 rounded border border-indigo-300 dark:border-indigo-700">
                            {details.cuenta_banco_id}
                          </div>
                        </div>
                      </div>

                      {/* Detalle Contable */}
                      <div className="bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden">
                        <div className="bg-gradient-to-r from-slate-700 to-slate-600 px-4 py-2">
                          <h3 className="text-sm font-medium text-white">
                            📋 Detalle Contable
                          </h3>
                        </div>
                        <div className="overflow-x-auto">
                          <table className="w-full text-xs">
                            <thead className="bg-slate-100 dark:bg-slate-800 border-b border-gray-200 dark:border-gray-700">
                              <tr>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                                  Código
                                </th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                                  Cuenta
                                </th>
                                <th className="px-3 py-2 text-left font-medium text-gray-700 dark:text-gray-300">
                                  Descripción
                                </th>
                                <th className="px-3 py-2 text-right font-medium text-gray-700 dark:text-gray-300">
                                  Debe
                                </th>
                                <th className="px-3 py-2 text-right font-medium text-gray-700 dark:text-gray-300">
                                  Haber
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {details.lineas.map((linea: AccountingLine, idx: number) => (
                                <tr
                                  key={idx}
                                  className="border-b border-gray-100 dark:border-gray-700 hover:bg-slate-50 dark:hover:bg-slate-900/30 transition-colors"
                                >
                                  <td className="px-3 py-2 font-mono text-gray-600 dark:text-gray-400">
                                    {linea.codigo_cuenta}
                                  </td>
                                  <td className="px-3 py-2 font-normal text-gray-800 dark:text-gray-200">
                                    {linea.nombre_cuenta}
                                  </td>
                                  <td className="px-3 py-2 font-normal text-gray-600 dark:text-gray-400">
                                    {linea.descripcion}
                                  </td>
                                  <td className="px-3 py-2 text-right font-mono text-green-600 dark:text-green-400">
                                    {linea.debe > 0 ? formatCurrency(linea.debe) : '-'}
                                  </td>
                                  <td className="px-3 py-2 text-right font-mono text-red-600 dark:text-red-400">
                                    {linea.haber > 0 ? formatCurrency(linea.haber) : '-'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      {/* Totales */}
                      <div className="bg-gradient-to-r from-blue-100 to-indigo-100 dark:from-blue-900/30 dark:to-indigo-900/30 rounded-lg p-4 border border-blue-300 dark:border-blue-700">
                        <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-3">
                          💰 Totales
                        </h3>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center border border-green-300 dark:border-green-700">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Total Debe
                            </div>
                            <div className="text-lg font-semibold text-green-600 dark:text-green-400">
                              {formatCurrency(details.totales.debe)}
                            </div>
                          </div>
                          <div className="bg-white dark:bg-gray-800 rounded-lg p-3 text-center border border-red-300 dark:border-red-700">
                            <div className="text-xs text-gray-600 dark:text-gray-400 mb-1">
                              Total Haber
                            </div>
                            <div className="text-lg font-semibold text-red-600 dark:text-red-400">
                              {formatCurrency(details.totales.haber)}
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Análisis Visual */}
                      {chartData && (
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* Gráfico de Dona */}
                          <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg p-4 border border-purple-200 dark:border-purple-800">
                            <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-4 text-center">
                              📊 Distribución Contable
                            </h3>
                            <div className="flex items-center justify-center">
                              <div className="relative w-48 h-48">
                                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                                  <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="20" className="dark:stroke-gray-700" />
                                  <circle cx="50" cy="50" r="40" fill="none" stroke="#10b981" strokeWidth="20" strokeDasharray={`${(chartData.debePercent * 251.2) / 100} 251.2`} className="transition-all duration-500" />
                                  <circle cx="50" cy="50" r="40" fill="none" stroke="#ef4444" strokeWidth="20" strokeDasharray={`${(chartData.haberPercent * 251.2) / 100} 251.2`} strokeDashoffset={`${-(chartData.debePercent * 251.2) / 100}`} className="transition-all duration-500" />
                                </svg>
                                <div className="absolute inset-0 flex items-center justify-center">
                                  <div className="text-center">
                                    <div className="text-xl font-semibold text-gray-800 dark:text-gray-200">
                                      {chartData.debePercent.toFixed(0)}%
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">
                                      Debe
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                            <div className="mt-4 space-y-2">
                              <div className="flex items-center justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                  <span className="text-xs font-normal text-gray-700 dark:text-gray-300">Debe</span>
                                </div>
                                <span className="text-xs font-medium text-green-600 dark:text-green-400">
                                  {formatCurrency(details.totales.debe)}
                                </span>
                              </div>
                              <div className="flex items-center justify-between px-3 py-2 bg-white dark:bg-gray-800 rounded-lg">
                                <div className="flex items-center gap-2">
                                  <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                  <span className="text-xs font-normal text-gray-700 dark:text-gray-300">Haber</span>
                                </div>
                                <span className="text-xs font-medium text-red-600 dark:text-red-400">
                                  {formatCurrency(details.totales.haber)}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Gráfico de Barras */}
                          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 rounded-lg p-4 border border-blue-200 dark:border-blue-800">
                            <h3 className="text-sm font-medium text-gray-800 dark:text-gray-200 mb-4 text-center">
                              📈 Top 5 Cuentas por Monto
                            </h3>
                            <div className="space-y-3">
                              {chartData.topCuentas.map((cuenta, index) => {
                                const widthPercent = (cuenta.monto / chartData.maxMonto) * 100;
                                return (
                                  <div key={index} className="space-y-1">
                                    <div className="flex items-center justify-between text-xs">
                                      <span className="font-mono font-medium text-gray-700 dark:text-gray-300">
                                        {cuenta.codigo}
                                      </span>
                                      <span className="font-medium text-gray-600 dark:text-gray-400">
                                        {formatCurrency(cuenta.monto)}
                                      </span>
                                    </div>
                                    <div className="text-xs text-gray-600 dark:text-gray-400 truncate">
                                      {cuenta.nombre}
                                    </div>
                                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                                      <div
                                        className={cn(
                                          "h-full rounded-full transition-all duration-500",
                                          cuenta.tipo === "debe"
                                            ? "bg-gradient-to-r from-green-400 to-emerald-500"
                                            : "bg-gradient-to-r from-red-400 to-rose-500"
                                        )}
                                        style={{ width: `${widthPercent}%` }}
                                      ></div>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Footer */}
            <div className="bg-gray-50 dark:bg-gray-800 px-6 py-3 rounded-b-2xl border-t border-gray-200 dark:border-gray-700 print:hidden">
              <div className="flex justify-between items-center">
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Arrastra desde la barra superior para mover
                </div>
                <button
                  onClick={onClose}
                  className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium shadow-sm hover:shadow-md text-sm"
                >
                  Cerrar
                </button>
              </div>
            </div>

            {/* Resize Handle */}
            <div
              className="absolute bottom-0 right-0 w-8 h-8 cursor-nwse-resize group hover:bg-blue-500/20 rounded-tl-lg transition-colors flex items-center justify-center print:hidden"
              onMouseDown={handleResizeStart}
              title="Arrastra para redimensionar"
            >
              <svg
                className="w-4 h-4 text-gray-400 group-hover:text-blue-600 dark:text-gray-600 dark:group-hover:text-blue-400 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4" />
              </svg>
            </div>
          </>
        )}
      </div>

      {/* Estilos para impresión */}
      <style jsx global>{`
        @media print {
          /* Ocultar todo el body por defecto */
          body * {
            visibility: hidden !important;
          }

          /* Mostrar SOLO el contenido del comprobante */
          #print-receipt-${modalId},
          #print-receipt-${modalId} * {
            visibility: visible !important;
          }

          /* Configuración de página */
          @page {
            size: letter portrait;
            margin: 0.5in;
          }

          html, body {
            height: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          /* Posicionar el comprobante con flexbox para footer al final */
          #print-receipt-${modalId} {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            max-width: none !important;
            padding: 0 !important;
            display: flex !important;
            flex-direction: column !important;
            min-height: 100vh !important;
          }

          /* Contenido principal crece para empujar el footer abajo */
          #print-receipt-${modalId} > div:first-child {
            flex: 1 1 auto !important;
            display: flex !important;
            flex-direction: column !important;
          }

          /* Tabla de cuentas con saltos de página automáticos */
          #print-receipt-${modalId} table {
            page-break-inside: auto !important;
            width: 100% !important;
          }

          /* Encabezado de tabla se repite en cada página */
          #print-receipt-${modalId} table thead {
            display: table-header-group !important;
          }

          /* Evitar que las filas se corten entre páginas */
          #print-receipt-${modalId} table tbody tr {
            page-break-inside: avoid !important;
            page-break-after: auto !important;
          }

          /* Footer siempre al final de la página */
          #print-receipt-${modalId} .print-footer {
            margin-top: auto !important;
            page-break-inside: avoid !important;
            page-break-before: auto !important;
            flex-shrink: 0 !important;
          }

          /* Asegurar colores de fondo e impresión correcta */
          * {
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
            color-adjust: exact !important;
          }

          /* Evitar que el encabezado se repita (solo una vez) */
          #print-receipt-${modalId} > div:first-child > div:first-child {
            page-break-after: avoid !important;
          }
        }

        /* Estilos de pantalla para el contenedor */
        @media screen {
          .print-container {
            display: block !important;
          }
        }
      `}</style>
    </>
  );
};

export default ReceiptDetails;
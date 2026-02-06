"use client";

import React, { useState } from 'react';
import { cn } from '../styles/stylesHome';
import { logExcelGenerationError } from '@/debug/componentsdebug/generatorExelDebug';

interface AccountData {
  CUENTA: number;
  NOMBRECTA: string;
  TIPOCTA: string;
  CLASECTA: string;
  NIVELCTA: number;
}

interface Metadata {
  total_registros: number;
  columnas_procesadas: string[];
  campos_requeridos: string[];
  fecha_conversion: string;
  version: string;
}

interface ExcelGeneratorProps {
  data: AccountData[];
  metadata: Metadata;
  companyName?: string;
  isOpen: boolean;
  onClose: () => void;
}

const ExcelGenerator: React.FC<ExcelGeneratorProps> = ({
  data,
  metadata,
  companyName = process.env.COMPANY_NAME || "Your Company Name",
  isOpen,
  onClose
}) => {
  const [startPage, setStartPage] = useState(1);
  const [endPage, setEndPage] = useState(1);
  const [itemsPerPage] = useState(30);
  const [isGenerating, setIsGenerating] = useState(false);

  const totalPages = Math.ceil(data.length / itemsPerPage);

  const generateExcel = async () => {
    setIsGenerating(true);
    
    try {
      // Calcular el rango de datos a exportar
      const startIndex = (startPage - 1) * itemsPerPage;
      const endIndex = endPage * itemsPerPage;
      const exportData = data.slice(startIndex, endIndex);

      // Crear el contenido CSV (compatible con Excel)
      const headers = ['Cuenta', 'Nombre', 'Tipo', 'Clase', 'Nivel'];
      const csvContent = [
        // Encabezado de la empresa
        [companyName],
        [`Catálogo de Cuentas - ${metadata.version}`],
        [`Fecha: ${new Date().toLocaleDateString('es-ES')}`],
        [`Páginas: ${startPage} a ${endPage} de ${totalPages}`],
        [], // Línea vacía
        headers, // Encabezados de columnas
        // Datos
        ...exportData.map(account => [
          account.CUENTA.toString(),
          account.NOMBRECTA,
          account.TIPOCTA || '',
          account.CLASECTA || '',
          account.NIVELCTA.toString()
        ])
      ];

      // Convertir a CSV
      const csv = csvContent.map(row => 
        row.map(cell => {
          // Escapar comillas y envolver en comillas si contiene comas o saltos de línea
          const cellStr = String(cell || '');
          if (cellStr.includes(',') || cellStr.includes('\n') || cellStr.includes('"')) {
            return `"${cellStr.replace(/"/g, '""')}"`;
          }
          return cellStr;
        }).join(',')
      ).join('\n');

      // Crear y descargar el archivo
      const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      const url = URL.createObjectURL(blob);
      
      link.setAttribute('href', url);
      link.setAttribute('download', `catalogo_cuentas_paginas_${startPage}_${endPage}_${new Date().getTime()}.csv`);
      link.style.visibility = 'hidden';
      
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Cerrar el modal después de generar
      setTimeout(() => {
        onClose();
      }, 500);
      
    } catch (error) {
      logExcelGenerationError(error);
      alert('Error al generar el archivo Excel');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleStartPageChange = (value: number) => {
    const newStartPage = Math.max(1, Math.min(value, totalPages));
    setStartPage(newStartPage);
    if (newStartPage > endPage) {
      setEndPage(newStartPage);
    }
  };

  const handleEndPageChange = (value: number) => {
    const newEndPage = Math.max(startPage, Math.min(value, totalPages));
    setEndPage(newEndPage);
  };

  const getRecordCount = () => {
    const startIndex = (startPage - 1) * itemsPerPage;
    const endIndex = Math.min(endPage * itemsPerPage, data.length);
    return endIndex - startIndex;
  };

  // Estilos
  const overlayClass = cn(
    'fixed inset-0 bg-black bg-opacity-50 z-50',
    'flex items-center justify-center p-[calc(1rem*var(--spacing-scale))]'
  );

  const modalClass = cn(
    'bg-[color:var(--surface)] rounded-2xl shadow-xl',
    'w-full max-w-md max-h-[90vh] overflow-y-auto',
    'border border-[color:var(--border)]'
  );

  const inputClass = cn(
    'rounded-xl border transition-all w-full',
    'border-[color:var(--border)] bg-[color:var(--surface)]',
    'text-[color:var(--fg)] placeholder-gray-500',
    'px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-500)] focus:border-transparent'
  );

  const buttonClass = cn(
    'inline-flex items-center justify-center',
    'gap-[calc(0.5rem*var(--spacing-scale))]',
    'rounded-xl',
    'px-[calc(1.25rem*var(--spacing-scale))]',
    'py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'font-medium',
    'transition-all duration-200 ease-out will-change-transform',
    'hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'text-white shadow-sm',
    'bg-[color:var(--brand-500)]',
    'hover:bg-[color-mix(in oklch,var(--brand-500) 88%, black)]',
    'focus-visible:ring-[color:var(--brand-500)]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:transform-none'
  );

  const secondaryButtonClass = cn(
    'inline-flex items-center justify-center',
    'gap-[calc(0.5rem*var(--spacing-scale))]',
    'rounded-xl',
    'px-[calc(1.25rem*var(--spacing-scale))]',
    'py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'font-medium',
    'transition-all duration-200 ease-out',
    'border border-[color:var(--border)]',
    'bg-[color:var(--surface)] text-[color:var(--fg)]',
    'hover:bg-[color:var(--muted)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'focus-visible:ring-[color:var(--brand-500)]'
  );

  if (!isOpen) return null;

  return (
    <div className={overlayClass} onClick={onClose}>
      <div className={modalClass} onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="p-[calc(1.5rem*var(--spacing-scale))] border-b border-[color:var(--border)]">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-[calc(0.75rem*var(--spacing-scale))]">
              <span className="emoji-icon text-[calc(1.5rem*var(--font-scale))]">📊</span>
              <div>
                <h2 className="text-[calc(1.25rem*var(--font-scale))] font-semibold text-[color:var(--fg)]">
                  Exportar a Excel
                </h2>
                <p className="text-[calc(0.875rem*var(--font-scale))] text-gray-600 dark:text-gray-300">
                  Selecciona el rango de páginas a exportar
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-[calc(1.5rem*var(--font-scale))]"
              aria-label="Cerrar"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-[calc(1.5rem*var(--spacing-scale))] space-y-[calc(1rem*var(--spacing-scale))]">
          {/* Información del documento */}
          <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-[calc(1rem*var(--spacing-scale))]">
            <div className="grid grid-cols-2 gap-[calc(0.5rem*var(--spacing-scale))] text-[calc(0.875rem*var(--font-scale))]">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Total de registros:</span>
                <div className="font-medium">{data.length}</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Total de páginas:</span>
                <div className="font-medium">{totalPages}</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Registros por página:</span>
                <div className="font-medium">{itemsPerPage}</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Versión:</span>
                <div className="font-medium">{metadata.version}</div>
              </div>
            </div>
          </div>

          {/* Selección de páginas */}
          <div className="space-y-[calc(0.75rem*var(--spacing-scale))]">
            <label className="block text-[calc(0.875rem*var(--font-scale))] font-medium text-[color:var(--fg)]">
              Página inicial
            </label>
            <input
              type="number"
              min="1"
              max={totalPages}
              value={startPage}
              onChange={(e) => handleStartPageChange(parseInt(e.target.value) || 1)}
              className={inputClass}
            />
          </div>

          <div className="space-y-[calc(0.75rem*var(--spacing-scale))]">
            <label className="block text-[calc(0.875rem*var(--font-scale))] font-medium text-[color:var(--fg)]">
              Página final
            </label>
            <input
              type="number"
              min={startPage}
              max={totalPages}
              value={endPage}
              onChange={(e) => handleEndPageChange(parseInt(e.target.value) || startPage)}
              className={inputClass}
            />
          </div>

          {/* Resumen */}
          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-[calc(1rem*var(--spacing-scale))]">
            <div className="flex items-center gap-[calc(0.5rem*var(--spacing-scale))] text-blue-800 dark:text-blue-200">
              <span className="emoji-icon">ℹ️</span>
              <div>
                <div className="font-medium text-[calc(0.875rem*var(--font-scale))]">
                  Se exportarán {getRecordCount()} registros
                </div>
                <div className="text-[calc(0.75rem*var(--font-scale))] opacity-90">
                  Páginas {startPage} a {endPage} de {totalPages}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-[calc(1.5rem*var(--spacing-scale))] border-t border-[color:var(--border)] flex gap-[calc(0.75rem*var(--spacing-scale))]">
          <button
            onClick={onClose}
            className={secondaryButtonClass}
            disabled={isGenerating}
          >
            Cancelar
          </button>
          <button
            onClick={generateExcel}
            disabled={isGenerating}
            className={cn(buttonClass, 'flex-1')}
          >
            <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">
              {isGenerating ? '⏳' : '📊'}
            </span>
            {isGenerating ? 'Generando...' : 'Generar Excel'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ExcelGenerator;
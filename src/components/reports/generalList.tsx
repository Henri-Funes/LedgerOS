"use client";

import React from 'react';
import AccountsCatalog from '../reports/accountsCatalog';
import { useAccountsCatalog } from '@/hooks/useAccountsCatalog';

/**
 * Componente Lista General
 * 
 * Muestra el catálogo completo de cuentas con paginación del servidor
 * usando el hook useAccountsCatalog que obtiene los datos desde Findex
 * en bloques de 50 registros por página
 */
export default function ListaGeneral() {
  const { 
    data, 
    metadata, 
    loading, 
    error, 
    fetchPage, 
    source,
    currentPage,
    totalPages,
    totalRecords 
  } = useAccountsCatalog();

  // Estado de carga
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg mb-4 animate-pulse">
            <span className="text-3xl">📊</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Cargando Catálogo de Cuentas
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mb-3">
            Página {currentPage} de {totalPages || '...'}
          </p>
          
          <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
            <svg 
              className="animate-spin h-5 w-5" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-sm">Obteniendo registros del servidor...</span>
          </div>
        </div>
      </div>
    );
  }

  // Estado de error
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-4">
        <div className="max-w-lg w-full p-8 rounded-2xl bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 shadow-xl">
          <div className="text-center mb-6">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-100 dark:bg-red-900/40 mb-4">
              <span className="text-4xl">⚠️</span>
            </div>
            <h2 className="text-2xl font-bold text-red-800 dark:text-red-200 mb-2">
              Error al Cargar Catálogo
            </h2>
            <p className="text-red-700 dark:text-red-300 mb-4">{error}</p>
          </div>
          
          <div className="space-y-3">
            <button
              onClick={() => fetchPage(currentPage)}
              className="w-full rounded-xl px-5 py-3 bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors shadow-lg hover:shadow-xl"
            >
              🔄 Reintentar
            </button>
            
            <button
              onClick={() => window.location.href = '/dashboardHome'}
              className="w-full rounded-xl px-5 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              ← Volver al Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Estado sin datos (no debería pasar, pero por seguridad)
  if (!data || !metadata) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center text-gray-600 dark:text-gray-400">
          <div className="text-3xl mb-2">📭</div>
          <p>No hay datos disponibles</p>
          <button
            onClick={() => fetchPage(1)}
            className="mt-4 rounded-xl px-5 py-2 bg-blue-600 text-white hover:bg-blue-700 transition-colors"
          >
            Recargar
          </button>
        </div>
      </div>
    );
  }

  // Renderizar el catálogo con paginación del servidor
  return (
    <div>
      {/* Badge indicando la fuente de datos y estadísticas */}
      {source && (
        <div className="fixed top-20 right-4 z-50 no-print space-y-2">
          <div className={`
            px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg
            ${source === 'findex' 
              ? 'bg-green-100 dark:bg-green-900/40 text-green-800 dark:text-green-200 border border-green-300 dark:border-green-700' 
              : 'bg-yellow-100 dark:bg-yellow-900/40 text-yellow-800 dark:text-yellow-200 border border-yellow-300 dark:border-yellow-700'
            }
          `}>
            {source === 'findex' ? '🌐 Datos de Findex' : '📦 Datos Locales'}
          </div>
          <div className="px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-200 border border-blue-300 dark:border-blue-700">
            📄 Pág. {currentPage}/{totalPages}
          </div>
          <div className="px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg bg-purple-100 dark:bg-purple-900/40 text-purple-800 dark:text-purple-200 border border-purple-300 dark:border-purple-700">
            📊 {totalRecords} registros
          </div>
        </div>
      )}
      
      <AccountsCatalog 
        data={data} 
        metadata={metadata}
        onPageChange={fetchPage}
        currentServerPage={currentPage}
        isLoadingPage={loading}
        companyName={process.env.COMPANY_NAME || "Your Company Name"}
      />
    </div>
  );
}
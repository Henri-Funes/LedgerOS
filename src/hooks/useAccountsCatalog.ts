// src/hooks/useAccountsCatalog.ts
"use client";

import {
    logDataLoaded,
    logFetchError,
    logFetchPageEnd,
    logFetchPageStart,
    logResponseSummary,
} from '@/debug/hooks/useAccountsCatalogDebug';
import type { AccountData, AccountMetadata } from '@/types/accountTypes';
import { useCallback, useEffect, useState } from 'react';

interface UseAccountsCatalogReturn {
  /** Datos del catálogo de cuentas (página actual) */
  data: AccountData[] | null;
  /** Metadatos de la respuesta con info de paginación */
  metadata: AccountMetadata | null;
  /** Estado de carga */
  loading: boolean;
  /** Mensaje de error si ocurre */
  error: string | null;
  /** Función para cargar una página específica */
  fetchPage: (page: number) => Promise<void>;
  /** Indica si los datos provienen de Findex o del JSON fallback */
  source: 'findex' | 'json' | null;
  /** Página actual */
  currentPage: number;
  /** Total de páginas disponibles */
  totalPages: number;
  /** Total de registros */
  totalRecords: number;
}

/**
 * Hook para obtener el catálogo de cuentas con paginación del servidor
 * 
 * Características:
 * - Paginación del lado del servidor (50 registros por página)
 * - Carga bajo demanda (solo trae la página solicitada)
 * - Manejo de errores
 * - Indica la fuente de los datos (Findex o JSON)
 * 
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { data, loading, error, fetchPage, currentPage, totalPages } = useAccountsCatalog();
 *   
 *   if (loading) return <div>Cargando...</div>;
 *   if (error) return <div>Error: {error}</div>;
 *   
 *   return (
 *     <div>
 *       <p>Página {currentPage} de {totalPages}</p>
 *       <button onClick={() => fetchPage(currentPage + 1)}>Siguiente</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAccountsCatalog(initialPage: number = 1): UseAccountsCatalogReturn {
  const [data, setData] = useState<AccountData[] | null>(null);
  const [metadata, setMetadata] = useState<AccountMetadata | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(initialPage);

  /**
   * Función para obtener una página específica del catálogo
   */
  const fetchPage = useCallback(async (page: number = 1, perPage: number = 50) => {
  logFetchPageStart(page, perPage);
    setLoading(true);
    setError(null);

    try {
      const url = `/api/v1/listings?page=${page}&per_page=${perPage}`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store', // Siempre datos frescos
      });

      logResponseSummary({
        status: response.status,
        ok: response.ok,
        page,
      });

      if (!response.ok) {
        // Manejar errores HTTP
        if (response.status === 401) {
          throw new Error('No autenticado. Por favor inicia sesión.');
        }

        const errorData = await response.json().catch(() => ({ 
          error: 'Error desconocido' 
        }));
        
        throw new Error(errorData.error || `Error HTTP: ${response.status}`);
      }

      const apiResponse = await response.json();

      // Validar estructura de respuesta
      if (!apiResponse.data || !apiResponse.metadata) {
        throw new Error('Respuesta de API inválida');
      }

      logDataLoaded({
        cuentasEnPagina: apiResponse.data.length,
        page: apiResponse.metadata.current_page,
        totalPages: apiResponse.metadata.total_pages,
        totalRecords: apiResponse.metadata.total_registros,
        source: apiResponse.metadata.source,
      });

      setData(apiResponse.data);
      setMetadata(apiResponse.metadata);
      setCurrentPage(page);
      setError(null);

    } catch (error: unknown) {
      logFetchError(error);
      
      const errorMessage = error instanceof Error 
        ? error.message 
        : 'Error desconocido al cargar el catálogo';
      
      setError(errorMessage);
      setData(null);
      setMetadata(null);

    } finally {
      setLoading(false);
      logFetchPageEnd();
    }
  }, []);

  // Cargar automáticamente la primera página al montar
  useEffect(() => {
    fetchPage(initialPage);
  }, []);

  return {
    data,
    metadata,
    loading,
    error,
    fetchPage,
    source: metadata?.source || null,
    currentPage,
    totalPages: metadata?.total_pages || 0,
    totalRecords: metadata?.total_registros || 0,
  };
}

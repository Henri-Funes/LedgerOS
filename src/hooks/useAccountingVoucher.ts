// src/hooks/useAccountingVoucher.ts
"use client";

import { useState, useEffect } from "react";
import { BankMovement } from "@/server/transaction/accountingvoucher/types";
import {
  logLoadError,
  logLoadStart,
  logLoadSummary,
  logRefresh,
} from '@/debug/hooks/useAccountingVoucherDebug';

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

interface UseAccountingVoucherResult {
  allData: BankMovement[];  // TODOS los datos cargados
  loading: boolean;
  error: string | null;
  totalFromServer: number;
  refresh: () => void; // Función para refrescar los datos
}

/**
 * Hook para cargar TODOS los movimientos bancarios de una vez
 * La paginación se hace en el frontend
 */
export function useAccountingVoucher(): UseAccountingVoucherResult {
  const [allData, setAllData] = useState<BankMovement[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalFromServer, setTotalFromServer] = useState(0);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
  logLoadStart();
        setLoading(true);
        setError(null);

        // Traer TODOS los datos de una vez (máximo 1000)
        const response = await fetch(
          `/api/v1/transactions/accountingvoucher?page=1&per_page=1000`
        );

        if (!response.ok) {
          if (response.status === 401) {
            throw new Error("No autenticado. Por favor inicie sesión.");
          }
          throw new Error(`Error HTTP: ${response.status}`);
        }

        const result = await response.json();

        if (result.success) {
          // Ordenar por fecha (más recientes primero)
          const sortedData = (result.data || []).sort(
            (a: BankMovement, b: BankMovement) => {
              return parseLocalDate(b.fecha).getTime() - parseLocalDate(a.fecha).getTime();
            }
          );

          setAllData(sortedData);
          setTotalFromServer(result.pagination?.total || sortedData.length);
          
          logLoadSummary({
            loaded: sortedData.length,
            total: result.pagination?.total || sortedData.length,
          });
        } else {
          throw new Error(result.error || "Error al cargar datos");
        }
      } catch (error: unknown) {
  logLoadError(error);
        const message = error instanceof Error ? error.message : "Error desconocido al cargar datos";
        setError(message);
        setAllData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchAllData();
  }, [refreshTrigger]);

  const refresh = () => {
  logRefresh();
    setRefreshTrigger(prev => prev + 1);
  };

  return {
    allData,
    loading,
    error,
    totalFromServer,
    refresh,
  };
}

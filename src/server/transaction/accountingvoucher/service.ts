// src/server/transaction/accountingvoucher/service.ts

import { getAuthToken } from "@/server/auth";
import {
  BankMovementFindex,
  BankMovement,
  FindexPaginatedResponse,
  FindexPagination,
} from "./types";
import {
  BankMovementDetail,
  FindexDetailResponse,
} from "./detailTypes";
import {
  logDetailsError,
  logDetailsFetchUrl,
  logDetailsHttpError,
  logDetailsRequest,
  logDetailsResponse,
  logDetailsTokenMissing,
  logDetailsTokenObtained,
  logMovementsError,
  logMovementsFetchUrl,
  logMovementsHttpError,
  logMovementsPageSummary,
  logMovementsRequestMessage,
  logMovementsResponse,
  logMovementsTokenMissing,
  logMovementsTokenObtained,
} from '@/debug/serverdebug/transaction/accountingvoucher/serviceDebug';
import { FINDEX_API_URL, BUSINESS_ID } from '@/config';

/**
 * Obtiene movimientos bancarios paginados desde Findex
 * @param page Número de página (1-based)
 * @param perPage Registros por página (default: 25)
 * @param desde Fecha inicio (formato YYYY-MM-DD, opcional)
 * @param hasta Fecha fin (formato YYYY-MM-DD, opcional)
 */
export async function fetchBankMovements(
  page: number = 1,
  perPage: number = 25,
  desde?: string,
  hasta?: string
): Promise<{ data: BankMovement[]; pagination: FindexPagination }> {
  try {
    const logMsg = desde && hasta
      ? `🔍 [Bank Movements] Página ${page} (${perPage} registros) - Desde: ${desde}, Hasta: ${hasta}`
      : `🔍 [Bank Movements] Obteniendo página ${page} (${perPage} registros por página)...`;
  logMovementsRequestMessage(logMsg);
    
    // Obtener token de autenticación
    const token = await getAuthToken();

    if (!token) {
      logMovementsTokenMissing();
      throw new Error("No autenticado. Por favor inicie sesión.");
    }

    logMovementsTokenObtained();

    // Construir URL con paginación y filtros de fecha
    let url = `${FINDEX_API_URL}/api/movimientos-bancarios?business_id=${BUSINESS_ID}&page=${page}&per_page=${perPage}`;
    
    if (desde) {
      url += `&desde=${desde}`;
    }
    if (hasta) {
      url += `&hasta=${hasta}`;
    }
    
  logMovementsFetchUrl(url);

    // Hacer petición a Findex
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Sin detalles");
      logMovementsHttpError({
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      throw new Error(
        `Error al obtener movimientos: ${response.status} ${response.statusText}`
      );
    }

    const findexData = (await response.json()) as FindexPaginatedResponse;

    logMovementsResponse({
      success: findexData.success,
      dataLength: findexData.data?.length || 0,
      pagination: findexData.pagination,
    });

    if (!findexData.success || !findexData.data) {
      throw new Error(
        findexData.message || "La API no devolvió datos válidos"
      );
    }

    // Transformar datos de Findex a formato frontend
    const transformedData = transformBankMovements(findexData.data);

    logMovementsPageSummary({
      page,
      totalPages: findexData.pagination.total_pages,
      records: transformedData.length,
      total: findexData.pagination.total,
    });

    return {
      data: transformedData,
      pagination: findexData.pagination,
    };
  } catch (error) {
    logMovementsError(error);
    throw error;
  }
}

/**
 * Transforma movimientos de Findex a formato frontend
 */
function transformBankMovements(
  findexMovements: BankMovementFindex[]
): BankMovement[] {
  return findexMovements.map((movement) => ({
    id: movement.id,
    numero: movement.numero,
    tipo: movement.tipo,
    tipo_label: getTipoLabel(movement.tipo),
    fecha: movement.fecha,
    concepto: movement.concepto,
    estado: movement.estado,
    estado_label: formatEstado(movement.estado),
    referencia: movement.referencia || "N/A",
    titular: movement.titular || "N/A",
    numero_cheque: movement.numero_cheque || "N/A",
    cuenta_banco_id: movement.cuenta_banco_id,
    cuenta_banco_nombre: movement.cuenta_banco_nombre,
    moneda: movement.moneda,
  }));
}

/**
 * Obtiene etiqueta legible del tipo de movimiento
 */
function getTipoLabel(tipo: string): string {
  const tipos: Record<string, string> = {
    "Transferencias bancarias salida": "Transferencia Salida",
    "Transferencias bancarias entrada": "Transferencia Entrada",
    "Remesas": "Remesa",
    "Cheques": "Cheque",
    "Depositos": "Depósito",
    "Retiros": "Retiro",
  };
  return tipos[tipo] || tipo;
}

/**
 * Formatea el estado para mostrar en español
 */
function formatEstado(estado: string): string {
  const estados: Record<string, string> = {
    aprobado: "✅ Aprobado",
    pendiente: "⏳ Pendiente",
    rechazado: "❌ Rechazado",
  };
  return estados[estado] || estado;
}

/**
 * Obtiene los detalles de un movimiento bancario específico
 * @param id ID del movimiento bancario
 */
export async function fetchBankMovementDetails(
  id: number
): Promise<BankMovementDetail> {
  try {
    logDetailsRequest(id);
    
    // Obtener token de autenticación
    const token = await getAuthToken();

    if (!token) {
      logDetailsTokenMissing();
      throw new Error("No autenticado. Por favor inicie sesión.");
    }

    logDetailsTokenObtained();

    // Construir URL para detalles
    const url = `${FINDEX_API_URL}/api/movimientos-bancarios/${id}?business_id=${BUSINESS_ID}`;
    
  logDetailsFetchUrl(url);

    // Hacer petición a Findex
    const response = await fetch(url, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      cache: "no-store",
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => "Sin detalles");
      logDetailsHttpError({
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      throw new Error(
        `Error al obtener detalles del movimiento: ${response.status} ${response.statusText}`
      );
    }

    const findexData = (await response.json()) as FindexDetailResponse;

    logDetailsResponse({
      success: findexData.success,
      movimiento: findexData.data?.numero,
      lineas: findexData.data?.lineas?.length || 0,
    });

    if (!findexData.success || !findexData.data) {
      throw new Error(
        findexData.message || "La API no devolvió datos válidos"
      );
    }

    return findexData.data;
  } catch (error) {
    logDetailsError(error);
    throw error;
  }
}

// src/server/transaction/accountingvoucher/types.ts

/**
 * Tipos para el sistema de movimientos bancarios (comprobantes contables)
 */

/**
 * Movimiento bancario individual de Findex
 */
export interface BankMovementFindex {
  id: number;
  numero: string;                    // Ej: "EG-282586-00132"
  tipo: string;                      // Ej: "Transferencias bancarias salida", "Remesas"
  fecha: string;                     // Formato: "YYYY-MM-DD"
  concepto: string;                  // Descripción del movimiento
  estado: "aprobado" | "pendiente" | "rechazado";
  referencia: string | null;
  titular: string | null;
  numero_cheque: string | null;
  cuenta_banco_id: string;           // Ej: "11010891804801"
  cuenta_banco_nombre: string;       // Ej: "BANCO AGRICOLA"
  moneda: "USD" | "MXN" | string;
}

/**
 * Estructura para visualización en frontend
 */
export interface BankMovement {
  id: number;
  numero: string;
  tipo: string;
  tipo_label: string;
  fecha: string;
  concepto: string;
  estado: string;
  estado_label: string;
  referencia: string;
  titular: string;
  numero_cheque: string;
  cuenta_banco_id: string;
  cuenta_banco_nombre: string;
  moneda: string;
}

/**
 * Metadata de paginación que viene de Findex
 */
export interface FindexPagination {
  total: number;           // Total de registros (772)
  count: number;           // Cantidad en esta página (25)
  per_page: string;        // Registros por página ("25")
  current_page: string;    // Página actual ("1")
  total_pages: number;     // Total de páginas (31)
  has_more: boolean;       // Hay más páginas disponibles
}

/**
 * Respuesta paginada de Findex
 */
export interface FindexPaginatedResponse {
  success: boolean;
  data: BankMovementFindex[];
  pagination: FindexPagination;
  message?: string;
  error?: string;
}

/**
 * Parámetros de paginación
 */
export interface PaginationParams {
  page?: number;        // Número de página (default: 1)
  limit?: number;       // Registros por página (default: 25)
  sort?: "asc" | "desc"; // Orden (default: "desc" para últimos primero)
}

/**
 * Metadata de paginación
 */
export interface PaginationMeta {
  current_page: number;
  per_page: number;
  total: number;
  total_pages: number;
  has_next: boolean;
  has_prev: boolean;
}

/**
 * Respuesta paginada de la API
 */
export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
  error?: string;
  message?: string;
}

/**
 * Respuesta genérica de la API
 */
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  count?: number;
  error?: string;
  message?: string;
  timestamp?: string;
}

/**
 * Parámetros de filtro para movimientos bancarios
 */
export interface BankMovementFilters extends PaginationParams {
  tipo?: "credit" | "debit";
  estado?: "aprobado" | "pendiente" | "rechazado";
  fecha_inicio?: string;
  fecha_fin?: string;
  cuenta_banco_id?: string;
  numero?: string;
  concepto?: string;
}
// src/server/transaction/accountingvoucher/detailTypes.ts

/**
 * Tipos para los detalles de un movimiento bancario
 */

/**
 * Línea individual de un comprobante contable
 */
export interface AccountingLine {
  codigo_cuenta: string;
  nombre_cuenta: string;
  debe: number;
  haber: number;
  descripcion: string;
}

/**
 * Totales del comprobante
 */
export interface AccountingTotals {
  debe: number;
  haber: number;
}

/**
 * Detalle completo de un movimiento bancario
 */
export interface BankMovementDetail {
  id: number;
  numero: string;
  tipo: string;
  fecha: string;
  concepto: string;
  estado: string;
  referencia: string | null;
  titular: string | null;
  numero_cheque: string | null;
  cuenta_banco_id: string;
  cuenta_banco_nombre: string;
  moneda: string;
  totales: AccountingTotals;
  lineas: AccountingLine[];
}

/**
 * Respuesta de detalles de Findex
 */
export interface FindexDetailResponse {
  success: boolean;
  data: BankMovementDetail;
  message?: string;
  error?: string;
}

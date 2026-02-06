// src/types/accountTypes.ts

/**
 * Respuesta de la API de Findex para el catálogo de cuentas
 * GET /api/catalogo-de-cuentas?business_id=3
 */
export interface FindexAccountResponse {
  success: boolean;
  data: FindexAccount[];
}

/**
 * Estructura de una cuenta del catálogo según Findex
 */
export interface FindexAccount {
  codigo: string;
  nombre: string;
  nivel: number;
  codigo_padre: string | null;
  tipo_saldo: "Deudor" | "Acreedor" | null;
  ruta: string[];
  tiene_hijos: boolean;
}

/**
 * Estructura de cuenta para el frontend (formato existente)
 */
export interface AccountData {
  CUENTA: number;
  NOMBRECTA: string;
  TIPOCTA: string;
  CLASECTA: string;
  NIVELCTA: number;
  SALDOINI?: number | null;
}

/**
 * Metadatos de la respuesta del catálogo
 */
export interface AccountMetadata {
  total_registros: number;
  columnas_procesadas: string[];
  campos_requeridos: string[];
  fecha_conversion: string;
  version: string;
  source?: 'findex' | 'json'; // De dónde vienen los datos
  // Metadatos de paginación (para server-side pagination)
  current_page?: number;
  per_page?: number;
  total_pages?: number;
  has_next?: boolean;
  has_prev?: boolean;
}

/**
 * Respuesta completa del listado
 */
export interface ListingResponse {
  data: AccountData[];
  metadata: AccountMetadata;
}

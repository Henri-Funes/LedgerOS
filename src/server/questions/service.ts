// src/server/questions/service.ts
import { getAuthToken } from '@/server/auth';
import { FINDEX_API_URL } from '@/config';

/**
 * Tipos para el saldo bancario
 */
export interface SaldoBancarioParams {
  business_id: number;
  cuenta_contable_id: string;
  desde: string;
  hasta: string;
}

export interface SaldoBancarioResumen {
  saldo_inicial: number;
  total_cargos: number;
  total_abonos: number;
  saldo_final: number;
  cantidad_movimientos: number;
}

export interface SaldoBancarioData {
  moneda: string;
  periodo: {
    desde: string;
    hasta: string;
  };
  resumen: SaldoBancarioResumen;
}

export interface SaldoBancarioResponse {
  success: boolean;
  data: SaldoBancarioData;
}

/**
 * Tipos para partidas
 */
export interface PartidaLinea {
  codigo_cuenta: string;
  nombre_cuenta: string;
  debe: number;
  haber: number;
  descripcion: string;
}

export interface Partida {
  id: number;
  fecha: string;
  correlativo: string;
  concepto: string;
  estado: string;
  total_monto: number;
  lineas: PartidaLinea[];
}

export interface PartidasParams {
  business_id: number;
  page: number;
  per_page: number;
  desde: string;
  hasta: string;
  sucursal_id?: number;
}

export interface PartidasResponse {
  success: boolean;
  data: Partida[];
  meta?: {
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
  };
}

/**
 * Obtiene el saldo bancario desde Findex
 * Requiere autenticación válida
 */
export async function getSaldoBancario(
  params: SaldoBancarioParams
): Promise<SaldoBancarioResponse> {
  // Obtener token de autenticación
  const token = await getAuthToken();
  
  if (!token) {
    throw new Error('No hay token de autenticación disponible');
  }

  // Construir URL con parámetros
  const url = new URL(`${FINDEX_API_URL}/api/reportes/saldo-bancario`);
  url.searchParams.append('business_id', params.business_id.toString());
  url.searchParams.append('cuenta_contable_id', params.cuenta_contable_id);
  url.searchParams.append('desde', params.desde);
  url.searchParams.append('hasta', params.hasta);

  console.log('[Saldo Bancario] URL:', url.toString());
  console.log('[Saldo Bancario] Parámetros:', params);

  // Realizar petición a Findex
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  console.log('[Saldo Bancario] Status:', response.status);

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Sin detalles');
    console.error('[Saldo Bancario] Error HTTP:', {
      status: response.status,
      statusText: response.statusText,
      body: errorText,
    });
    throw new Error(`Error al obtener saldo bancario: ${response.status} ${response.statusText}`);
  }

  const data: SaldoBancarioResponse = await response.json();
  
  console.log('[Saldo Bancario] Respuesta:', data);
  
  if (!data.success) {
    throw new Error('Respuesta de API indica fallo');
  }

  return data;
}

/**
 * Obtiene las partidas desde Findex
 * Requiere autenticación válida
 */
export async function getPartidas(
  params: PartidasParams
): Promise<PartidasResponse> {
  // Obtener token de autenticación
  const token = await getAuthToken();
  
  if (!token) {
    throw new Error('No hay token de autenticación disponible');
  }

  // Construir URL con parámetros
  const url = new URL(`${FINDEX_API_URL}/api/partidas`);
  url.searchParams.append('business_id', params.business_id.toString());
  url.searchParams.append('page', params.page.toString());
  url.searchParams.append('per_page', params.per_page.toString());
  url.searchParams.append('include', 'lineas');
  url.searchParams.append('desde', params.desde);
  url.searchParams.append('hasta', params.hasta);
  
  if (params.sucursal_id) {
    url.searchParams.append('sucursal_id', params.sucursal_id.toString());
  }

  console.log('[Partidas] URL:', url.toString());
  console.log('[Partidas] Parámetros:', params);

  // Realizar petición a Findex
  const response = await fetch(url.toString(), {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  console.log('[Partidas] Status:', response.status);

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Sin detalles');
    console.error('[Partidas] Error HTTP:', {
      status: response.status,
      statusText: response.statusText,
      body: errorText,
    });
    throw new Error(`Error al obtener partidas: ${response.status} ${response.statusText}`);
  }

  const data: PartidasResponse = await response.json();
  
  console.log('[Partidas] Respuesta:', {
    success: data.success,
    cantidad: data.data?.length || 0,
    meta: data.meta
  });
  
  if (!data.success) {
    throw new Error('Respuesta de API indica fallo');
  }

  return data;
}

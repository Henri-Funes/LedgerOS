// src/app/api/catalogo-de-cuentas/saldos/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { getAuthToken, isAuthenticated } from '@/server/auth';
import { FINDEX_API_URL } from '@/config';
import {
  logAuthenticated,
  logBalanceDetails,
  logErrorDetails,
  logFindexResponse,
  logFilterSummary,
  logFoundCodes,
  logHttpError,
  logMissingToken,
  logParams,
  logRequestBanner,
  logRequestedCodes,
  logStatus,
  logUnauthenticated,
  logUrl,
} from '@/debug/appdebug/api/catalogo-de-cuentas/saldos/routeDebug';

interface FindexBalanceRecord {
  codigo?: string | number;
  nombre?: string;
  tipo_saldo?: string;
  saldo?: number;
  fecha?: string;
  [key: string]: unknown;
}

interface FindexBalanceResponse {
  success: boolean;
  data?: FindexBalanceRecord[];
  total_cuentas?: number;
  fecha?: string;
  message?: string;
}

export const runtime = 'nodejs';

/**
 * GET /api/catalogo-de-cuentas/saldos?business_id=3&fecha=2024-12-31&codigos[]=1&codigos[]=1102
 * 
 * Obtiene los saldos de cuentas específicas en una fecha determinada.
 * 
 * Query params:
 * - business_id: ID del negocio (default: 3)
 * - fecha: Fecha para consultar saldos (formato: YYYY-MM-DD, ej: 2024-12-31)
 * - codigos[]: Array de códigos de cuenta (máximo 5)
 * 
 * Este endpoint llama a Findex:
 * https://hermaco.findexbusiness.com/api/catalogo-de-cuentas/saldos
 * 
 * Respuesta de Findex:
 * {
 *   "success": true,
 *   "data": [
 *     {
 *       "codigo": "1",
 *       "nombre": "ACTIVO",
 *       "tipo_saldo": "Deudor",
 *       "saldo": -693979.76,
 *       "fecha": "2025-10-17"
 *     }
 *   ],
 *   "fecha": "2025-10-17",
 *   "total_cuentas": 2
 * }
 * 
 * Requiere autenticación (cookie ACCESS_TOKEN)
 */
export async function GET(request: NextRequest) {
  logRequestBanner();

  try {
    // 1. Verificar autenticación
    const authenticated = await isAuthenticated();
    
    if (!authenticated) {
      logUnauthenticated();
      return NextResponse.json(
        { error: 'No autenticado. Por favor inicia sesión.' },
        { status: 401 }
      );
    }

  logAuthenticated();

    // 2. Obtener parámetros
    const searchParams = request.nextUrl.searchParams;
    const businessId = searchParams.get('business_id') || '3';
    const fecha = searchParams.get('fecha') || '2024-1-1';
    const codigos = searchParams.getAll('codigos[]');

    logParams({
      businessId,
      fecha,
      cantidadCodigos: codigos.length,
      codigos,
    });

    // Validaciones
    if (codigos.length === 0) {
      return NextResponse.json(
        { error: 'Debe proporcionar al menos un código de cuenta en codigos[]' },
        { status: 400 }
      );
    }

    if (codigos.length > 5) {
      return NextResponse.json(
        { error: 'Máximo 5 códigos de cuenta permitidos' },
        { status: 400 }
      );
    }

    // Validar formato de fecha básico (YYYY-MM-DD o YYYY-M-D)
    if (!/^\d{4}-\d{1,2}-\d{1,2}$/.test(fecha)) {
      return NextResponse.json(
        { error: 'Formato de fecha inválido. Use YYYY-MM-DD (ej: 2024-12-31)' },
        { status: 400 }
      );
    }

    // 3. Obtener token
    const token = await getAuthToken();
    
    if (!token) {
      logMissingToken();
      throw new Error('No autenticado. Por favor inicia sesión.');
    }

    // 4. Construir URL para Findex - Endpoint de saldos específico
    // ✅ IMPORTANTE: Usar /api/catalogo-de-cuentas/saldos (no /api/catalogo-de-cuentas con include_saldos)
    let url = `${FINDEX_API_URL}/api/catalogo-de-cuentas/saldos?business_id=${businessId}`;
    url += `&fecha=${encodeURIComponent(fecha)}`;
    
    // Agregar cada código como parámetro separado
    codigos.forEach(codigo => {
      url += `&codigos[]=${encodeURIComponent(codigo)}`;
    });
    
  logUrl(url);
  logRequestedCodes(codigos);

    // 5. Hacer petición a Findex
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      cache: 'no-store',
    });

  logStatus(response.status);

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Sin detalles');
      logHttpError({
        status: response.status,
        statusText: response.statusText,
        body: errorText,
      });
      
      if (response.status === 401) {
        throw new Error('Token expirado o inválido. Por favor inicia sesión nuevamente.');
      }
      
      if (response.status === 404) {
        return NextResponse.json(
          { 
            success: false,
            data: [],
            message: 'No se encontraron las cuentas especificadas'
          },
          { status: 200 }
        );
      }
      
      throw new Error(`Error al consultar saldos: ${response.status} ${response.statusText}`);
    }

    // 6. Parsear respuesta
  const findexResponse = await response.json() as FindexBalanceResponse;
    
    const originalCount = Array.isArray(findexResponse.data) ? findexResponse.data.length : 0;

    logFindexResponse({
      success: findexResponse.success,
      cantidadCuentas: originalCount,
      totalCuentas: findexResponse.total_cuentas,
      fecha: findexResponse.fecha,
    });

    if (!findexResponse.success) {
      return NextResponse.json(
        { 
          success: false,
          data: [],
          message: 'Respuesta inválida de la API'
        },
        { status: 200 }
      );
    }

    // 7. Filtrar solo las cuentas solicitadas
    // Findex puede devolver cuentas adicionales (hijos, padres, etc.)
    // Filtramos para quedarnos SOLO con los códigos exactos que pedimos
    let filteredData: FindexBalanceRecord[] = Array.isArray(findexResponse.data)
      ? [...findexResponse.data]
      : [];
    
    if (Array.isArray(filteredData) && filteredData.length > 0) {
      const codigosSet = new Set(codigos.map(c => c.toString().trim()));
      filteredData = filteredData.filter((cuenta) => {
        const cuentaCodigo = cuenta.codigo !== undefined
          ? cuenta.codigo.toString().trim()
          : '';
        return cuentaCodigo ? codigosSet.has(cuentaCodigo) : false;
      });
      
      logFilterSummary(originalCount, filteredData.length);
      logRequestedCodes(Array.from(codigosSet));
      logFoundCodes(filteredData.map((c) => c.codigo ?? ''));
    }

    // 8. Log de saldos para debugging
    if (filteredData && Array.isArray(filteredData)) {
      const normalizedBalances = filteredData.map((item) => ({
        codigo: item.codigo ?? '',
        nombre: item.nombre ?? '',
        saldo: item.saldo ?? 0,
        tipo_saldo: item.tipo_saldo ?? '',
      }));
      logBalanceDetails(normalizedBalances);
    }

    // 9. Retornar respuesta
    return NextResponse.json(
      {
        success: true,
        data: filteredData,
        fecha: findexResponse.fecha || fecha,
        total_cuentas: filteredData.length,
        metadata: {
          codigos_consultados: codigos,
          codigos_encontrados: filteredData.map((c) => c.codigo ?? ''),
          fecha_consulta: new Date().toISOString(),
          source: 'findex'
        }
      },
      {
        status: 200,
        headers: {
          // Cache corto para saldos (pueden cambiar frecuentemente)
          'Cache-Control': 'public, s-maxage=30, stale-while-revalidate=60',
        },
      }
    );

  } catch (error) {
    logErrorDetails(error);
    
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Error al consultar saldos',
        details: errorMessage 
      },
      { status: 500 }
    );
  }
}

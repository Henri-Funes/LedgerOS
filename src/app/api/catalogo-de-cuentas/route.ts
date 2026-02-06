// src/app/api/catalogo-de-cuentas/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { getAuthToken, isAuthenticated } from '@/server/auth';
import { determineAccountClass, determineAccountType } from '@/lib/accounting/accountClassifier';
import { FINDEX_API_URL } from '@/config';
import type { FindexAccount, AccountData } from '@/types/accountTypes';
import {
  logAuthenticated,
  logErrorDetails,
  logFindexResponse,
  logHttpError,
  logMissingToken,
  logPaginationLine,
  logPaginationSummary,
  logParams,
  logRequestBanner,
  logStatus,
  logUnauthenticated,
  logUrl,
} from '@/debug/appdebug/api/catalogo-de-cuentas/routeDebug';

export const runtime = 'nodejs';

/**
 * Mapea una cuenta de Findex al formato del frontend
 */
function mapFindexAccountToFrontend(findexAccount: FindexAccount): AccountData {
  const codigo = findexAccount.codigo;
  
  // Clasificar automáticamente según el código de cuenta
  const clase = determineAccountClass(codigo);
  const tipo = determineAccountType(clase);
  
  return {
    CUENTA: parseFloat(codigo) || 0,
    NOMBRECTA: findexAccount.nombre,
    TIPOCTA: tipo,
    CLASECTA: clase,
    NIVELCTA: findexAccount.nivel,
    SALDOINI: null,
  };
}

/**
 * GET /api/catalogo-de-cuentas?business_id=3&codigo=1101
 * GET /api/catalogo-de-cuentas?business_id=3&tipo_saldo=Deudor&page=1&per_page=50
 * GET /api/catalogo-de-cuentas?business_id=3&tipo_saldo=Acreedor&page=2&per_page=50
 * 
 * Busca cuentas en Findex por:
 * - codigo: Código de cuenta específico
 * - tipo_saldo: Tipo de saldo (Deudor o Acreedor)
 * 
 * NOTA: Este endpoint usa la paginación nativa de Findex.
 * Findex retorna metadatos en response.pagination con:
 * - total: Total de registros
 * - total_pages: Número total de páginas
 * - current_page: Página actual
 * - has_more: Si hay más páginas
 * 
 * Query params:
 * - business_id: ID del negocio (default: 3)
 * - codigo: Código de cuenta a buscar (opcional)
 * - tipo_saldo: Tipo de saldo - "Deudor" o "Acreedor" (opcional)
 * - page: Número de página (default: 1)
 * - per_page: Registros por página (default: 50)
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
    const codigo = searchParams.get('codigo');
    const tipoSaldo = searchParams.get('tipo_saldo');
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('per_page') || '50', 10);

    // Validar que al menos un parámetro de búsqueda esté presente
    if (!codigo && !tipoSaldo) {
      return NextResponse.json(
        { error: 'Debe proporcionar al menos "codigo" o "tipo_saldo"' },
        { status: 400 }
      );
    }

    // Validar tipo_saldo si está presente
    if (tipoSaldo && !['Deudor', 'Acreedor'].includes(tipoSaldo)) {
      return NextResponse.json(
        { error: 'El parámetro "tipo_saldo" debe ser "Deudor" o "Acreedor"' },
        { status: 400 }
      );
    }

    // Validar paginación
    if (page < 1 || perPage < 1 || perPage > 200) {
      return NextResponse.json(
        { error: 'Parámetros de paginación inválidos' },
        { status: 400 }
      );
    }

  logParams({ codigo, tipoSaldo, page, perPage });

    // 3. Obtener token
    const token = await getAuthToken();
    
    if (!token) {
      logMissingToken();
      throw new Error('No autenticado. Por favor inicia sesión.');
    }

    // 4. Construir URL para Findex (CON paginación)
    let url = `${FINDEX_API_URL}/api/catalogo-de-cuentas?business_id=${businessId}`;
    
    if (codigo) {
      url += `&codigo=${codigo}`;
    }
    
    if (tipoSaldo) {
      url += `&tipo_saldo=${tipoSaldo}`;
    }
    
    // Agregar paginación - Findex retornará los metadatos correctos
    url += `&page=${page}&per_page=${perPage}`;
    
  logUrl(url);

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
            message: 'No se encontró la cuenta con ese código'
          },
          { status: 200 } // Retornamos 200 pero con data vacío
        );
      }
      
      throw new Error(`Error al buscar cuenta: ${response.status} ${response.statusText}`);
    }

    // 6. Parsear respuesta
    const findexResponse = await response.json();
    
    logFindexResponse({
      success: findexResponse.success,
      cantidadResultados: findexResponse.data?.length || 0,
      pagination: findexResponse.pagination,
    });

    if (!findexResponse.success || !findexResponse.data) {
      return NextResponse.json(
        { 
          success: false,
          data: [],
          message: 'Respuesta inválida de la API'
        },
        { status: 200 }
      );
    }

    // 7. Mapear los resultados de la página actual
    const mappedAccounts: AccountData[] = Array.isArray(findexResponse.data)
      ? findexResponse.data.map(mapFindexAccountToFrontend)
      : [mapFindexAccountToFrontend(findexResponse.data)];

    // 8. Extraer metadatos de paginación de Findex
    const pagination = findexResponse.pagination || {};
    const totalRecords = pagination.total || mappedAccounts.length;
    const totalPages = pagination.total_pages || 1;
    const currentPage = parseInt(pagination.current_page || page, 10);
    const hasMore = pagination.has_more || false;
    
    logPaginationSummary({
      totalRecords,
      totalPages,
      currentPage,
      hasMore,
      recordsInPage: mappedAccounts.length,
    });

    logPaginationLine(currentPage, totalPages, mappedAccounts.length, totalRecords);

    return NextResponse.json(
      {
        success: true,
        data: mappedAccounts,
        metadata: {
          page: currentPage,
          per_page: perPage,
          total_records: totalRecords,
          total_pages: totalPages,
          has_more: hasMore,
          codigo_buscado: codigo || null,
          tipo_saldo_buscado: tipoSaldo || null,
          fecha_consulta: new Date().toISOString(),
          source: 'findex',
          records_in_page: mappedAccounts.length
        }
      },
      {
        status: 200,
        headers: {
          // Cache corto para búsquedas
          'Cache-Control': 'public, s-maxage=60, stale-while-revalidate=300',
        },
      }
    );

  } catch (error) {
    logErrorDetails(error);
    
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Error al buscar la cuenta',
        details: errorMessage 
      },
      { status: 500 }
    );
  }
}

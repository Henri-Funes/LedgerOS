// src/app/api/v1/listings/route.ts
import { NextResponse, NextRequest } from 'next/server';
import { getGeneralListing } from '@/server/listing/service';
import { isAuthenticated } from '@/server/auth';
import {
  logAuthenticated,
  logDataSummary,
  logErrorDetails,
  logParams,
  logRequestBanner,
  logUnauthenticated,
} from '@/debug/appdebug/api/v1/listings/routeDebug';

export const runtime = 'nodejs';

/**
 * GET /api/v1/listings?page=1&per_page=50
 * 
 * Obtiene el catálogo de cuentas con paginación del servidor.
 * Intenta primero desde Findex, si falla usa JSON de fallback.
 * 
 * Query params:
 * - page: número de página (default: 1)
 * - per_page: registros por página (default: 50)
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

    // 2. Obtener parámetros de paginación
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('per_page') || '50', 10);

    // Validar parámetros
    if (page < 1) {
      return NextResponse.json(
        { error: 'El parámetro "page" debe ser mayor a 0' },
        { status: 400 }
      );
    }

    if (perPage < 1 || perPage > 100) {
      return NextResponse.json(
        { error: 'El parámetro "per_page" debe estar entre 1 y 100' },
        { status: 400 }
      );
    }

  logParams(page, perPage);

    // 3. Obtener datos (Findex o fallback)
    const data = await getGeneralListing(page, perPage);
    
    logDataSummary({
      cuentasEnPagina: data.data.length,
      page: data.metadata.current_page,
      totalPages: data.metadata.total_pages,
      totalRegistros: data.metadata.total_registros,
      source: data.metadata.source,
    });
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        // Cache por 5 minutos, revalidar en background por 1 hora
        'Cache-Control': 'public, s-maxage=300, stale-while-revalidate=3600',
      },
    });

  } catch (error) {
    logErrorDetails(error);
    
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json(
      { 
        error: 'Error al obtener el listado general',
        details: errorMessage 
      },
      { status: 500 }
    );
  }
}
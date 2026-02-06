// src/app/api/v1/transactions/accountingvoucher/route.ts

import { NextRequest, NextResponse } from "next/server";
import { fetchBankMovements } from "@/server/transaction/accountingvoucher/service";
import { logRequest, logRouteError } from "@/debug/appdebug/api/v1/transactions/accountingvoucher/routeDebug";

/**
 * GET /api/v1/transactions/accountingvoucher?page=1&per_page=25
 * GET /api/v1/transactions/accountingvoucher?desde=2024-01-01&hasta=2024-12-31
 * 
 * Obtiene movimientos bancarios paginados desde Findex, opcionalmente filtrados por fecha
 */
export async function GET(request: NextRequest) {
  try {
    // Obtener parámetros de paginación y fechas desde la URL
    const searchParams = request.nextUrl.searchParams;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const perPage = parseInt(searchParams.get('per_page') || '25', 10);
    const desde = searchParams.get('desde') || undefined;
    const hasta = searchParams.get('hasta') || undefined;

    // Validar parámetros (permitir hasta 1000 para carga completa)
    if (page < 1 || perPage < 1 || perPage > 1000) {
      return NextResponse.json(
        {
          success: false,
          error: "Parámetros inválidos. page >= 1, per_page entre 1 y 1000",
        },
        { status: 400 }
      );
    }

    logRequest({ page, perPage, desde, hasta });

    // Obtener movimientos paginados (con o sin filtro de fechas)
    const result = await fetchBankMovements(page, perPage, desde, hasta);

    return NextResponse.json(
      {
        success: true,
        data: result.data,
        pagination: {
          total: result.pagination.total,
          count: result.pagination.count,
          per_page: parseInt(result.pagination.per_page, 10),
          current_page: parseInt(result.pagination.current_page, 10),
          total_pages: result.pagination.total_pages,
          has_more: result.pagination.has_more,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    logRouteError(error);

    // Error de autenticación
    if (error instanceof Error && error.message.includes("No autenticado")) {
      return NextResponse.json(
        {
          success: false,
          error: "No autenticado. Por favor inicie sesión.",
          message: error.message,
        },
        { status: 401 }
      );
    }

    // Error genérico
    return NextResponse.json(
      {
        success: false,
        error: "Error al obtener movimientos bancarios",
        message: error instanceof Error ? error.message : "Error desconocido",
      },
      { status: 500 }
    );
  }
}

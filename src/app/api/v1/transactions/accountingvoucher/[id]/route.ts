// src/app/api/v1/transactions/accountingvoucher/[id]/route.ts

import { NextRequest, NextResponse } from "next/server";
import { fetchBankMovementDetails } from "@/server/transaction/accountingvoucher/service";
import { logRequestDetails, logRouteError } from "@/debug/appdebug/api/v1/transactions/accountingvoucher/[id]/routeDebug";

/**
 * GET /api/v1/transactions/accountingvoucher/[id]
 * 
 * Obtiene los detalles de un movimiento bancario específico
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const movementId = parseInt(id, 10);

    // Validar que el ID sea válido
    if (isNaN(movementId) || movementId < 1) {
      return NextResponse.json(
        {
          success: false,
          error: "ID inválido. Debe ser un número positivo",
        },
        { status: 400 }
      );
    }

  logRequestDetails(movementId);

    // Obtener detalles del movimiento
    const details = await fetchBankMovementDetails(movementId);

    return NextResponse.json(
      {
        success: true,
        data: details,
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
        error: "Error al obtener detalles del movimiento",
        message: error instanceof Error ? error.message : "Error desconocido",
      },
      { status: 500 }
    );
  }
}

// src/app/api/questions/saldo-bancario/route.ts
import { isAuthenticated } from '@/server/auth';
import { getSaldoBancario } from '@/server/questions';
import { BUSINESS_ID } from '@/config';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    console.log('[API Saldo Bancario] Inicio de solicitud');
    
    // Verificar autenticación
    const authenticated = await isAuthenticated();
    console.log('[API Saldo Bancario] Autenticado:', authenticated);
    
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'No autenticado' },
        { status: 401 }
      );
    }

    // Obtener parámetros de la URL
    const searchParams = request.nextUrl.searchParams;
    const business_id = searchParams.get('business_id') || BUSINESS_ID.toString();
    const cuenta_contable_id = searchParams.get('cuenta_contable_id');
    const desde = searchParams.get('desde');
    const hasta = searchParams.get('hasta');

    console.log('[API Saldo Bancario] Parámetros:', {
      business_id,
      cuenta_contable_id,
      desde,
      hasta
    });

    // Validar parámetros requeridos
    if (!cuenta_contable_id || !desde || !hasta) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Faltan parámetros requeridos: cuenta_contable_id, desde, hasta' 
        },
        { status: 400 }
      );
    }

    // Llamar al servicio
    const data = await getSaldoBancario({
      business_id: parseInt(business_id, 10),
      cuenta_contable_id,
      desde,
      hasta,
    });

    console.log('[API Saldo Bancario] Éxito');
    return NextResponse.json(data);
  } catch (error) {
    console.error('[API Saldo Bancario] Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      },
      { status: 500 }
    );
  }
}

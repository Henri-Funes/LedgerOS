// src/app/api/questions/partidas/route.ts
import { isAuthenticated } from '@/server/auth';
import { getPartidas } from '@/server/questions';
import { BUSINESS_ID } from '@/config';
import { NextRequest, NextResponse } from 'next/server';

export const runtime = 'nodejs';

export async function GET(request: NextRequest) {
  try {
    console.log('[API Partidas] Inicio de solicitud');
    
    // Verificar autenticación
    const authenticated = await isAuthenticated();
    console.log('[API Partidas] Autenticado:', authenticated);
    
    if (!authenticated) {
      return NextResponse.json(
        { success: false, error: 'No autenticado' },
        { status: 401 }
      );
    }

    // Obtener parámetros de la URL
    const searchParams = request.nextUrl.searchParams;
    const business_id = searchParams.get('business_id') || BUSINESS_ID.toString();
    const page = searchParams.get('page') || '1';
    const per_page = searchParams.get('per_page') || '50';
    const desde = searchParams.get('desde');
    const hasta = searchParams.get('hasta');
    const sucursal_id = searchParams.get('sucursal_id');

    console.log('[API Partidas] Parámetros:', {
      business_id,
      page,
      per_page,
      desde,
      hasta,
      sucursal_id
    });

    // Validar parámetros requeridos
    if (!desde || !hasta) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Faltan parámetros requeridos: desde, hasta' 
        },
        { status: 400 }
      );
    }

    // Llamar al servicio
    const data = await getPartidas({
      business_id: parseInt(business_id, 10),
      page: parseInt(page, 10),
      per_page: parseInt(per_page, 10),
      desde,
      hasta,
      sucursal_id: sucursal_id ? parseInt(sucursal_id, 10) : undefined,
    });

    console.log('[API Partidas] Éxito');
    return NextResponse.json(data);
  } catch (error) {
    console.error('[API Partidas] Error:', error);
    return NextResponse.json(
      { 
        success: false, 
        error: error instanceof Error ? error.message : 'Error desconocido' 
      },
      { status: 500 }
    );
  }
}

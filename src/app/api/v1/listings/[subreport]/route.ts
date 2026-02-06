// src/app/api/v1/listings/[subreport]/route.ts
import { NextResponse } from 'next/server';
import { getSubreportData } from '@/server/listing/service';
import { logSubreportError } from '@/debug/appdebug/api/v1/listings/[subreport]/routeDebug';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ subreport: string }> }
) {
  try {
    const { subreport } = await params;
    
    // Valida que el subreport sea válido
    const validSubreports = ['general', 'by-type', 'by-class', 'by-level'];
    if (!validSubreports.includes(subreport)) {
      return NextResponse.json(
        { error: `Subreporte inválido: ${subreport}` },
        { status: 400 }
      );
    }

    const data = await getSubreportData(subreport);
    
    return NextResponse.json(data, {
      status: 200,
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    });
  } catch (error) {
    const resolvedParams = await params;
    logSubreportError(resolvedParams.subreport, error);
    
    const errorMessage = error instanceof Error ? error.message : 'Error desconocido';
    
    return NextResponse.json(
      { 
        error: 'Error al obtener el subreporte',
        details: errorMessage 
      },
      { status: 500 }
    );
  }
}
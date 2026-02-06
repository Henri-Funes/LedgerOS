// src/server/listing/service.ts
import { promises as fs } from 'fs';
import path from 'path';
import { getAuthToken } from '@/server/auth';
import { determineAccountClass, determineAccountType } from '@/lib/accounting/accountClassifier';
import { FINDEX_API_URL } from '@/config';
import {
  logCatalogAccountsReceived,
  logCatalogFetchStatus,
  logCatalogFetchUrl,
  logCatalogHttpError,
  logCatalogInvalidResponse,
  logCatalogProcessed,
  logCatalogRequest,
  logCatalogTokenMissing,
  logCatalogTokenObtained,
  logFallbackError,
  logFallbackSuccess,
  logGeneralListingAttempt,
  logGeneralListingFindexError,
} from '@/debug/serverdebug/listing/serviceDebug';
import type {
  FindexAccountResponse, 
  FindexAccount, 
  AccountData, 
  ListingResponse 
} from '@/types/accountTypes';

/**
 * Mapea una cuenta de Findex al formato del frontend
 * Aplica clasificación contable automática basada en el código
 */
function mapFindexAccountToFrontend(findexAccount: FindexAccount): AccountData {
  const codigo = findexAccount.codigo;
  
  // Clasificar automáticamente según el código de cuenta
  const clase = determineAccountClass(codigo);
  const tipo = determineAccountType(clase);
  
  return {
    CUENTA: parseFloat(codigo) || 0,
    NOMBRECTA: findexAccount.nombre,
    TIPOCTA: tipo,  // 'A' (deudora) o 'P' (acreedora)
    CLASECTA: clase, // 'A', 'P', 'C', 'I', 'G' o vacío
    NIVELCTA: findexAccount.nivel,
    SALDOINI: null,
  };
}

/**
 * Obtiene el catálogo de cuentas desde la API de Findex con paginación
 * 
 * @param businessId - ID del negocio (por defecto 3)
 * @param page - Número de página (por defecto 1)
 * @param perPage - Registros por página (por defecto 50)
 * @returns Listado de cuentas formateado con metadatos de paginación
 * @throws Error si no hay token o la petición falla
 */
export async function fetchAccountsCatalog(
  businessId: number = 3,
  page: number = 1,
  perPage: number = 50
): Promise<ListingResponse> {
  logCatalogRequest(page);
  
  // 1. Obtener el token de autenticación
  const token = await getAuthToken();
  
  if (!token) {
    logCatalogTokenMissing();
    throw new Error('No autenticado. Por favor inicia sesión.');
  }

  logCatalogTokenObtained();

  // 2. Construir URL con parámetros de paginación
  const url = `${FINDEX_API_URL}/api/catalogo-de-cuentas?business_id=${businessId}&page=${page}&per_page=${perPage}`;
  logCatalogFetchUrl(url);

  // 3. Hacer petición
  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json',
    },
    cache: 'no-store',
  });

  logCatalogFetchStatus(response.status);

  if (!response.ok) {
    const errorText = await response.text().catch(() => 'Sin detalles');
    logCatalogHttpError({
      status: response.status,
      statusText: response.statusText,
      body: errorText,
    });
    
    if (response.status === 401) {
      throw new Error('Token expirado o inválido. Por favor inicia sesión nuevamente.');
    }
    
    throw new Error(`Error al obtener catálogo: ${response.status} ${response.statusText}`);
  }

  // 4. Parsear respuesta
  const findexResponse: FindexAccountResponse = await response.json();
  
  if (!findexResponse.success || !findexResponse.data) {
    logCatalogInvalidResponse();
    throw new Error('Respuesta inválida de la API');
  }

  logCatalogAccountsReceived(findexResponse.data.length);

  // 5. Mapear al formato del frontend
  const mappedAccounts: AccountData[] = findexResponse.data.map(mapFindexAccountToFrontend);

  // 6. Calcular metadatos de paginación
  // Findex devuelve 50 por página, total estimado ~2350 registros (47 páginas)
  const totalEstimado = 2350; // Ajustar según datos reales
  const totalPages = Math.ceil(totalEstimado / perPage);
  
  const metadata = {
    total_registros: totalEstimado, // Total estimado de todos los registros
    columnas_procesadas: ['CUENTA', 'NOMBRECTA', 'TIPOCTA', 'CLASECTA', 'NIVELCTA'],
    campos_requeridos: ['codigo', 'nombre', 'nivel'],
    fecha_conversion: new Date().toISOString(),
    version: '2.0-findex-paginated',
    source: 'findex' as const,
    current_page: page,
    per_page: perPage,
    total_pages: totalPages,
    has_next: page < totalPages,
    has_prev: page > 1,
  };

  logCatalogProcessed();

  return {
    data: mappedAccounts,
    metadata,
  };
}

// ===== FUNCIONES DE FALLBACK (JSON) =====

/**
 * Estructura del JSON de fallback
 */
interface JsonDataNew {
  metadatos: {
    archivo_origen: string;
    fecha_conversion: string;
    modo_conversion: string;
    configuracion: {
      incluir_registros_vacios: boolean;
      campos_especificos_solicitados: string;
    };
    estadisticas: {
      total_filas_originales: number;
      filas_procesadas: number;
      filas_vacias_omitidas: number;
      columnas_originales: number;
      columnas_procesadas: number;
      columnas_vacias_ignoradas: number;
    };
    columnas_procesadas: string[];
    total_registros: number;
    version_convertidor: string;
  };
  datos: Record<string, unknown>[];
}

/**
 * Limpia los nombres de las columnas eliminando metadatos adicionales
 */
function cleanColumnName(columnName: string): string {
  return columnName.split(',')[0];
}

/**
 * Convierte un registro del formato JSON al formato esperado
 */
function convertRecord(record: Record<string, unknown>): AccountData {
  const cleanRecord: Record<string, unknown> = {};
  
  Object.entries(record).forEach(([key, value]) => {
    const cleanKey = cleanColumnName(key);
    cleanRecord[cleanKey] = value;
  });

  return {
    CUENTA: Number(cleanRecord.CUENTA) || 0,
    NOMBRECTA: String(cleanRecord.NOMBRECTA || ''),
    TIPOCTA: String(cleanRecord.TIPOCTA || ''),
    CLASECTA: String(cleanRecord.CLASECTA || ''),
    NIVELCTA: Number(cleanRecord.NIVELCTA) || 0,
    SALDOINI: cleanRecord.SALDOINI !== null && cleanRecord.SALDOINI !== undefined 
      ? Number(cleanRecord.SALDOINI) 
      : null
  };
}

/**
 * Convierte metadatos al formato esperado
 */
function convertMetadata(metadatos: JsonDataNew['metadatos']): ListingResponse['metadata'] {
  const columnasLimpias = metadatos.columnas_procesadas.map((col: string) => cleanColumnName(col));
  
  return {
    total_registros: metadatos.total_registros,
    columnas_procesadas: columnasLimpias,
    campos_requeridos: ['CUENTA', 'NOMBRECTA', 'TIPOCTA', 'CLASECTA', 'NIVELCTA'],
    fecha_conversion: metadatos.fecha_conversion,
    version: metadatos.version_convertidor,
    source: 'json' as const,
  };
}

/**
 * Valida que los datos tengan los campos requeridos
 */
function validateRequiredFields(data: AccountData[]): void {
  if (data.length === 0) {
    throw new Error('No hay datos en el archivo');
  }

  const firstRecord = data[0];
  const requiredFields = ['CUENTA', 'NOMBRECTA', 'TIPOCTA', 'CLASECTA', 'NIVELCTA'];
  const missing = requiredFields.filter((field) => {
    const value = firstRecord[field as keyof AccountData];
    return value === undefined || value === null || value === '';
  });
  
  if (missing.length > 0) {
    throw new Error(`Faltan campos requeridos en los datos: ${missing.join(', ')}`);
  }
}

/**
 * Lee y parsea el archivo JSON de datos
 */
async function readDataFile(): Promise<JsonDataNew> {
  const filePath = path.join(process.cwd(), 'public', 'datoscatalogo_completo.json');
  
  try {
    const fileContent = await fs.readFile(filePath, 'utf-8');
    const jsonData: JsonDataNew = JSON.parse(fileContent);
    
    if (!jsonData.metadatos || !Array.isArray(jsonData.datos)) {
      throw new Error('Estructura de JSON inválida');
    }
    
    return jsonData;
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw new Error('Archivo de datos no encontrado');
    }
    throw error;
  }
}

/**
 * Obtiene el listado general con paginación
 * Intenta obtener datos de Findex con la página especificada, si falla usa el JSON de fallback
 * 
 * @param page - Número de página (default: 1)
 * @param perPage - Registros por página (default: 50)
 */
export async function getGeneralListing(page: number = 1, perPage: number = 50): Promise<ListingResponse> {
  try {
    // 🔥 Intentar primero obtener desde Findex con paginación
    logGeneralListingAttempt(page);
    return await fetchAccountsCatalog(3, page, perPage);
    
  } catch (findexError) {
    logGeneralListingFindexError(findexError);
    
    // 📦 Fallback: Usar JSON local (paginación simulada del lado del servidor)
    try {
      const jsonData = await readDataFile();
      const allData = jsonData.datos.map((record: Record<string, unknown>) => convertRecord(record));
      
      validateRequiredFields(allData);
      
      // Simular paginación en el JSON
      const startIndex = (page - 1) * perPage;
      const endIndex = startIndex + perPage;
      const paginatedData = allData.slice(startIndex, endIndex);
      
      const totalPages = Math.ceil(allData.length / perPage);
      
      const metadata = {
        ...convertMetadata(jsonData.metadatos),
        total_registros: allData.length, // Total de registros en el JSON
        current_page: page,
        per_page: perPage,
        total_pages: totalPages,
        has_next: page < totalPages,
        has_prev: page > 1,
      };
      
      logFallbackSuccess({ page, totalPages });
      
      return {
        data: paginatedData,
        metadata,
      };
    } catch (jsonError) {
      logFallbackError(jsonError);
      throw new Error('No se pudo obtener el catálogo de cuentas desde ninguna fuente');
    }
  }
}

/**
 * Obtiene datos filtrados por subreporte específico
 */
export async function getSubreportData(subreport: string): Promise<ListingResponse> {
  const { data, metadata } = await getGeneralListing();
  
  // Aquí puedes implementar lógica específica para cada subreporte
  // Por ahora retorna los datos completos
  switch (subreport) {
    case 'general':
      return { data, metadata };
    
    case 'by-type':
      // Ejemplo: podrías ordenar o filtrar por tipo
      return { data, metadata };
    
    case 'by-class':
      // Ejemplo: podrías ordenar o filtrar por clase
      return { data, metadata };
    
    case 'by-level':
      // Ejemplo: podrías ordenar o filtrar por nivel
      return { data, metadata };
    
    default:
      throw new Error(`Subreporte no implementado: ${subreport}`);
  }
}
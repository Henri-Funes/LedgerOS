import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/catalogo-de-cuentas/route');

const separator = () => '='.repeat(60);

export const logRequestBanner = () => {
  const line = separator();
  logger.log(line);
  logger.log('🔍 [API Catalogo] Búsqueda en catálogo');
  logger.log(line);
};

export const logUnauthenticated = () => {
  logger.log('❌ [API Catalogo] No autenticado');
};

export const logAuthenticated = () => {
  logger.log('✅ [API Catalogo] Usuario autenticado');
};

export const logParams = (params: {
  codigo: string | null;
  tipoSaldo: string | null;
  page: number;
  perPage: number;
}) => {
  logger.log('🔎 [API Catalogo] Parámetros:', params);
};

export const logMissingToken = () => {
  logger.error('❌ [API Catalogo] No hay token de autenticación');
};

export const logUrl = (url: string) => {
  logger.log('🌐 [API Catalogo] URL con paginación:', url);
};

export const logStatus = (status: number) => {
  logger.log('📡 [API Catalogo] Status:', status);
};

export const logHttpError = (details: {
  status: number;
  statusText: string;
  body: string;
}) => {
  logger.error('❌ [API Catalogo] Error HTTP:', details);
};

export const logFindexResponse = (summary: {
  success: boolean;
  cantidadResultados: number;
  pagination: unknown;
}) => {
  logger.log('📥 [API Catalogo] Respuesta de Findex:', summary);
};

export const logPaginationSummary = (summary: {
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  hasMore: boolean;
  recordsInPage: number;
}) => {
  logger.log('✅ [API Catalogo] Paginación de Findex:', summary);
};

export const logPaginationLine = (
  currentPage: number,
  totalPages: number,
  recordsInPage: number,
  totalRecords: number,
) => {
  logger.log(`📄 [API Catalogo] Página ${currentPage}/${totalPages} - ${recordsInPage} registros de ${totalRecords} totales`);
};

export const logErrorDetails = (error: unknown) => {
  const line = separator();
  logger.error(line);
  logger.error('💥 [API Catalogo] Error capturado:');
  logger.error('Tipo de error:', error instanceof Error ? 'Error' : typeof error);
  logger.error('Mensaje:', error instanceof Error ? error.message : String(error));
  logger.error('Stack:', error instanceof Error ? error.stack : 'No disponible');
  logger.error(line);
};

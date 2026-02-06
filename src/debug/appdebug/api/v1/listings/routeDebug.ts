import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/v1/listings/route');

const separator = () => '='.repeat(60);

export const logRequestBanner = () => {
  const line = separator();
  logger.log(line);
  logger.log('📥 [API Listings] Petición recibida');
  logger.log(line);
};

export const logUnauthenticated = () => {
  logger.log('❌ [API Listings] No autenticado');
};

export const logAuthenticated = () => {
  logger.log('✅ [API Listings] Usuario autenticado');
};

export const logParams = (page: number, perPage: number) => {
  logger.log('📄 [API Listings] Parámetros:', { page, perPage });
};

export const logDataSummary = (summary: {
  cuentasEnPagina: number;
  page: number | undefined;
  totalPages: number | undefined;
  totalRegistros: number | undefined;
  source: string | undefined;
}) => {
  logger.log('✅ [API Listings] Datos obtenidos:', summary);
};

export const logErrorDetails = (error: unknown) => {
  const line = separator();
  logger.error(line);
  logger.error('💥 [API Listings] Error capturado:');
  logger.error('Tipo de error:', error instanceof Error ? 'Error' : typeof error);
  logger.error('Mensaje:', error instanceof Error ? error.message : String(error));
  logger.error('Stack:', error instanceof Error ? error.stack : 'No disponible');
  logger.error(line);
};

import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('hooks/useAccountsCatalog');

export const logFetchPageStart = (page: number, perPage: number) => {
  logger.log(`🔄 [useAccountsCatalog] Cargando página ${page}...`, { perPage });
};

export const logResponseSummary = (payload: {
  status: number;
  ok: boolean;
  page: number;
}) => {
  logger.log('📥 [useAccountsCatalog] Respuesta recibida:', payload);
};

export const logDataLoaded = (payload: {
  cuentasEnPagina: number;
  page: number | undefined;
  totalPages: number | undefined;
  totalRecords: number | undefined;
  source: string | undefined;
}) => {
  logger.log('✅ [useAccountsCatalog] Datos cargados:', payload);
};

export const logFetchError = (error: unknown) => {
  logger.error('💥 [useAccountsCatalog] Error:', error);
};

export const logFetchPageEnd = () => {
  logger.log('🏁 [useAccountsCatalog] Carga finalizada');
};

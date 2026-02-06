import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('hooks/useAccountingVoucher');

export const logLoadStart = () => {
  logger.log('🔄 [Hook] Cargando TODOS los movimientos (hasta 1000)...');
};

export const logLoadSummary = (payload: {
  loaded: number;
  total: number;
}) => {
  logger.log(`✅ [Hook] ${payload.loaded} movimientos cargados de ${payload.total} totales`);
};

export const logLoadError = (error: unknown) => {
  logger.error('❌ [Hook] Error:', error);
};

export const logRefresh = () => {
  logger.log('🔄 [Hook] Refrescando datos...');
};

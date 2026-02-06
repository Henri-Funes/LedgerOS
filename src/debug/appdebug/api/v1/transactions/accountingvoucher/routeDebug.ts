import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/v1/transactions/accountingvoucher/route');

export const logRequest = (params: {
  page: number;
  perPage: number;
  desde?: string;
  hasta?: string;
}) => {
  const { page, perPage, desde, hasta } = params;
  if (desde && hasta) {
    logger.log(`📄 [API Route] Página ${page}, ${perPage} registros, desde ${desde} hasta ${hasta}`);
    return;
  }

  logger.log(`📄 [API Route] Solicitando página ${page} con ${perPage} registros`);
};

export const logRouteError = (error: unknown) => {
  logger.error('❌ Error in accountingvoucher route:', error);
};

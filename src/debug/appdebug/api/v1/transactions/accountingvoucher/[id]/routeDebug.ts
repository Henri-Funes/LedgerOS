import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/v1/transactions/accountingvoucher/[id]/route');

export const logRequestDetails = (movementId: number) => {
  logger.log(`📄 [API Route Details] Solicitando detalles del movimiento ${movementId}`);
};

export const logRouteError = (error: unknown) => {
  logger.error('❌ Error in accountingvoucher details route:', error);
};

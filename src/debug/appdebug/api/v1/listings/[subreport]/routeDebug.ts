import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/v1/listings/[subreport]/route');

export const logSubreportError = (subreport: string, error: unknown) => {
  logger.error(`Error en GET /api/v1/listings/${subreport}:`, error);
};

import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/fx/route');

export const logFallbackWarning = () => {
  logger.warn('All APIs failed, using static rates');
};

export const logCurrencyApiError = (errorMessage: string) => {
  logger.error('Currency API error:', errorMessage);
};

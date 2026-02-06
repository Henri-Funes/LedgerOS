import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/reports/subreportsTranssaction/PrintableReceipt');

export const logDetailsReceived = (details: unknown) => {
  logger.log('PrintableReceipt - Details received:', details);
};

export const logLinesReceived = (lines: unknown) => {
  logger.log('PrintableReceipt - Lineas:', lines);
};

export const logTotalsReceived = (totals: unknown) => {
  logger.log('PrintableReceipt - Totales:', totals);
};

export const logMissingDetails = () => {
  logger.error('PrintableReceipt - No details provided!');
};

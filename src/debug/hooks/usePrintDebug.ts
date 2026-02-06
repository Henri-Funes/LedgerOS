import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('hooks/usePrint');

export const logMissingPrintElement = (elementId: string) => {
  logger.error(`Elemento con ID "${elementId}" no encontrado para imprimir`);
};

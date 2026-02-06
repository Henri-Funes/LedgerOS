import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/generatorExel');

export const logExcelGenerationError = (error: unknown) => {
  logger.error('Error al generar Excel:', error);
};

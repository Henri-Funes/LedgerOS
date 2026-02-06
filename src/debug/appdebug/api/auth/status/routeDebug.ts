import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/auth/status/route');

export const logTokenDecodeError = (error: unknown) => {
  logger.error('Error decodificando token:', error);
};

import { createDebugLogger } from '@/debug/debugLogger';

type DebugArgs = [message: string, ...args: unknown[]];

const logger = createDebugLogger('api/auth/login/route');

export const loginDebug = {
  log: (...args: DebugArgs) => {
    logger.log(...args);
  },
  error: (...args: DebugArgs) => {
    logger.error(...args);
  },
  warn: (...args: DebugArgs) => {
    logger.warn(...args);
  },
};

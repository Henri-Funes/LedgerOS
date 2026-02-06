const DEBUG_ENABLED = process.env.NODE_ENV !== 'production';

type LogLevel = 'log' | 'warn' | 'error';

type DebugFn = (message: string, ...args: unknown[]) => void;

const buildLogger = (scope: string, level: LogLevel): DebugFn => {
  return (message: string, ...args: unknown[]) => {
    if (!DEBUG_ENABLED) return;

    const prefix = `[${scope}]`;

    switch (level) {
      case 'warn':
        console.warn(prefix, message, ...args);
        break;
      case 'error':
        console.error(prefix, message, ...args);
        break;
      default:
        console.log(prefix, message, ...args);
        break;
    }
  };
};

export const createDebugLogger = (scope: string) => ({
  log: buildLogger(scope, 'log'),
  warn: buildLogger(scope, 'warn'),
  error: buildLogger(scope, 'error'),
});

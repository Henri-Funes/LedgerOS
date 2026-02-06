import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/auth/SignOutButton');

export const logLogoutStart = () => {
  logger.log('🔴 [SignOutButton] Iniciando logout...');
};

export const logRedirect = (redirectTo: string) => {
  logger.log('🚪 [SignOutButton] Redirigiendo a:', redirectTo);
};

export const logLogoutError = (error: unknown) => {
  logger.error('Error al cerrar sesión:', error);
};

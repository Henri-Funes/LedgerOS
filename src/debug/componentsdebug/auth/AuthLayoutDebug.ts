import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/auth/AuthLayout');

export const logRenderContext = (context: {
  isAuthenticated: boolean;
  loading: boolean;
  pathname: string | null;
  username?: string | null;
}) => {
  logger.log('🎨 [AuthLayout] Renderizado:', context);
};

export const logEffectRun = (context: {
  loading: boolean;
  isAuthenticated: boolean;
  pathname: string | null;
}) => {
  logger.log('🔍 [AuthLayout] useEffect ejecutado:', context);
};

export const logRedirectFromLogin = () => {
  logger.log('🔄 [AuthLayout] Usuario autenticado en /login, redirigiendo...');
};

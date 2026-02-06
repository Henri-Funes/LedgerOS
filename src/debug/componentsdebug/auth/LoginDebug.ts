import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/auth/Login');

export const logSubmitStart = () => {
  logger.log('🔵 [Login Component] Submit iniciado');
};

export const logUsername = (username: string) => {
  logger.log('🔵 [Login Component] Username:', username);
};

export const logPasswordLength = (length: number) => {
  logger.log('🔵 [Login Component] Password length:', length);
};

export const logLoginResult = (success: boolean) => {
  logger.log('🔵 [Login Component] Resultado del login:', success);
};

export const logLoginSuccess = () => {
  logger.log('✅ [Login Component] Login exitoso');
};

export const logRedirect = (redirectTo: string) => {
  logger.log('🚀 [Login Component] Redirigiendo a:', redirectTo);
};

export const logLoginFailure = () => {
  logger.log('❌ [Login Component] Login falló');
};

import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('hooks/useAuth');

export const logCheckStatusStart = () => {
  logger.log('🔍 [useAuth] checkAuthStatus iniciado');
};

export const logStatusReceived = (payload: {
  authenticated: boolean;
  hasUser: boolean;
  username?: string;
}) => {
  logger.log('🔍 [useAuth] Status recibido:', payload);
};

export const logUserRecovered = (username: string) => {
  logger.log('🟢 [useAuth] Usuario recuperado desde cookie:', username);
};

export const logNoActiveSession = () => {
  logger.log('🔴 [useAuth] No hay sesión activa');
};

export const logCheckStatusError = (error: unknown) => {
  logger.error('Error verificando autenticación:', error);
};

export const logCheckStatusEnd = () => {
  logger.log('🔍 [useAuth] checkAuthStatus finalizado');
};

export const logLoginStart = () => {
  logger.log('🟢 [useAuth] Iniciando login...');
};

export const logLoginCredentials = (payload: {
  username: string;
  passwordLength: number | undefined;
}) => {
  logger.log('🟢 [useAuth] Credenciales:', payload);
};

export const logLoginRequest = () => {
  logger.log('🟢 [useAuth] Haciendo POST a /api/auth/login');
};

export const logLoginResponse = (payload: {
  status: number;
  ok: boolean;
  statusText: string;
}) => {
  logger.log('🟢 [useAuth] Respuesta recibida:', payload);
};

export const logLoginParsedData = (payload: {
  success: boolean;
  hasUser: boolean;
  message?: string;
  user?: unknown;
}) => {
  logger.log('🟢 [useAuth] Datos parseados:', payload);
};

export const logLoginFailure = (message: string) => {
  logger.log('❌ [useAuth] Login falló:', message);
};

export const logUserStored = (username: string) => {
  logger.log('✅ [useAuth] Usuario guardado en estado:', username);
};

export const logMissingUserData = () => {
  logger.log('⚠️ [useAuth] No hay datos de usuario en la respuesta');
};

export const logLoginSuccess = () => {
  logger.log('✅ [useAuth] Login exitoso');
};

export const logLoginError = (error: unknown) => {
  logger.error('💥 [useAuth] Error en login:', error);
};

export const logLoginErrorMessage = (message: string) => {
  logger.error('💥 [useAuth] Error message:', message);
};

export const logLoginEnd = () => {
  logger.log('🟢 [useAuth] Login finalizado');
};

export const logLogoutStart = () => {
  logger.log('🔴 [useAuth] Iniciando logout...');
};

export const logLogoutSuccess = () => {
  logger.log('✅ [useAuth] Logout exitoso');
};

export const logLogoutError = (error: unknown) => {
  logger.error('Error al cerrar sesión:', error);
};

export const logLogoutEnd = () => {
  logger.log('🔴 [useAuth] Logout finalizado');
};

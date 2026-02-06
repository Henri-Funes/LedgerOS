// src/config/env.ts
/**
 * Configuración centralizada de variables de entorno
 * 
 * Este archivo lee todas las variables de entorno y las valida
 * Lanza errores explícitos si falta alguna variable crítica
 * 
 * @module config/env
 */

/**
 * Obtiene una variable de entorno requerida
 * Lanza error si no existe
 */
function getRequiredEnv(key: string): string {
  const value = process.env[key];
  
  if (!value || value.trim() === '') {
    throw new Error(
      `❌ Variable de entorno requerida no encontrada: ${key}\n` +
      `Por favor configura esta variable en tu archivo .env.local\n` +
      `Consulta .env.example para ver un ejemplo de configuración`
    );
  }
  
  return value;
}

/**
 * Obtiene una variable de entorno opcional con valor por defecto
 */
function getOptionalEnv(key: string, defaultValue: string): string {
  return process.env[key] || defaultValue;
}

/**
 * Obtiene una variable de entorno numérica
 */
function getNumericEnv(key: string, defaultValue?: number): number {
  const value = process.env[key];
  
  if (!value) {
    if (defaultValue === undefined) {
      throw new Error(
        `❌ Variable de entorno requerida no encontrada: ${key}\n` +
        `Por favor configura esta variable en tu archivo .env.local`
      );
    }
    return defaultValue;
  }
  
  const parsed = parseInt(value, 10);
  
  if (isNaN(parsed)) {
    throw new Error(
      `❌ Variable de entorno ${key} debe ser un número válido.\n` +
      `Valor recibido: "${value}"`
    );
  }
  
  return parsed;
}

/**
 * Obtiene una variable de entorno booleana
 */
function getBooleanEnv(key: string, defaultValue: boolean): boolean {
  const value = process.env[key];
  
  if (!value) {
    return defaultValue;
  }
  
  return value.toLowerCase() === 'true';
}

// ==================================================
// 🌐 BACKEND API
// ==================================================

/**
 * URL base del backend Findex (REQUERIDO)
 * 
 * @example 'https://hermaco.findexbusiness.com'
 * @throws Error si no está configurado
 */
export const FINDEX_API_URL = getRequiredEnv('FINDEX_API_URL');

/**
 * ID del negocio en Findex (REQUERIDO)
 * 
 * @example 3
 * @throws Error si no está configurado o no es un número válido
 */
export const BUSINESS_ID = getNumericEnv('BUSINESS_ID');

// ==================================================
// 🔒 JWT Y AUTENTICACIÓN
// ==================================================

/**
 * Duración del Access Token en segundos
 * 
 * @default 3600 (1 hora)
 * @example 3600
 */
export const JWT_ACCESS_TOKEN_EXPIRY = getNumericEnv('JWT_ACCESS_TOKEN_EXPIRY', 3600);

/**
 * Duración del Refresh Token en segundos
 * 
 * @default 604800 (7 días)
 * @example 604800
 */
export const JWT_REFRESH_TOKEN_EXPIRY = getNumericEnv('JWT_REFRESH_TOKEN_EXPIRY', 604800);

// ==================================================
// 🍪 CONFIGURACIÓN DE COOKIES
// ==================================================

/**
 * Usar cookies seguras (https only)
 * 
 * @default true en producción, false en desarrollo
 */
export const COOKIE_SECURE = getBooleanEnv('COOKIE_SECURE', process.env.NODE_ENV === 'production');

/**
 * Política SameSite para cookies
 * 
 * @default 'lax'
 * @see https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Set-Cookie/SameSite
 */
export const COOKIE_SAME_SITE = getOptionalEnv('COOKIE_SAME_SITE', 'lax') as 'strict' | 'lax' | 'none';

/**
 * Nombre de la cookie del Access Token
 * 
 * @default 'ACCESS_TOKEN'
 */
export const COOKIE_ACCESS_TOKEN_NAME = getOptionalEnv('COOKIE_ACCESS_TOKEN_NAME', 'ACCESS_TOKEN');

/**
 * Nombre de la cookie del Refresh Token
 * 
 * @default 'REFRESH_TOKEN'
 */
export const COOKIE_REFRESH_TOKEN_NAME = getOptionalEnv('COOKIE_REFRESH_TOKEN_NAME', 'REFRESH_TOKEN');

// ==================================================
// 🛠️ CONFIGURACIONES OPCIONALES
// ==================================================

/**
 * Habilitar logs de debug
 * 
 * @default true en desarrollo, false en producción
 */
export const DEBUG_ENABLED = getBooleanEnv('DEBUG_ENABLED', process.env.NODE_ENV !== 'production');

/**
 * Registros por página por defecto
 * 
 * @default 50
 */
export const DEFAULT_PAGE_SIZE = getNumericEnv('DEFAULT_PAGE_SIZE', 50);

/**
 * Entorno de ejecución
 * 
 * @default 'development'
 */
export const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Indica si está en modo producción
 */
export const IS_PRODUCTION = NODE_ENV === 'production';

/**
 * Indica si está en modo desarrollo
 */
export const IS_DEVELOPMENT = NODE_ENV === 'development';

// ==================================================
// ✅ VALIDACIÓN DE CONFIGURACIÓN
// ==================================================

/**
 * Verifica que la configuración sea válida
 * Se ejecuta automáticamente al importar este módulo
 */
function validateConfig() {
  const errors: string[] = [];
  
  try {
    // Validar que FINDEX_API_URL sea una URL válida
    try {
      new URL(FINDEX_API_URL);
    } catch {
      errors.push(`FINDEX_API_URL no es una URL válida: "${FINDEX_API_URL}"`);
    }
    
    // Validar que BUSINESS_ID sea mayor a 0
    if (BUSINESS_ID <= 0) {
      errors.push(`BUSINESS_ID debe ser mayor a 0, recibido: ${BUSINESS_ID}`);
    }
    
    // Validar que JWT_ACCESS_TOKEN_EXPIRY sea positivo
    if (JWT_ACCESS_TOKEN_EXPIRY <= 0) {
      errors.push(`JWT_ACCESS_TOKEN_EXPIRY debe ser mayor a 0, recibido: ${JWT_ACCESS_TOKEN_EXPIRY}`);
    }
    
    // Validar que JWT_REFRESH_TOKEN_EXPIRY sea positivo
    if (JWT_REFRESH_TOKEN_EXPIRY <= 0) {
      errors.push(`JWT_REFRESH_TOKEN_EXPIRY debe ser mayor a 0, recibido: ${JWT_REFRESH_TOKEN_EXPIRY}`);
    }
    
    // Validar que COOKIE_SAME_SITE tenga un valor válido
    const validSameSiteValues = ['strict', 'lax', 'none'];
    if (!validSameSiteValues.includes(COOKIE_SAME_SITE)) {
      errors.push(
        `COOKIE_SAME_SITE debe ser uno de: ${validSameSiteValues.join(', ')}. ` +
        `Recibido: "${COOKIE_SAME_SITE}"`
      );
    }
    
    // Validar que DEFAULT_PAGE_SIZE sea razonable
    if (DEFAULT_PAGE_SIZE < 1 || DEFAULT_PAGE_SIZE > 1000) {
      errors.push(
        `DEFAULT_PAGE_SIZE debe estar entre 1 y 1000, recibido: ${DEFAULT_PAGE_SIZE}`
      );
    }
    
    if (errors.length > 0) {
      throw new Error(
        '❌ Errores en la configuración de entorno:\n' +
        errors.map(e => `  - ${e}`).join('\n')
      );
    }
    
    // Log de éxito solo en desarrollo
    if (IS_DEVELOPMENT && DEBUG_ENABLED) {
      console.log('✅ Configuración de entorno validada correctamente');
      console.log('📊 Variables configuradas:');
      console.log(`  - FINDEX_API_URL: ${FINDEX_API_URL}`);
      console.log(`  - BUSINESS_ID: ${BUSINESS_ID}`);
      console.log(`  - NODE_ENV: ${NODE_ENV}`);
      console.log(`  - JWT_ACCESS_TOKEN_EXPIRY: ${JWT_ACCESS_TOKEN_EXPIRY}s`);
      console.log(`  - JWT_REFRESH_TOKEN_EXPIRY: ${JWT_REFRESH_TOKEN_EXPIRY}s`);
    }
    
  } catch (error) {
    console.error('❌ Error al validar configuración de entorno:', error);
    
    // En producción, fallar rápido
    if (IS_PRODUCTION) {
      throw error;
    }
    
    // En desarrollo, mostrar advertencia pero permitir continuar
    console.warn('⚠️ La aplicación continuará, pero pueden existir errores.');
  }
}

// Validar configuración solo en servidor (no en cliente)
// Next.js ejecuta código en ambos contextos
if (typeof window === 'undefined') {
  validateConfig();
}

// ==================================================
// 📤 EXPORTS
// ==================================================

/**
 * Objeto con toda la configuración de entorno
 * Útil para debugging o logging
 */
export const ENV_CONFIG = {
  // API
  FINDEX_API_URL,
  BUSINESS_ID,
  
  // JWT
  JWT_ACCESS_TOKEN_EXPIRY,
  JWT_REFRESH_TOKEN_EXPIRY,
  
  // Cookies
  COOKIE_SECURE,
  COOKIE_SAME_SITE,
  COOKIE_ACCESS_TOKEN_NAME,
  COOKIE_REFRESH_TOKEN_NAME,
  
  // Opcionales
  DEBUG_ENABLED,
  DEFAULT_PAGE_SIZE,
  NODE_ENV,
  IS_PRODUCTION,
  IS_DEVELOPMENT,
} as const;

/**
 * Obtiene la configuración completa (útil para debugging)
 * Solo funciona en servidor
 */
export function getEnvConfig() {
  if (typeof window !== 'undefined') {
    console.warn('⚠️ getEnvConfig() solo debe usarse en el servidor');
    return null;
  }
  
  return ENV_CONFIG;
}

/**
 * Imprime la configuración en consola (solo desarrollo)
 */
export function printEnvConfig() {
  if (!IS_DEVELOPMENT) {
    console.warn('⚠️ printEnvConfig() solo funciona en desarrollo');
    return;
  }
  
  console.table(ENV_CONFIG);
}

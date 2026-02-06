// src/config/index.ts
/**
 * Punto de entrada centralizado para toda la configuración
 * @module config
 */

// Export de todas las constantes de entorno
export * from './env';

/**
 * Este archivo permite importar configuraciones de forma simplificada:
 * 
 * @example
 * // En lugar de:
 * import { FINDEX_API_URL } from '@/config/env';
 * 
 * // Puedes usar:
 * import { FINDEX_API_URL } from '@/config';
 */

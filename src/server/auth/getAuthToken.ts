// src/server/auth/getAuthToken.ts
import { cookies } from 'next/headers';

/**
 * Obtiene el Access Token de las cookies en Server Components o Server Actions
 * 
 * @returns El access token si existe, null si no está autenticado
 * 
 * @example
 * // En un Server Component
 * import { getAuthToken } from '@/server/auth/getAuthToken';
 * 
 * export default async function MyServerComponent() {
 *   const token = await getAuthToken();
 *   
 *   if (!token) {
 *     return <div>No autenticado</div>;
 *   }
 *   
 *   // Usar token para hacer peticiones autenticadas
 *   const response = await fetch('https://api.findex.com/data', {
 *     headers: {
 *       'Authorization': `Bearer ${token}`
 *     }
 *   });
 *   
 *   return <div>Datos...</div>;
 * }
 */
export async function getAuthToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('ACCESS_TOKEN')?.value;
  
  return token || null;
}

/**
 * Verifica si el usuario está autenticado en Server Components
 * 
 * @returns true si hay un token válido, false si no
 * 
 * @example
 * import { isAuthenticated } from '@/server/auth/getAuthToken';
 * 
 * export default async function ProtectedPage() {
 *   const authenticated = await isAuthenticated();
 *   
 *   if (!authenticated) {
 *     redirect('/login');
 *   }
 *   
 *   return <div>Contenido protegido</div>;
 * }
 */
export async function isAuthenticated(): Promise<boolean> {
  const token = await getAuthToken();
  return !!token;
}

/**
 * Obtiene el Refresh Token de las cookies (si existe)
 * Útil para implementar refresh automático más adelante
 * 
 * @returns El refresh token si existe, null si no
 */
export async function getRefreshToken(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get('REFRESH_TOKEN')?.value;
  
  return token || null;
}

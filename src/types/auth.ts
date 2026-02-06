// src/types/auth.ts
// Tipos para autenticación con Findex a través de Supabase

/**
 * Usuario autenticado desde Findex
 */
export interface User {
  id: string;
  username: string;
  full_name: string;
  email: string;
  is_active: boolean;
  userPortfolio_id: number;
  userPortfolio_name: string;
  business_id: number;
}

/**
 * Respuesta de autenticación exitosa desde Findex
 */
export interface AuthResponse {
  success: true;
  user: User;
  accessToken: string;
  refreshToken: string;
}

/**
 * Respuesta de error de autenticación
 */
export interface AuthErrorResponse {
  success: false;
  message: string;
}

/**
 * Respuesta de login desde nuestra API
 */
export interface LoginApiResponse {
  success: boolean;
  user?: User;
  message?: string;
}

/**
 * Respuesta de status desde nuestra API
 */
export interface StatusApiResponse {
  authenticated: boolean;
  user: User | null;
}

/**
 * Credenciales de login
 */
export interface LoginCredentials {
  username: string;
  password: string;
}

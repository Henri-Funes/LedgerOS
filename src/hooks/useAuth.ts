// src/hooks/useAuth.ts
"use client";

import { useEffect, useState, useCallback } from "react";
import type { User, LoginCredentials, LoginApiResponse, StatusApiResponse } from "@/types/auth";
import {
  logCheckStatusEnd,
  logCheckStatusError,
  logCheckStatusStart,
  logLoginCredentials,
  logLoginEnd,
  logLoginError,
  logLoginErrorMessage,
  logLoginFailure,
  logLoginParsedData,
  logLoginRequest,
  logLoginResponse,
  logLoginStart,
  logLoginSuccess,
  logLogoutEnd,
  logLogoutError,
  logLogoutStart,
  logLogoutSuccess,
  logMissingUserData,
  logNoActiveSession,
  logStatusReceived,
  logUserRecovered,
  logUserStored,
} from '@/debug/hooks/useAuthDebug';

interface UseAuthReturn {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  error: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export function useAuth(): UseAuthReturn {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Verifica si el usuario está autenticado
   */
  const checkAuthStatus = useCallback(async () => {
  logCheckStatusStart();
    try {
      const response = await fetch("/api/auth/status", {
        cache: "no-store",
      });
      
      const data: StatusApiResponse = await response.json();
      
      logStatusReceived({
        authenticated: data.authenticated,
        hasUser: !!data.user,
        username: data.user?.username,
      });
      
      // Si está autenticado Y tiene datos de usuario, guardarlos
      if (data.authenticated && data.user) {
        setUser(data.user);
  logUserRecovered(data.user.username);
      } else {
        setUser(null);
  logNoActiveSession();
      }
      
    } catch (error: unknown) {
      logCheckStatusError(error);
      setUser(null);
    } finally {
      setLoading(false);
      logCheckStatusEnd();
    }
  }, []);

  // Verificar estado de autenticación al montar
  useEffect(() => {
    checkAuthStatus();
  }, [checkAuthStatus]);

  /**
   * Iniciar sesión con username y password
   */
  const login = useCallback(async (credentials: LoginCredentials): Promise<boolean> => {
    logLoginStart();
    logLoginCredentials({
      username: credentials.username,
      passwordLength: credentials.password?.length,
    });
    
    setLoading(true);
    setError(null);

    try {
  logLoginRequest();
      
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(credentials),
      });

      logLoginResponse({
        status: response.status,
        ok: response.ok,
        statusText: response.statusText,
      });

      const data: LoginApiResponse = await response.json();
      
      logLoginParsedData({
        success: data.success,
        hasUser: !!data.user,
        message: data.message,
        user: data.user,
      });

      if (!response.ok || !data.success) {
        const errorMsg = data.message || "Error al iniciar sesión";
        logLoginFailure(errorMsg);
        setError(errorMsg);
        setUser(null);
        return false;
      }

      // Guardar usuario en el estado
      if (data.user) {
        logUserStored(data.user.username);
        setUser(data.user);
      } else {
        logMissingUserData();
      }

      logLoginSuccess();
      return true;

    } catch (error: unknown) {
      // Detectar errores de red (sin conexión a internet)
      const isNetworkError = error instanceof Error && (
        error.message.includes('fetch') || 
        error.message.includes('NetworkError') ||
        error.message.includes('Failed to fetch')
      );
      
      const errorMessage = isNetworkError 
        ? "No hay conexión a internet. Verifica tu red e intenta nuevamente." 
        : error instanceof Error ? error.message : "Error de red";
        
      logLoginError(error);
      logLoginErrorMessage(errorMessage);
      setError(errorMessage);
      setUser(null);
      return false;

    } finally {
      setLoading(false);
      logLoginEnd();
    }
  }, []);

  /**
   * Cerrar sesión
   */
  const logout = useCallback(async () => {
    logLogoutStart();
    setLoading(true);
    setError(null);

    try {
      await fetch("/api/auth/logout", {
        method: "POST",
      });

      logLogoutSuccess();
      setUser(null);

    } catch (error: unknown) {
      logLogoutError(error);
      setError("Error al cerrar sesión");
      
    } finally {
      setLoading(false);
      logLogoutEnd();
    }
  }, []);

  /**
   * Limpiar mensaje de error
   */
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const authState = {
    user,
    loading,
    isAuthenticated: !!user,
    error,
    login,
    logout,
    clearError,
  };

  // Log solo cuando cambia el estado de autenticación (no en cada render)
  // console.log('📊 [useAuth] Estado actual:', {
  //   isAuthenticated: authState.isAuthenticated,
  //   loading: authState.loading,
  //   username: user?.username,
  //   hasError: !!error
  // });

  return authState;
}

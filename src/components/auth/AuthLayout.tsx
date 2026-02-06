// src/components/auth/AuthLayout.tsx
"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import AppHeader from "@/components/AppHeader";
import Login from "@/components/auth/Login";
import { shell } from "@/styles/stylesHome";
import {
  logEffectRun,
  logRedirectFromLogin,
  logRenderContext,
} from '@/debug/componentsdebug/auth/AuthLayoutDebug';

type AuthLayoutProps = {
  children: React.ReactNode;
};

/**
 * Layout principal que maneja autenticación
 * 
 * - Si NO está autenticado: Muestra pantalla de Login
 * - Si SÍ está autenticado: Muestra AppHeader + contenido
 * 
 * El Login se muestra por encima de todo, sin AppHeader
 * El AppHeader se muestra en todas las páginas autenticadas
 */
export default function AuthLayout({ children }: AuthLayoutProps) {
  const { isAuthenticated, loading, user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  logRenderContext({
    isAuthenticated,
    loading,
    pathname,
    username: user?.username ?? null,
  });

  // Si está en /login y ya está autenticado, redirigir a dashboardHome
  useEffect(() => {
    logEffectRun({ loading, isAuthenticated, pathname });
    
    if (!loading && isAuthenticated && pathname === "/login") {
      logRedirectFromLogin();
      router.replace("/dashboardHome");
    }
  }, [isAuthenticated, loading, pathname, router]);

  // Mostrar loader mientras verifica autenticación
  if (loading) {
    return (
      <div className="min-h-screen grid place-items-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg mb-4 animate-pulse">
            <span className="text-3xl">🔐</span>
          </div>
          <h2 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
            LedgerOS
          </h2>
          <div className="flex items-center justify-center gap-2 text-gray-600 dark:text-gray-400">
            <svg 
              className="animate-spin h-5 w-5" 
              xmlns="http://www.w3.org/2000/svg" 
              fill="none" 
              viewBox="0 0 24 24"
            >
              <circle 
                className="opacity-25" 
                cx="12" 
                cy="12" 
                r="10" 
                stroke="currentColor" 
                strokeWidth="4"
              />
              <path 
                className="opacity-75" 
                fill="currentColor" 
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-sm">Verificando sesión...</span>
          </div>
        </div>
      </div>
    );
  }

  // Si NO está autenticado: Mostrar SOLO Login (sin AppHeader)
  if (!isAuthenticated) {
    return <Login redirectTo="/dashboardHome" showLogo={true} />;
  }

  // Si SÍ está autenticado: Mostrar AppHeader + Contenido
  return (
    <>
      {/* AppHeader global - visible en todas las páginas autenticadas */}
      <div className="no-print">
        <AppHeader />
      </div>

      {/* Contenido de la página */}
      <div className={shell}>
        {children}
      </div>
    </>
  );
}

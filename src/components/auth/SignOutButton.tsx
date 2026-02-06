// src/components/auth/SignOutButton.tsx
"use client";

import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { buttonClass, cn } from "@/styles/stylesHome";
import {
  logLogoutError,
  logLogoutStart,
  logRedirect,
} from '@/debug/componentsdebug/auth/SignOutButtonDebug';

type SignOutButtonProps = {
  className?: string;
  children?: React.ReactNode;
  variant?: "solid" | "outline" | "soft";
  redirectTo?: string;
  showIcon?: boolean;
  onLogoutSuccess?: () => void;
};

/**
 * Botón para cerrar sesión
 * Se integra con el hook useAuth para hacer logout
 */
export function SignOutButton({
  className,
  children = "Cerrar sesión",
  variant = "outline",
  redirectTo = "/",
  showIcon = true,
  onLogoutSuccess,
}: SignOutButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { logout, isAuthenticated } = useAuth();

  const handleLogout = async () => {
    setIsLoading(true);

    try {
  logLogoutStart();
      await logout();
      onLogoutSuccess?.();
      
  logRedirect(redirectTo);
      // 🔥 CLAVE: Usar redirección completa para limpiar el estado
      window.location.href = redirectTo;
    } catch (error) {
  logLogoutError(error);
      setIsLoading(false);
    }
    // No hacemos setIsLoading(false) aquí porque window.location.href recarga la página
  };

  // Si no está autenticado, no mostrar el botón
  if (!isAuthenticated) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleLogout}
      disabled={isLoading}
      className={cn(buttonClass(variant), className)}
    >
      {isLoading ? (
        <>
          <svg 
            className="animate-spin h-4 w-4" 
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
          <span>Saliendo...</span>
        </>
      ) : (
        <>
          {showIcon && <span className="text-lg">🚪</span>}
          <span>{children}</span>
        </>
      )}
    </button>
  );
}

export default SignOutButton;

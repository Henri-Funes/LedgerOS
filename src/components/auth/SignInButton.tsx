// src/components/auth/SignInButton.tsx
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { buttonClass, cn } from "@/styles/stylesHome";

type SignInButtonProps = {
  className?: string;
  children?: React.ReactNode;
  variant?: "solid" | "outline" | "soft";
  redirectTo?: string;
  showIcon?: boolean;
};

/**
 * Botón para iniciar sesión (redirige a página de login o abre modal)
 * Útil para navbars o páginas públicas
 */
export function SignInButton({
  className,
  children = "Iniciar sesión",
  variant = "solid",
  redirectTo = "/login",
  showIcon = true,
}: SignInButtonProps) {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  const handleClick = () => {
    if (!isAuthenticated) {
      router.push(redirectTo);
    }
  };

  // Si ya está autenticado, no mostrar el botón
  if (isAuthenticated) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className={cn(buttonClass(variant), className)}
    >
      {showIcon && <span className="text-lg">🔓</span>}
      <span>{children}</span>
    </button>
  );
}

type QuickLoginButtonProps = {
  username: string;
  password: string;
  className?: string;
  children?: React.ReactNode;
  variant?: "solid" | "outline" | "soft";
  redirectTo?: string;
  onSuccess?: () => void;
  onError?: (error: string) => void;
};

/**
 * Botón de login rápido (hace login directamente con credenciales)
 * Útil para testing o demos
 * 
 * ⚠️ NO USAR EN PRODUCCIÓN con credenciales hardcodeadas
 */
export function QuickLoginButton({
  username,
  password,
  className,
  children = "Login rápido",
  variant = "outline",
  redirectTo = "/",
  onSuccess,
  onError,
}: QuickLoginButtonProps) {
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const router = useRouter();

  const handleQuickLogin = async () => {
    setIsLoading(true);

    try {
      const success = await login({ username, password });

      if (success) {
        onSuccess?.();
        router.push(redirectTo);
      } else {
        onError?.("Credenciales inválidas");
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : "Error desconocido";
      onError?.(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleQuickLogin}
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
          <span>Iniciando...</span>
        </>
      ) : (
        <>
          <span className="text-lg">⚡</span>
          <span>{children}</span>
        </>
      )}
    </button>
  );
}

export default SignInButton;

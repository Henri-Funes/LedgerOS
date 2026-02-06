// src/components/auth/Login.tsx
"use client";

import { useState, FormEvent } from "react";
import { useAuth } from "@/hooks/useAuth";
import {
  logLoginFailure,
  logLoginResult,
  logLoginSuccess,
  logPasswordLength,
  logRedirect,
  logSubmitStart,
  logUsername,
} from '@/debug/componentsdebug/auth/LoginDebug';
import { 
  cn, 
  shell, 
  container, 
  tile, 
  tileInner, 
  tileIconWrap,
  heading,
  subheading,
  buttonClass 
} from "@/styles/stylesHome";

interface LoginProps {
  redirectTo?: string;
  showLogo?: boolean;
}

export default function Login({ 
  redirectTo = "/dashboardHome", 
  showLogo = true 
}: LoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { login, loading, error, clearError } = useAuth();

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    clearError();

    logSubmitStart();
    logUsername(username);
    logPasswordLength(password.length);

    const success = await login({ username, password });

    logLoginResult(success);

    if (success) {
      logLoginSuccess();
      logRedirect(redirectTo);
      
      // 🔥 CLAVE: Usar redirección completa para que la página cargue con la cookie
      // Esto evita problemas de timing con el estado de React
      window.location.href = redirectTo;
    } else {
      logLoginFailure();
      // El error ya está en el estado del hook, se mostrará en la UI
    }
  };

  return (
    <main className={cn(shell, "grid place-items-center bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950")}>
      <div className={cn(container, "max-w-md w-full")}>
        
        {/* Logo/Encabezado */}
        {showLogo && (
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-500 to-purple-600 shadow-lg mb-4">
              <span className="text-4xl">🔐</span>
            </div>
            <h1 className={cn(heading, "text-3xl")}>LedgerOS</h1>
            <p className={cn(subheading, "mt-2")}>
              Sistema de gestión contable
            </p>
          </div>
        )}

        {/* Tarjeta de Login */}
        <div className={cn(tile, "overflow-hidden shadow-xl border-2")}>
          <div className={cn(tileInner, "p-8")}>
            
            {/* Título del formulario */}
            <div className="text-center mb-6">
              <div className={cn(tileIconWrap, "mx-auto mb-4")} aria-hidden="true">
                <span className="text-3xl">👤</span>
              </div>
              <h2 className={cn(heading, "text-2xl")}>Iniciar Sesión</h2>
              <p className={cn(subheading, "mt-1")}>
                Ingresa tus credenciales para continuar
              </p>
            </div>

            {/* Formulario */}
            <form onSubmit={handleSubmit} className="space-y-5">
              
              {/* Campo Usuario */}
              <div>
                <label 
                  htmlFor="username" 
                  className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300"
                >
                  Usuario
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">👤</span>
                  </div>
                  <input
                    id="username"
                    type="text"
                    autoComplete="username"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    className={cn(
                      "block w-full pl-10 pr-4 py-3 rounded-xl",
                      "border-2 border-gray-200 dark:border-gray-700",
                      "bg-white dark:bg-gray-800",
                      "text-gray-900 dark:text-gray-100",
                      "placeholder-gray-400 dark:placeholder-gray-500",
                      "focus:border-blue-500 dark:focus:border-blue-400",
                      "focus:ring-2 focus:ring-blue-500/20",
                      "transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                    placeholder="Ingresa tu usuario"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Campo Contraseña */}
              <div>
                <label 
                  htmlFor="password" 
                  className="block text-sm font-medium mb-2 text-gray-700 dark:text-gray-300"
                >
                  Contraseña
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <span className="text-gray-400">🔒</span>
                  </div>
                  <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={cn(
                      "block w-full pl-10 pr-4 py-3 rounded-xl",
                      "border-2 border-gray-200 dark:border-gray-700",
                      "bg-white dark:bg-gray-800",
                      "text-gray-900 dark:text-gray-100",
                      "placeholder-gray-400 dark:placeholder-gray-500",
                      "focus:border-blue-500 dark:focus:border-blue-400",
                      "focus:ring-2 focus:ring-blue-500/20",
                      "transition-all duration-200",
                      "disabled:opacity-50 disabled:cursor-not-allowed"
                    )}
                    placeholder="Ingresa tu contraseña"
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Mensaje de Error Mejorado */}
              {error && (
                <div className="rounded-lg bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800 p-4 shadow-lg">
                  <div className="flex items-start gap-3">
                    <span className="text-2xl animate-bounce">⚠️</span>
                    <div className="flex-1">
                      <h3 className="text-base font-bold text-red-800 dark:text-red-200 mb-1">
                        ❌ Error de Autenticación
                      </h3>
                      <p className="text-sm text-red-700 dark:text-red-300 mb-2">
                        {error}
                      </p>
                      <details className="mt-2">
                        <summary className="text-xs text-red-600 dark:text-red-400 cursor-pointer hover:underline">
                          Ver posibles soluciones
                        </summary>
                        <ul className="mt-2 text-xs text-red-600 dark:text-red-400 list-disc list-inside space-y-1">
                          {error.toLowerCase().includes('conexión') || error.toLowerCase().includes('internet') || error.toLowerCase().includes('red') ? (
                            <>
                              <li>Verifica tu conexión WiFi o cable de red</li>
                              <li>Comprueba que tienes acceso a internet</li>
                              <li>Intenta recargar la página (F5)</li>
                              <li>Verifica que no estés detrás de un firewall o proxy restrictivo</li>
                            </>
                          ) : (
                            <>
                              <li>Verifica que el usuario sea correcto</li>
                              <li>Verifica que la contraseña sea correcta</li>
                              <li>Revisa la consola del navegador (F12) para más detalles</li>
                              <li>Contacta al administrador si el problema persiste</li>
                            </>
                          )}
                        </ul>
                      </details>
                    </div>
                  </div>
                </div>
              )}

              {/* Botón de Submit */}
              <button
                type="submit"
                disabled={loading}
                className={cn(
                  buttonClass("solid"),
                  "w-full py-3 text-base font-semibold",
                  "shadow-lg hover:shadow-xl",
                  "relative overflow-hidden group",
                  loading && "cursor-wait"
                )}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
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
                    Iniciando sesión...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    <span>Iniciar Sesión</span>
                    <span className="text-xl">→</span>
                  </span>
                )}
              </button>

            </form>

            {/* Información adicional */}
            <div className="mt-6 text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                ¿Problemas para acceder? Contacta al administrador
              </p>
            </div>

          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            © {new Date().getFullYear()} LedgerOS. Todos los derechos reservados.
          </p>
        </div>

      </div>
    </main>
  );
}

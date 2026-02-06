// src/app/layout.tsx
import "./globals.css";
import Script from "next/script";
import { PreferencesProvider } from "@/contexts/preferencesContext";
import AuthLayout from "@/components/auth/AuthLayout";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="scheme-light dark:scheme-dark" suppressHydrationWarning>
      <head>
        <Script id="theme-init" strategy="beforeInteractive">
          {`
            try {
              var r = document.documentElement;
              r.classList.add('theme-init');
              var saved = localStorage.getItem('theme');
              var theme = saved || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
              r.classList.toggle('dark', theme === 'dark');
              r.setAttribute('data-theme', theme);
              r.classList.remove('theme-init');
            } catch {}
          `}
        </Script>
      </head>
      <body>
        <PreferencesProvider>
          {/* AuthLayout maneja login y AppHeader automáticamente */}
          <AuthLayout>
            {children}
          </AuthLayout>
        </PreferencesProvider>
      </body>
    </html>
  );
}

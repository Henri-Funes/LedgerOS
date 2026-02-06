// src/app/login/page.tsx
import Login from "@/components/auth/Login";

export const metadata = {
  title: "Iniciar Sesión - LedgerOS",
  description: "Accede a tu cuenta de LedgerOS",
};

export default function LoginPage() {
  return <Login redirectTo="/" showLogo={true} />;
}

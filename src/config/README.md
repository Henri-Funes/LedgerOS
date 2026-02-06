# 🔧 Sistema de Configuración

> Documentación del sistema centralizado de variables de entorno

---

## 📋 Descripción

Este directorio contiene el sistema centralizado de configuración de variables de entorno para Hermaco LedgerOS.

### Archivos

- **`env.ts`**: Configuración principal con validación automática
- **`index.ts`**: Punto de entrada para imports simplificados

---

## 🚀 Uso Básico

### Importar Configuración

```typescript
// Forma recomendada (desde index)
import { FINDEX_API_URL, BUSINESS_ID } from "@/config";

// También funciona
import { FINDEX_API_URL, BUSINESS_ID } from "@/config/env";
```

### Variables Disponibles

#### 🌐 Backend API

```typescript
import { FINDEX_API_URL, BUSINESS_ID } from "@/config";

// URL base del backend Findex
// Ejemplo: 'https://hermaco.findexbusiness.com'
console.log(FINDEX_API_URL);

// ID del negocio
// Ejemplo: 3
console.log(BUSINESS_ID);
```

#### 🔒 JWT y Autenticación

```typescript
import { JWT_ACCESS_TOKEN_EXPIRY, JWT_REFRESH_TOKEN_EXPIRY } from "@/config";

// Duración del Access Token en segundos (default: 3600)
console.log(JWT_ACCESS_TOKEN_EXPIRY);

// Duración del Refresh Token en segundos (default: 604800)
console.log(JWT_REFRESH_TOKEN_EXPIRY);
```

#### 🍪 Configuración de Cookies

```typescript
import {
  COOKIE_SECURE,
  COOKIE_SAME_SITE,
  COOKIE_ACCESS_TOKEN_NAME,
  COOKIE_REFRESH_TOKEN_NAME,
} from "@/config";

// Usar cookies seguras (true en producción)
res.cookies.set(COOKIE_ACCESS_TOKEN_NAME, token, {
  httpOnly: true,
  secure: COOKIE_SECURE,
  sameSite: COOKIE_SAME_SITE,
  maxAge: JWT_ACCESS_TOKEN_EXPIRY,
});
```

#### 🛠️ Configuración General

```typescript
import {
  DEBUG_ENABLED,
  DEFAULT_PAGE_SIZE,
  NODE_ENV,
  IS_PRODUCTION,
  IS_DEVELOPMENT,
} from "@/config";

// Habilitar logs de debug
if (DEBUG_ENABLED) {
  console.log("Debug mode enabled");
}

// Registros por página
const perPage = DEFAULT_PAGE_SIZE; // 50

// Entorno
console.log(NODE_ENV); // 'development' | 'production' | 'test'

// Helpers
if (IS_PRODUCTION) {
  // Lógica específica de producción
}

if (IS_DEVELOPMENT) {
  // Lógica específica de desarrollo
}
```

---

## 📝 Ejemplos de Uso

### Ejemplo 1: API Route

```typescript
// src/app/api/auth/login/route.ts
import { NextResponse } from "next/server";
import {
  FINDEX_API_URL,
  BUSINESS_ID,
  JWT_ACCESS_TOKEN_EXPIRY,
  COOKIE_SECURE,
  COOKIE_SAME_SITE,
} from "@/config";

export async function POST(req: Request) {
  const { username, password } = await req.json();

  // Usar variables de entorno
  const authUrl = `${FINDEX_API_URL}/api/login`;

  const response = await fetch(authUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      username,
      password,
      business_id: BUSINESS_ID, // No hardcodeado
    }),
  });

  const data = await response.json();

  const res = NextResponse.json({ success: true });

  // Configurar cookies con variables de entorno
  res.cookies.set("ACCESS_TOKEN", data.accessToken, {
    httpOnly: true,
    secure: COOKIE_SECURE,
    sameSite: COOKIE_SAME_SITE,
    path: "/",
    maxAge: JWT_ACCESS_TOKEN_EXPIRY,
  });

  return res;
}
```

### Ejemplo 2: Server Service

```typescript
// src/server/listing/service.ts
import { getAuthToken } from "@/server/auth";
import { FINDEX_API_URL } from "@/config";

export async function fetchAccountsCatalog(page: number = 1) {
  const token = await getAuthToken();

  if (!token) {
    throw new Error("No autenticado");
  }

  // Usar URL de variable de entorno
  const url = `${FINDEX_API_URL}/api/catalogo-de-cuentas?page=${page}`;

  const response = await fetch(url, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  return response.json();
}
```

### Ejemplo 3: Debugging

```typescript
// src/app/api/some-route/route.ts
import { DEBUG_ENABLED, getEnvConfig } from "@/config";

export async function GET() {
  if (DEBUG_ENABLED) {
    console.log("🔍 Configuración actual:", getEnvConfig());
  }

  // Tu lógica...
}
```

---

## ⚙️ Variables de Entorno Requeridas

### Archivo `.env.local`

```env
# Backend API (REQUERIDO)
FINDEX_API_URL=https://your-backend-api.com
BUSINESS_ID=1

# JWT (Opcional - usa defaults)
JWT_ACCESS_TOKEN_EXPIRY=3600
JWT_REFRESH_TOKEN_EXPIRY=604800

# Cookies (Opcional - usa defaults)
COOKIE_SECURE=true
COOKIE_SAME_SITE=lax

# General (Opcional - usa defaults)
NODE_ENV=development
DEBUG_ENABLED=true
DEFAULT_PAGE_SIZE=50
```

---

## 🔒 Validación Automática

El sistema valida automáticamente todas las variables al importar el módulo:

### Validaciones Realizadas

1. ✅ **FINDEX_API_URL**: Debe ser una URL válida
2. ✅ **BUSINESS_ID**: Debe ser un número mayor a 0
3. ✅ **JWT_ACCESS_TOKEN_EXPIRY**: Debe ser positivo
4. ✅ **JWT_REFRESH_TOKEN_EXPIRY**: Debe ser positivo
5. ✅ **COOKIE_SAME_SITE**: Debe ser 'strict', 'lax' o 'none'
6. ✅ **DEFAULT_PAGE_SIZE**: Debe estar entre 1 y 1000

### Comportamiento de Errores

**En desarrollo**: Muestra advertencia pero permite continuar
**En producción**: Lanza error y detiene la aplicación

### Ejemplo de Error

```
❌ Errores en la configuración de entorno:
  - FINDEX_API_URL no es una URL válida: "not-a-url"
  - BUSINESS_ID debe ser mayor a 0, recibido: 0
```

---

## 🛡️ Seguridad

### Buenas Prácticas

✅ **SÍ hacer**:

- Usar variables de entorno para datos sensibles
- Validar tipos y rangos de valores
- Usar valores por defecto razonables
- Documentar cada variable

❌ **NO hacer**:

- Hardcodear valores sensibles
- Commitear `.env.local` al repositorio
- Usar fallbacks con datos reales
- Exponer variables en el cliente

### Solo Servidor

Este módulo **solo debe usarse en el servidor** (Server Components, API Routes, Server Actions).

```typescript
// ✅ Correcto (servidor)
export async function GET() {
  const url = FINDEX_API_URL;
  // ...
}

// ❌ Incorrecto (cliente)
("use client");
export default function MyComponent() {
  const url = FINDEX_API_URL; // No funcionará
}
```

---

## 🧪 Testing

### Verificar Configuración

```typescript
import { printEnvConfig } from "@/config";

// En desarrollo, imprime toda la configuración
printEnvConfig();
```

### Test de Variable Faltante

```bash
# Renombrar .env.local temporalmente
mv .env.local .env.local.backup

# Intentar iniciar (debe fallar)
npm run dev

# Restaurar
mv .env.local.backup .env.local
```

---

## 📚 Referencias

- [Next.js Environment Variables](https://nextjs.org/docs/basic-features/environment-variables)
- [Security Best Practices](https://owasp.org/www-project-secure-coding-practices-quick-reference-guide/)

---

## 🔄 Migración desde Hardcoded

Si estás migrando desde valores hardcodeados, consulta:

- **`MIGRATION_PLAN.md`**: Plan detallado paso a paso
- **`MIGRATION_QUICKSTART.md`**: Guía rápida de 15 minutos
- **`MIGRATION_CHECKLIST.md`**: Checklist visual de progreso

---

**Última actualización**: 6 de febrero de 2026

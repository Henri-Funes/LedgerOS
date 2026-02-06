# 📊 LedgerOS

> Sistema moderno de gestión contable y financiera con integración a ERP externo

[![Next.js](https://img.shields.io/badge/Next.js-16.0-black)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-blue)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)](https://www.typescriptlang.org/)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.1-38bdf8)](https://tailwindcss.com/)

---

## 📋 Tabla de Contenidos

- [Descripción](#-descripción)
- [Características](#-características-principales)
- [Inicio Rápido](#-inicio-rápido)
- [Arquitectura](#-arquitectura-del-proyecto)
- [Stack Tecnológico](#-stack-tecnológico)
- [Estructura de Datos](#-estructura-de-datos)
- [Desarrollo](#-desarrollo)
- [Seguridad](#-seguridad)
- [Roadmap](#-roadmap)
- [Screenshots](#-screenshots)
- [Licencia](#-licencia)

---

## 🎯 Descripción

**LedgerOS** es una aplicación web empresarial diseñada para la gestión integral de operaciones contables y financieras. Construida con tecnologías modernas, ofrece una interfaz intuitiva y responsive para el manejo de catálogos de cuentas, comprobantes contables, reportes financieros y análisis en tiempo real.

---

## 🌟 Características Principales

### 🔐 Autenticación y Seguridad

- Sistema JWT con cookies httpOnly
- Refresh tokens automáticos
- Validación server-side de todas las peticiones
- Protección CSRF con SameSite cookies

### 📚 Gestión Contable

- **Catálogo de Cuentas**: Gestión completa del plan contable con clasificación automática
- **Comprobantes Contables**: Visualización detallada de movimientos bancarios y asientos contables
- **Sistema de múltiples modales**: Abre hasta 5 comprobantes simultáneamente
- **Búsqueda inteligente**: Por código, nombre, fecha, tipo y concepto

### 📊 Reportes y Análisis

- **Balance General**: Comparativa por períodos con saldos deudores y acreedores
- **Estado de Resultados**: Análisis de ingresos, costos y utilidades
- **Reportes Históricos**: Consulta de operaciones y movimientos de períodos anteriores
- **Dashboard Financiero**: Indicadores clave y métricas en tiempo real
- **Exportación**: Generación de reportes en PDF y Excel

### 🎨 Experiencia de Usuario

- **Modo Oscuro/Claro**: Tema personalizable según preferencias del usuario
- **Responsive Design**: Optimizado para escritorio, tablet y móvil
- **Alto Rendimiento**: Paginación eficiente y carga optimizada de datos
- **Interfaz Intuitiva**: Diseño moderno y fácil de usar

---

## 🚀 Inicio Rápido

### Requisitos Previos

- **Node.js**: v20.x o superior
- **npm**: v10.x o superior (incluido con Node.js)
- **Git**: Para clonar el repositorio

### Instalación

1. **Clonar el repositorio**

   ```bash
   git clone https://github.com/Henri-Funes/LedgerOS.git
   cd LedgerOS
   ```

2. **Instalar dependencias**

   ```bash
   npm install
   ```

3. **Configurar variables de entorno**

   Crea un archivo `.env.local` en la raíz del proyecto:

   ```env
   # Backend API (reemplaza con la URL de tu backend)
   FINDEX_API_URL=https://ejemplo.backend.com
   BUSINESS_ID=1

   # JWT Configuration
   JWT_ACCESS_TOKEN_EXPIRY=3600
   JWT_REFRESH_TOKEN_EXPIRY=604800

   # Cookie Settings
   COOKIE_SECURE=false
   COOKIE_SAME_SITE=lax

   # Company Branding
   COMPANY_NAME=Your Company Name
   NEXT_PUBLIC_COMPANY_NAME=Your Company Name
   NEXT_PUBLIC_APP_NAME=LedgerOS

   # Environment
   NODE_ENV=development
   ```

4. **Ejecutar en modo desarrollo**

   ```bash
   npm run dev
   ```

   La aplicación estará disponible en [http://localhost:3000](http://localhost:3000)

### Compilación para Producción

```bash
npm run build
npm start
```

---

## 🏗️ Arquitectura del Proyecto

```
hermaco-LedgerOS/
├── src/
│   ├── app/                          # Rutas y páginas (App Router de Next.js)
│   │   ├── api/                      # API Routes
│   │   │   ├── auth/                 # Autenticación (login, logout, status)
│   │   │   ├── catalogo-de-cuentas/  # Endpoints del catálogo contable
│   │   │   ├── fx/                   # Tipo de cambio
│   │   │   └── v1/                   # API versión 1
│   │   ├── dashboardHome/            # Dashboard principal
│   │   ├── login/                    # Página de inicio de sesión
│   │   ├── querisFinance/            # Consultas financieras
│   │   │   ├── financialanalysis/    # Análisis financiero
│   │   │   ├── IncomeAndCost/        # Ingresos y costos
│   │   │   ├── movements/            # Movimientos
│   │   │   └── vouchers/             # Comprobantes
│   │   └── reports/                  # Reportes
│   │       ├── routeBalanceReport/
│   │       ├── routeGeneralList/
│   │       ├── routeHistoricalReports/
│   │       └── routeTransactionReport/
│   ├── components/                   # Componentes React reutilizables
│   │   ├── auth/                     # Componentes de autenticación
│   │   ├── files/                    # Utilidades (calculadora, conversor)
│   │   ├── querisFinance/            # Componentes de consultas
│   │   └── reports/                  # Componentes de reportes
│   ├── contexts/                     # Contextos de React
│   ├── debug/                        # Sistema de logging para desarrollo
│   ├── hooks/                        # Custom React Hooks
│   ├── lib/                          # Librerías y utilidades
│   │   ├── accounting/               # Clasificador contable
│   │   └── pdf/                      # Generación de PDFs
│   ├── server/                       # Lógica del servidor
│   │   ├── auth/                     # Autenticación server-side
│   │   ├── listing/                  # Servicios de listados
│   │   └── transaction/              # Servicios de transacciones
│   ├── styles/                       # Estilos globales y temas
│   └── types/                        # Definiciones TypeScript
├── public/                           # Archivos estáticos
├── .env.local                        # Variables de entorno (no versionado)
├── next.config.ts                    # Configuración de Next.js
├── tailwind.config.ts                # Configuración de Tailwind
└── tsconfig.json                     # Configuración de TypeScript
```

---

## 🛠️ Stack Tecnológico

### Frontend

| Tecnología                                    | Versión | Descripción                                |
| --------------------------------------------- | ------- | ------------------------------------------ |
| [Next.js](https://nextjs.org/)                | 16      | Framework React con App Router y Turbopack |
| [React](https://react.dev/)                   | 19      | Biblioteca de interfaz de usuario          |
| [TypeScript](https://www.typescriptlang.org/) | 5       | Tipado estático                            |
| [TailwindCSS](https://tailwindcss.com/)       | 4       | Framework CSS utilitario                   |
| [Lucide React](https://lucide.dev/)           | -       | Iconos SVG modernos                        |

### Backend

| Tecnología                                                                                       | Descripción                     |
| ------------------------------------------------------------------------------------------------ | ------------------------------- |
| [Next.js API Routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) | Endpoints RESTful               |
| [JWT (jsonwebtoken)](https://github.com/auth0/node-jsonwebtoken)                                 | Autenticación con tokens        |
| Cookies httpOnly                                                                                 | Almacenamiento seguro de tokens |

### Utilidades

| Librería                                                   | Descripción              |
| ---------------------------------------------------------- | ------------------------ |
| [pdfmake](http://pdfmake.org/)                             | Generación de PDFs       |
| [xlsx](https://github.com/SheetJS/sheetjs)                 | Exportación a Excel      |
| [react-to-print](https://github.com/gregnb/react-to-print) | Impresión de componentes |

### Desarrollo

| Herramienta                                        | Descripción                  |
| -------------------------------------------------- | ---------------------------- |
| [ESLint](https://eslint.org/)                      | Linter de código             |
| [TypeScript ESLint](https://typescript-eslint.io/) | Reglas de TypeScript         |
| [Turbopack](https://turbo.build/pack)              | Compilador de alta velocidad |

---

## 📁 Estructura de Datos

### Modelo de Cuenta Contable

```typescript
interface AccountData {
  CUENTA: number; // Código de la cuenta
  NOMBRECTA: string; // Nombre descriptivo
  TIPOCTA: string; // Tipo: 'A' (Activo), 'P' (Pasivo)
  CLASECTA: string; // Clase: 'A', 'P', 'C', 'I', 'G'
  NIVELCTA: number; // Nivel jerárquico (1, 2, 3...)
  SALDOINI?: number | null; // Saldo inicial
}
```

### Modelo de Comprobante

```typescript
interface BankMovement {
  id: number;
  numero: string;
  tipo: string;
  fecha: string;
  concepto: string;
  estado: string;
  referencia: string;
  titular: string;
  cuenta_banco_nombre: string;
  moneda: string;
}
```

---

## 🔧 Desarrollo

### Scripts Disponibles

```bash
# Desarrollo con hot-reload
npm run dev

# Compilar para producción
npm run build

# Ejecutar versión de producción
npm start

# Lint del código
npm run lint
```

### 🐛 Debugging

El sistema incluye logging inteligente que **solo se activa en desarrollo**:

```typescript
// Los logs se desactivan automáticamente en producción
const DEBUG_ENABLED = process.env.NODE_ENV !== "production";
```

#### Ver Logs en Desarrollo

1. **Frontend**: Abre DevTools → Console
2. **Backend**: Revisa la terminal donde corre `npm run dev`

Los logs están categorizados por módulo: `[hooks/useAuth]`, `[API Catalogo]`, etc.

---

## 🔐 Seguridad

### Autenticación

- **Tokens JWT**: Almacenados en cookies httpOnly
- **Refresh Tokens**: Renovación automática de sesiones
- **Validación server-side**: Todas las peticiones verifican autenticación
- **Protección CSRF**: SameSite cookies

### Variables Sensibles

Las credenciales y URLs se almacenan en variables de entorno (`.env.local`), nunca en el código fuente.

---

## 🗺️ Roadmap

### ✅ Completado

- [x] Sistema de autenticación JWT
- [x] Catálogo de cuentas con búsqueda y filtros
- [x] Comprobantes con sistema de múltiples modales
- [x] Generación de PDFs personalizados
- [x] Modo oscuro/claro
- [x] Responsive design

### 🚧 En Desarrollo

- [ ] Dashboard de análisis financiero mejorado
- [ ] Reportes de flujo de efectivo
- [ ] Notificaciones en tiempo real
- [ ] Módulo de presupuestos

### 💡 Planeado

- [ ] API pública documentada
- [ ] Mobile app (React Native)
- [ ] Integración con sistemas externos
- [ ] Módulo de auditoría completo

---

## 📸 Screenshots

### Inicio de Sesión

<div align="center">
  <img src="src/screenshot/login.png" alt="Pantalla de Login" width="800"/>
  <p><em>Sistema de autenticación con JWT y diseño moderno</em></p>
</div>

---

### Dashboard Principal

<div align="center">
  <img src="src/screenshot/dashboard.png" alt="Dashboard" width="800"/>
  <p><em>Vista general con accesos rápidos y métricas clave</em></p>
</div>

---

### Catálogo de Cuentas

<div align="center">
  <img src="src/screenshot/catalogo-de-cuentas.png" alt="Catálogo de Cuentas" width="800"/>
  <p><em>Gestión del plan contable con búsqueda y filtros avanzados</em></p>
</div>

---

### Módulo de Contabilidad

<div align="center">
  <img src="src/screenshot/contabilidad.png" alt="Contabilidad" width="800"/>
  <p><em>Movimientos y comprobantes contables</em></p>
</div>

---

### Consulta de Partidas

<div align="center">
  <img src="src/screenshot/partidas.png" alt="Partidas" width="800"/>
  <p><em>Detalle de partidas contables con debe y haber</em></p>
</div>

---

### Módulo de Consultas

<div align="center">
  <img src="src/screenshot/consultas.png" alt="Consultas" width="800"/>
  <p><em>Consultas financieras y análisis de datos</em></p>
</div>

---

### Auxiliar de Bancos

<div align="center">
  <img src="src/screenshot/bancos-data-ejemplo.png" alt="Auxiliar de Bancos" width="800"/>
  <p><em>Gestión y conciliación bancaria con datos de ejemplo</em></p>
</div>

---

### Módulo de Reportería

<div align="center">
  <img src="src/screenshot/reporteria.png" alt="Reportería" width="800"/>
  <p><em>Generación de reportes financieros en PDF y Excel</em></p>
</div>

---

### Herramientas

<div align="center">
  <img src="src/screenshot/herramientas.png" alt="Herramientas" width="800"/>
  <p><em>Calculadora, convertidor de moneda y utilidades</em></p>
</div>

---

## � Licencia

Este proyecto fue desarrollado originalmente por **Henri Funes** como parte de prácticas profesionales/servicio social para CENTRO INDUSTRIAL HERMACO, S.A. DE C.V.

### Términos de Uso

- **Uso Libre**: Este software es de uso libre y puede ser modificado, distribuido y utilizado sin restricciones.
- **Propiedad Intelectual**: La autoría y derechos del código fuente permanecen con el desarrollador original.
- **Producción**: Una copia funcional está en producción para uso de HERMACO, quien puede modificarla según sus necesidades.
- **Sin Garantías**: Este software se proporciona "tal cual", sin garantías de ningún tipo.

El proyecto se encuentra actualmente en **mantenimiento** por parte de HERMACO para su instalación en producción.

---

**¡Gracias por usar LedgerOS! 🚀**

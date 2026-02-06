# 🏦 Módulo de Bancos

Esta carpeta contiene la configuración de bancos del sistema.

## 📁 Estructura

```
src/data/banks/
├── banksConfig.ts      # Configuración de bancos y cuentas
└── README.md          # Este archivo
```

## 🎯 Propósito

Este módulo contiene el mapeo entre códigos de cuenta contable y la información bancaria asociada (nombre del banco, número de chequera, etc.).

## 🔧 Configuración

La configuración actual incluye 8 bancos principales:

- Banco Agrícola
- Banco de América Central
- Banco Promérica
- Banco Davivienda
- Banco Hipotecario
- Banco Cuscatlán

## 📝 Uso

```typescript
import { getBankInfo, getAllBanks, isBankAccount } from '@/data/banks/banksConfig';

// Obtener información de un banco específico
const bank = getBankInfo('110103010401');
console.log(bank?.bancos); // "BANCO AGRICOLA"

// Verificar si un código es de banco
if (isBankAccount('110103010401')) {
  // Es una cuenta bancaria
}

// Obtener todos los bancos
const allBanks = getAllBanks();
```

## ⚠️ Importante

Esta carpeta puede ser **removida fácilmente** si en el futuro la configuración de bancos se mueve a:
- Base de datos
- API externa
- Servicio de configuración centralizado

Para eliminar este módulo:
1. Borrar la carpeta `/src/data/banks/`
2. Actualizar las importaciones en `/src/components/querisFinance/auxiliarBancos.tsx`
3. Conectar con la nueva fuente de datos

## 🔄 Actualización

Para agregar o modificar bancos, edita el archivo `banksConfig.ts`:

```typescript
export const BANKS_CONFIG: Record<string, Omit<BankInfo, 'codigo'>> = {
  "CODIGO_CUENTA": {
    bancos: "NOMBRE DEL BANCO",
    chequeras: "NOMBRE DE LA CHEQUERA O null"
  },
  // ... más bancos
};
```

## 🚀 Features

- ✅ Mapeo código → información bancaria
- ✅ Funciones helper para consultas
- ✅ TypeScript con tipos completos
- ✅ Fácil de mantener y actualizar
- ✅ Diseñado para ser reemplazado sin impacto

---

**Última actualización**: Enero 2026

// src/lib/accounting/__tests__/accountClassifier.test.ts
// Este archivo contiene ejemplos de uso del clasificador contable

import { classifyAccount } from '../accountClassifier';

/**
 * Ejemplos de clasificación de cuentas
 * Ejecuta este archivo para ver ejemplos de cómo funcionan las clasificaciones
 */

// Ejemplos de cuentas típicas del plan contable
const exampleAccounts = [
  { codigo: '1', nombre: 'ACTIVO' },
  { codigo: '1.01', nombre: 'ACTIVO CORRIENTE' },
  { codigo: '1.01.001', nombre: 'CAJA' },
  { codigo: '2', nombre: 'PASIVO' },
  { codigo: '2.01', nombre: 'PASIVO CORRIENTE' },
  { codigo: '3', nombre: 'CAPITAL/PATRIMONIO' },
  { codigo: '4', nombre: 'INGRESOS' },
  { codigo: '4.01', nombre: 'VENTAS' },
  { codigo: '5', nombre: 'COSTO DE VENTAS' },
  { codigo: '6', nombre: 'GASTOS OPERATIVOS' },
  { codigo: '7', nombre: 'CUENTAS DE ORDEN' },
];

console.log('\n📊 EJEMPLOS DE CLASIFICACIÓN CONTABLE\n');
console.log('='.repeat(70));

exampleAccounts.forEach(account => {
  const classification = classifyAccount(account.codigo);
  
  console.log(`\nCuenta: ${account.codigo} - ${account.nombre}`);
  console.log(`  ├─ Clase: ${classification.clase || '(vacío)'} → ${classification.claseNombre}`);
  console.log(`  ├─ Tipo: ${classification.tipo || '(vacío)'} → ${classification.tipoNombre}`);
  console.log(`  └─ Estado Financiero: ${classification.estadoFinanciero}`);
});

console.log('\n' + '='.repeat(70));
console.log('\n✅ Clasificación completada\n');


// src/lib/accounting/accountClassifier.ts

/**
 * Determina la clase contable (A, P, C, I, G) basada en el código de cuenta
 * según el plan contable estándar
 * 
 * @param codigo - Código de la cuenta (ej: "1", "2.1", "4.01.01")
 * @returns Letra de clasificación o vacío para cuentas especiales
 */
export function determineAccountClass(codigo: string): string {
  // Obtener el primer dígito del código
  const firstDigit = codigo.charAt(0);
  
  switch (firstDigit) {
    case '1':
      return 'A'; // Activo
    case '2':
      return 'P'; // Pasivo
    case '3':
      return 'C'; // Capital/Patrimonio
    case '4':
      return 'I'; // Ingresos
    case '5':
    case '6':
      return 'G'; // Gastos/Costos (5: Costos de Venta, 6: Gastos Operativos)
    case '7':
    case '8':
    case '9':
      return '';  // Cuentas de orden/puente/controles
    case '0':
      return '';  // Cuentas especiales
    default:
      return '';  // Sin clasificación
  }
}

/**
 * Determina el tipo contable (A: deudora, P: acreedora) basado en la clase
 * 
 * @param clase - Clase contable (A, P, C, I, G)
 * @returns 'A' para deudora o 'P' para acreedora
 */
export function determineAccountType(clase: string): string {
  switch (clase) {
    case 'A': // Activo
    case 'G': // Gastos/Costos
      return 'A'; // Naturaleza deudora (aumenta por Debe)
    
    case 'P': // Pasivo
    case 'C': // Capital/Patrimonio
    case 'I': // Ingresos
      return 'P'; // Naturaleza acreedora (aumenta por Haber)
    
    default:
      return ''; // Sin tipo definido para cuentas especiales
  }
}

/**
 * Información completa de clasificación contable
 */
export interface AccountClassification {
  /** Clase contable: A, P, C, I, G o vacío */
  clase: string;
  /** Tipo: A (deudora) o P (acreedora) */
  tipo: string;
  /** Nombre descriptivo de la clase */
  claseNombre: string;
  /** Nombre descriptivo del tipo */
  tipoNombre: string;
  /** Estado financiero donde aparece */
  estadoFinanciero: string;
}

/**
 * Clasifica una cuenta completa con toda su información
 * 
 * @param codigo - Código de la cuenta
 * @returns Objeto con información completa de clasificación
 */
export function classifyAccount(codigo: string): AccountClassification {
  const clase = determineAccountClass(codigo);
  const tipo = determineAccountType(clase);
  
  // Mapeo de nombres descriptivos
  const claseNombres: Record<string, string> = {
    'A': 'Activo',
    'P': 'Pasivo',
    'C': 'Capital/Patrimonio',
    'I': 'Ingresos',
    'G': 'Gastos/Costos',
    '': 'Sin clasificación'
  };
  
  const tipoNombres: Record<string, string> = {
    'A': 'Deudora',
    'P': 'Acreedora',
    '': 'Sin tipo'
  };
  
  const estadosFinancieros: Record<string, string> = {
    'A': 'Balance General',
    'P': 'Balance General',
    'C': 'Balance General',
    'I': 'Estado de Resultados',
    'G': 'Estado de Resultados',
    '': 'No aplica'
  };
  
  return {
    clase,
    tipo,
    claseNombre: claseNombres[clase] || 'Sin clasificación',
    tipoNombre: tipoNombres[tipo] || 'Sin tipo',
    estadoFinanciero: estadosFinancieros[clase] || 'No aplica'
  };
}

/**
 * Extrae el primer dígito del código de cuenta
 * Útil para agrupaciones y reportes
 */
export function getAccountGroup(codigo: string): number {
  return parseInt(codigo.charAt(0)) || 0;
}

/**
 * Determina el nivel de profundidad de una cuenta por su código
 * Ej: "1" = nivel 1, "1.01" = nivel 2, "1.01.001" = nivel 3
 */
export function calculateAccountLevel(codigo: string): number {
  // Si el código contiene puntos, contar los segmentos
  if (codigo.includes('.')) {
    return codigo.split('.').length;
  }
  
  // Si no tiene puntos, es nivel 1
  return 1;
}

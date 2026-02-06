// src/data/banks/banksConfig.ts
/**
 * Configuración de bancos del sistema
 * Esta estructura mapea códigos de cuenta con información bancaria
 * 
 * NOTA: Este archivo puede ser removido fácilmente si la configuración
 * de bancos se mueve a base de datos o API externa
 */

export interface BankInfo {
  codigo: string;
  bancos: string;
  chequeras: string | null;
}

export const BANKS_CONFIG: Record<string, Omit<BankInfo, 'codigo'>> = {
  "110103010401": {
    bancos: "BANCO AGRICOLA",
    chequeras: "Banco Agricola, S.A."
  },
  "110103010701": {
    bancos: "BANCO DE AMÉRICA CENTRAL, S.A.",
    chequeras: "BANCO DE AMÉRICA CENTRAL, S.A."
  },
  "110103011002": {
    bancos: "BANCO PROMÉRICA, S.A.",
    chequeras: "BANCO PROMÉRICA, S.A."
  },
  "110103010102": {
    bancos: "BANCO DAVIVIENDA, 006030017600",
    chequeras: "BANCO DAVIVIENDA SALVADOREÑO, S.A."
  },
  "110103010601": {
    bancos: "BANCO HIPOTECARIO DE EL SALVADOR,S.A.,00120106348",
    chequeras: "BANCO HIPOTECARIO DE EL SALVADOR, S. A."
  },
  "110103010501": {
    bancos: "BANCO CUSCATLÁN, S.A., 0409-00090",
    chequeras: "BANCO CUSCATLÁN DE EL SALVADOR, S.A."
  },
  "110103010301": {
    bancos: "BANCO CUSCATLAN 0309100115",
    chequeras: null
  },
  "110103010402": {
    bancos: "BANCO AGRICOLA 12400526",
    chequeras: null
  }
};

/**
 * Obtiene la información de un banco por su código de cuenta
 */
export function getBankInfo(codigo: string): BankInfo | null {
  const info = BANKS_CONFIG[codigo];
  if (!info) return null;
  
  return {
    codigo,
    ...info
  };
}

/**
 * Obtiene todos los códigos de bancos configurados
 */
export function getAllBankCodes(): string[] {
  return Object.keys(BANKS_CONFIG);
}

/**
 * Verifica si un código de cuenta corresponde a un banco
 */
export function isBankAccount(codigo: string): boolean {
  return codigo in BANKS_CONFIG;
}

/**
 * Obtiene todos los bancos como array
 */
export function getAllBanks(): BankInfo[] {
  return Object.entries(BANKS_CONFIG).map(([codigo, info]) => ({
    codigo,
    ...info
  }));
}

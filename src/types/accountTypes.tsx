// src/types/accountTypes.ts
export interface AccountData {
  CUENTA: number;
  TIPOCTA: string;
  CLASECTA: string;
  NIVELCTA: number;
  SALDOINI?: number | null;
  DEBE?: number | null;
  HABER?: number | null;
  FECHADIG?: string | null;
  USUARIO?: string | null;
  ORIGEN?: string | null;
  CARGOS?: number | null;
  ABONOS?: number | null;
  NUMNIT?: number | null;
}
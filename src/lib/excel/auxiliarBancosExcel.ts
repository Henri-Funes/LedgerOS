// src/lib/excel/auxiliarBancosExcel.ts
import * as XLSX from 'xlsx';

interface BankMovement {
  partida: string;
  fecha: string;
  descripcion: string;
  debito: number;
  credito: number;
  balance: number;
}

interface BankAccountData {
  codigo: string;
  numero: string;
  nombre: string;
  saldoInicial: number;
  saldoFinal: number;
  movements: BankMovement[];
  totalDebito: number;
  totalCredito: number;
}

export function exportAuxiliarBancosToExcel(
  empresaNombre: string,
  codigoCuenta: string,
  nombreCuenta: string,
  numeroCuenta: string,
  periodo: { desde: string; hasta: string },
  saldoInicial: number,
  saldoFinal: number,
  movements: BankMovement[],
  totalDebito: number,
  totalCredito: number
): void {
  // Crear libro de trabajo
  const wb = XLSX.utils.book_new();

  // Preparar datos para la hoja
  const data: any[][] = [];

  // Título
  data.push([empresaNombre]);
  data.push(['AUXILIAR DE BANCOS']);
  data.push([`PERIODO: DEL ${periodo.desde} AL ${periodo.hasta}`]);
  data.push([]); // Línea en blanco

  // Información de la cuenta
  data.push([`${codigoCuenta} - ${nombreCuenta} ${numeroCuenta}`]);
  data.push([]); // Línea en blanco

  // Saldo inicial
  data.push(['SALDO INICIAL', '', '', '', '', saldoInicial]);
  data.push([]); // Línea en blanco

  // Saldo final
  data.push(['SALDO FINAL', '', '', '', '', saldoFinal]);
  data.push([]); // Línea en blanco

  // Encabezados de la tabla
  data.push(['PARTIDA', 'FECHA', 'DESCRIPCIÓN', 'DEBITO', 'CREDITO', 'BALANCE']);

  // Movimientos
  movements.forEach(mov => {
    data.push([
      mov.partida,
      mov.fecha,
      mov.descripcion,
      mov.debito > 0 ? mov.debito : '',
      mov.credito > 0 ? mov.credito : '',
      mov.balance
    ]);
  });

  // Total
  data.push(['TOTAL CUENTA', '', '', totalDebito, totalCredito, '']);

  // Crear hoja de trabajo
  const ws = XLSX.utils.aoa_to_sheet(data);

  // Configurar anchos de columna
  ws['!cols'] = [
    { wch: 18 }, // PARTIDA
    { wch: 12 }, // FECHA
    { wch: 50 }, // DESCRIPCIÓN
    { wch: 15 }, // DEBITO
    { wch: 15 }, // CREDITO
    { wch: 15 }  // BALANCE
  ];

  // Agregar hoja al libro
  XLSX.utils.book_append_sheet(wb, ws, 'Auxiliar de Bancos');

  // Generar nombre de archivo
  const fileName = `Auxiliar_Bancos_${codigoCuenta}_${periodo.desde}_${periodo.hasta}.xlsx`;

  // Descargar archivo
  XLSX.writeFile(wb, fileName);
}

// src/lib/pdf/generateAuxiliarBancosPDF.ts
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import { pdfMake } from './pdfMakeConfig';

interface BankMovement {
  partida: string;
  fecha: string;
  descripcion: string;
  debito: number;
  credito: number;
  balance: number;
}

export function generateAuxiliarBancosPDF(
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
  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-SV', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  const fechaActual = new Date().toLocaleDateString('es-SV');

  // Crear las filas de la tabla de movimientos
  const movimientosRows = movements.map(mov => [
    { text: mov.partida, fontSize: 8, color: '#000000' },
    { text: mov.fecha, fontSize: 8, color: '#000000' },
    { text: mov.descripcion, fontSize: 8, color: '#000000' },
    { text: mov.debito > 0 ? formatCurrency(mov.debito) : '', fontSize: 8, alignment: 'right' as const, color: '#000000' },
    { text: mov.credito > 0 ? formatCurrency(mov.credito) : '', fontSize: 8, alignment: 'right' as const, color: '#000000' },
    { text: formatCurrency(mov.balance), fontSize: 8, alignment: 'right' as const, bold: true, color: '#000000' }
  ]);

  const docDefinition: TDocumentDefinitions = {
    pageSize: 'LETTER',
    pageOrientation: 'landscape',
    pageMargins: [40, 40, 40, 60],

    content: [
      // Encabezado azul (solo una vez)
      {
        table: {
          widths: ['*'],
          body: [
            [
              {
                stack: [
                  {
                    columns: [
                      {
                        width: '*',
                        stack: [
                          { text: empresaNombre, fontSize: 16, bold: true, color: 'white' },
                          { text: 'AUXILIAR DE BANCOS', fontSize: 14, bold: true, color: 'white', margin: [0, 2, 0, 0] }
                        ]
                      },
                      {
                        width: 'auto',
                        stack: [
                          { text: `Fecha ${fechaActual}`, fontSize: 9, color: 'white', alignment: 'right' },
                          { text: `PERIODO: DEL ${periodo.desde} AL ${periodo.hasta}`, fontSize: 9, color: 'white', alignment: 'right', margin: [0, 2, 0, 0] }
                        ]
                      }
                    ]
                  }
                ],
                fillColor: '#2563eb',
                margin: [10, 10, 10, 10]
              }
            ]
          ]
        },
        layout: 'noBorders',
        margin: [0, 0, 0, 10]
      },
      // Información de la cuenta
      {
        table: {
          widths: ['*'],
          body: [
            [{
              text: `${codigoCuenta} - ${nombreCuenta} ${numeroCuenta}`,
              fillColor: '#d1d5db',
              bold: true,
              fontSize: 9,
              color: '#000000',
              margin: [5, 5, 5, 5]
            }]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#9ca3af',
          vLineColor: () => '#9ca3af'
        },
        margin: [0, 0, 0, 5]
      },

      // Saldo Inicial
      {
        table: {
          widths: ['*', 100],
          body: [
            [
              { text: 'SALDO INICIAL', fillColor: '#fef3c7', bold: true, fontSize: 9, color: '#000000', margin: [5, 5, 5, 5] },
              { text: formatCurrency(saldoInicial), fillColor: '#fef3c7', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [5, 5, 5, 5] }
            ]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#9ca3af',
          vLineColor: () => '#9ca3af'
        },
        margin: [0, 0, 0, 5]
      },

      // Saldo Final
      {
        table: {
          widths: ['*', 100],
          body: [
            [
              { text: 'SALDO FINAL', fillColor: '#fef3c7', bold: true, fontSize: 9, color: '#000000', margin: [5, 5, 5, 5] },
              { text: formatCurrency(saldoFinal), fillColor: '#fef3c7', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [5, 5, 5, 5] }
            ]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#9ca3af',
          vLineColor: () => '#9ca3af'
        },
        margin: [0, 0, 0, 5]
      },

      // Tabla de movimientos
      {
        table: {
          headerRows: 1,
          widths: [80, 60, '*', 70, 70, 70],
          body: [
            // Encabezados
            [
              { text: 'PARTIDA', fillColor: '#d1d5db', bold: true, fontSize: 9, color: '#000000', margin: [3, 3, 3, 3] },
              { text: 'FECHA', fillColor: '#d1d5db', bold: true, fontSize: 9, color: '#000000', margin: [3, 3, 3, 3] },
              { text: 'DESCRIPCIÓN', fillColor: '#d1d5db', bold: true, fontSize: 9, color: '#000000', margin: [3, 3, 3, 3] },
              { text: 'DEBITO', fillColor: '#d1d5db', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [3, 3, 3, 3] },
              { text: 'CREDITO', fillColor: '#d1d5db', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [3, 3, 3, 3] },
              { text: 'BALANCE', fillColor: '#d1d5db', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [3, 3, 3, 3] }
            ],
            // Movimientos
            ...movimientosRows
          ]
        },
        layout: {
          hLineWidth: (i, node) => (i === 0 || i === 1 || i === node.table.body.length) ? 1 : 0.5,
          vLineWidth: () => 0.5,
          hLineColor: () => '#d1d5db',
          vLineColor: () => '#d1d5db',
          paddingLeft: () => 3,
          paddingRight: () => 3,
          paddingTop: () => 3,
          paddingBottom: () => 3
        }
      },

      // Total de la cuenta
      {
        table: {
          widths: [80, 60, '*', 70, 70, 70],
          body: [
            [
              { text: 'TOTAL CUENTA', fillColor: '#d1d5db', bold: true, fontSize: 9, color: '#000000', margin: [3, 3, 3, 3] },
              { text: '', fillColor: '#d1d5db', margin: [3, 3, 3, 3] },
              { text: '', fillColor: '#d1d5db', margin: [3, 3, 3, 3] },
              { text: formatCurrency(totalDebito), fillColor: '#d1d5db', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [3, 3, 3, 3] },
              { text: formatCurrency(totalCredito), fillColor: '#d1d5db', bold: true, fontSize: 9, alignment: 'right', color: '#000000', margin: [3, 3, 3, 3] },
              { text: '', fillColor: '#d1d5db', margin: [3, 3, 3, 3] }
            ]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 0.5,
          hLineColor: () => '#9ca3af',
          vLineColor: () => '#d1d5db'
        },
        margin: [0, 0, 0, 0]
      }
    ],

    defaultStyle: {
      font: 'Roboto'
    }
  };

  pdfMake.createPdf(docDefinition).download(`Auxiliar_Bancos_${codigoCuenta}_${periodo.desde}_${periodo.hasta}.pdf`);
}

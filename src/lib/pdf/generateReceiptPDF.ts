// src/lib/pdf/generateReceiptPDF.ts
import type { TDocumentDefinitions } from 'pdfmake/interfaces';
import type { BankMovementDetail } from '@/server/transaction/accountingvoucher/detailTypes';

/**
 * Formatea un número como moneda
 */
const formatCurrency = (value: number): string => {
  return new Intl.NumberFormat('es-HN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(value);
};

/**
 * Determina el tipo de comprobante basado en el prefijo del número
 * @param numero - Número del comprobante (ej: "IN-202509-00795" o "EG-202509-00123")
 * @returns "I" para Ingresos, "E" para Egresos
 */
const getReceiptType = (numero: string): string => {
  if (!numero) return "E"; // Por defecto Egreso
  const prefix = numero.substring(0, 2).toUpperCase();
  return prefix === "IN" ? "I" : "E";
};

/**
 * Genera la definición del documento PDF para un comprobante
 */
export const generateReceiptPDF = (details: BankMovementDetail): TDocumentDefinitions => {
  const currentDate = new Date();
  const formattedDate = currentDate.toLocaleDateString('es-HN');
  const formattedTime = currentDate.toLocaleTimeString('es-HN', { hour: '2-digit', minute: '2-digit' });
  
  return {
    pageSize: 'LETTER',
    pageOrientation: 'portrait',
    pageMargins: [40, 60, 40, 120], // [left, top, right, bottom] - Espacio para header y footer
    
    // Header dinámico según la página
    header: (currentPage: number, pageCount: number) => {
      // En la primera página no mostrar nada (el header va en content)
      if (currentPage === 1) {
        return { text: '' };
      }
      
      // En páginas 2 en adelante, solo mostrar info de página/fecha/hora
      return {
        table: {
          widths: ['*'],
          body: [
            [{
              columns: [
                { 
                  text: `Página: ${currentPage}`, 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [0, 0, 10, 0]
                },
                { 
                  text: `Fecha de impresión: ${formattedDate}`, 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [10, 0, 10, 0]
                },
                { 
                  text: `Hora: ${formattedTime}`, 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [10, 0, 0, 0]
                }
              ],
              alignment: 'center',
              margin: [5, 5, 5, 5],
              fillColor: '#f5f5f5'
            }]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#666666',
          vLineColor: () => '#666666'
        },
        margin: [40, 20, 40, 0]
      };
    },
    
    // Footer solo en la ÚLTIMA PÁGINA
    footer: (currentPage: number, pageCount: number) => {
      // Solo mostrar footer completo en la última página
      if (currentPage !== pageCount) {
        return { text: '' };
      }

      // Footer completo solo en la última página
      return {
        stack: [
          {
            table: {
              widths: ['55%', '45%'],
              body: [
                [
                  {
                    stack: [
                      { 
                        text: 'TOTALES...', 
                        bold: true, 
                        fontSize: 10,
                        margin: [5, 8, 0, 10]
                      },
                      {
                        columns: [
                          { 
                            text: 'Hecho por.', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [0, 5, 5, 0],
                            width: '33%'
                          },
                          { 
                            text: 'Revisado', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [5, 5, 5, 0],
                            width: '33%'
                          },
                          { 
                            text: 'Autorizado', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [5, 5, 0, 0],
                            width: '34%'
                          }
                        ],
                        margin: [0, 5, 0, 10]
                      },
                      {
                        columns: [
                          { 
                            text: '______________', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [0, 0, 5, 0],
                            width: '33%'
                          },
                          { 
                            text: '______________', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [5, 0, 5, 0],
                            width: '33%'
                          },
                          { 
                            text: '______________', 
                            alignment: 'center', 
                            fontSize: 8,
                            margin: [5, 0, 0, 0],
                            width: '34%'
                          }
                        ]
                      }
                    ],
                    margin: [5, 5, 5, 8]
                  },
                  {
                    stack: [
                      {
                        columns: [
                          {
                            stack: [
                              {
                                text: 'DEBE:',
                                fontSize: 9,
                                bold: true,
                                alignment: 'center',
                                margin: [0, 5, 0, 3]
                              },
                              {
                                text: formatCurrency(details.totales.debe),
                                fontSize: 11,
                                bold: true,
                                alignment: 'center',
                                margin: [0, 0, 0, 5]
                              }
                            ],
                            width: '50%'
                          },
                          {
                            stack: [
                              {
                                text: 'HABER:',
                                fontSize: 9,
                                bold: true,
                                alignment: 'center',
                                margin: [0, 5, 0, 3]
                              },
                              {
                                text: formatCurrency(details.totales.haber),
                                fontSize: 11,
                                bold: true,
                                alignment: 'center',
                                margin: [0, 0, 0, 5]
                              }
                            ],
                            width: '50%'
                          }
                        ]
                      }
                    ],
                    margin: [5, 5, 5, 8]
                  }
                ]
              ]
            },
            layout: {
              hLineWidth: () => 1,
              vLineWidth: () => 1,
              hLineColor: () => '#666666',
              vLineColor: () => '#666666'
            },
            margin: [40, 10, 40, 10]
          }
        ]
      };
    },
    
    content: [
      // Encabezado completo (solo en primera página)
      {
        stack: [
          {
            table: {
              widths: ['*'],
              body: [
                [{
                  columns: [
                    { text: '', width: '*' },
                    { 
                      text: getReceiptType(details.numero), 
                      fontSize: 18, 
                      bold: true,
                      width: 'auto',
                      margin: [0, 5, 10, 0]
                    }
                  ],
                  border: [true, true, true, false],
                  margin: [0, 0, 0, 0]
                }],
                [{
                  text: 'CENTRO INDUSTRIAL HERMACO, S.A. DE C.V.',
                  fontSize: 14,
                  bold: true,
                  alignment: 'center',
                  margin: [0, -15, 0, 5],
                  border: [true, false, true, false]
                }],
                [{
                  text: 'Comprobante Contable No.',
                  fontSize: 10,
                  bold: true,
                  alignment: 'center',
                  margin: [0, 5, 0, 3],
                  border: [true, false, true, false]
                }],
                [{
                  text: details.numero,
                  fontSize: 12,
                  bold: true,
                  alignment: 'center',
                  margin: [0, 3, 0, 8],
                  border: [true, false, true, true]
                }]
              ]
            },
            layout: {
              hLineWidth: () => 1,
              vLineWidth: () => 1,
              hLineColor: () => '#666666',
              vLineColor: () => '#666666'
            }
          }
        ],
        margin: [0, 0, 0, 0]
      },
      
      // Info de Página, Fecha y Hora (primera página)
      {
        table: {
          widths: ['*'],
          body: [
            [{
              columns: [
                { 
                  text: 'Página: 1', 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [0, 0, 10, 0]
                },
                { 
                  text: `Fecha de impresión: ${formattedDate}`, 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [10, 0, 10, 0]
                },
                { 
                  text: `Hora: ${formattedTime}`, 
                  fontSize: 9, 
                  width: 'auto',
                  margin: [10, 0, 0, 0]
                }
              ],
              alignment: 'center',
              margin: [5, 5, 5, 5],
              fillColor: '#f5f5f5'
            }]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#666666',
          vLineColor: () => '#666666'
        },
        margin: [0, 0, 0, 0]
      },
      
      // Fecha comprobante
      {
        table: {
          widths: ['*'],
          body: [
            [{
              text: `FECHA COMPROBANTE: ${details.fecha}`,
              fontSize: 9,
              margin: [5, 5, 5, 5],
              fillColor: '#f5f5f5'
            }]
          ]
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => '#666666',
          vLineColor: () => '#666666'
        },
        margin: [0, 0, 0, 10]
      },
      
      // Tabla de cuentas
      {
        table: {
          headerRows: 1,
          dontBreakRows: true,
          keepWithHeaderRows: 1,
          widths: ['25%', '40%', '15%', '20%'],
          body: [
            // Header
            [
              { 
                text: 'CUENTA CONTABLE', 
                fontSize: 9, 
                bold: true, 
                fillColor: '#e0e0e0',
                margin: [3, 5, 3, 5] as [number, number, number, number]
              },
              { 
                text: 'CONCEPTO', 
                fontSize: 9, 
                bold: true, 
                fillColor: '#e0e0e0',
                margin: [3, 5, 3, 5] as [number, number, number, number]
              },
              { 
                text: 'DEBE', 
                fontSize: 9, 
                bold: true, 
                alignment: 'right' as const,
                fillColor: '#e0e0e0',
                margin: [3, 5, 3, 5] as [number, number, number, number]
              },
              { 
                text: 'HABER', 
                fontSize: 9, 
                bold: true, 
                alignment: 'right' as const,
                fillColor: '#e0e0e0',
                margin: [3, 5, 3, 5] as [number, number, number, number]
              }
            ],
            // Filas de datos
            ...details.lineas.map((linea, idx) => [
              {
                stack: [
                  { 
                    text: linea.codigo_cuenta, 
                    bold: true, 
                    fontSize: 10
                  },
                  { 
                    text: linea.nombre_cuenta, 
                    fontSize: 8, 
                    color: '#333333',
                    margin: [0, 2, 0, 0] as [number, number, number, number]
                  }
                ],
                margin: [3, 5, 3, 5] as [number, number, number, number],
                fillColor: idx % 2 === 0 ? '#ffffff' : '#fafafa'
              },
              { 
                text: linea.descripcion || details.concepto, 
                fontSize: 9,
                margin: [3, 5, 3, 5] as [number, number, number, number],
                fillColor: idx % 2 === 0 ? '#ffffff' : '#fafafa'
              },
              {
                text: linea.debe > 0 ? formatCurrency(linea.debe) : '-',
                alignment: 'right' as const,
                fontSize: 9,
                bold: linea.debe > 0,
                margin: [3, 5, 3, 5] as [number, number, number, number],
                fillColor: idx % 2 === 0 ? '#ffffff' : '#fafafa'
              },
              {
                text: linea.haber > 0 ? formatCurrency(linea.haber) : '-',
                alignment: 'right' as const,
                fontSize: 9,
                bold: linea.haber > 0,
                margin: [3, 5, 3, 5] as [number, number, number, number],
                fillColor: idx % 2 === 0 ? '#ffffff' : '#fafafa'
              }
            ])
          ]
        },
        layout: {
          hLineWidth: (i: number, node: any) => {
            // Primera línea (antes del header) y última línea: grosor 1
            // Línea después del header: grosor 1
            // Resto: grosor 0.5 para líneas internas más sutiles
            if (i === 0 || i === 1 || i === node.table.body.length) {
              return 1;
            }
            return 0.5;
          },
          vLineWidth: () => 1,
          hLineColor: () => '#666666',
          vLineColor: () => '#666666'
        }
      }
    ],
    
    defaultStyle: {
      font: 'Roboto'
    }
  };
};

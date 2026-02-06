// src/lib/pdf/generateReportPDF.ts
import type { TDocumentDefinitions, Content } from 'pdfmake/interfaces';

export interface ReportPDFOptions {
  /** Título del reporte */
  title: string;
  /** Nombre de la empresa */
  companyName?: string;
  /** Incluir encabezado con empresa y fecha */
  includeHeader?: boolean;
  /** Contenido del reporte (tabla, texto, etc.) */
  content: Content[];
  /** Nombre del archivo PDF */
  fileName?: string;
  /** Orientación de la página */
  orientation?: 'portrait' | 'landscape';
  /** Tamaño de página */
  pageSize?: 'A4' | 'LETTER';
}

/**
 * Genera un PDF genérico para reportes usando pdfMake
 * Cada reporte puede personalizar el contenido pero el formato base es consistente
 */
export async function generateReportPDF(options: ReportPDFOptions): Promise<void> {
  const {
    title,
    companyName = 'CENTRO INDUSTRIAL HERMACO, S.A. DE C.V.',
    includeHeader = true,
    content,
    fileName = 'reporte',
    orientation = 'portrait',
    pageSize = 'LETTER',
  } = options;

  // Importar pdfMake dinámicamente
  const pdfMake = await import('pdfmake/build/pdfmake');
  const pdfFonts = await import('pdfmake/build/vfs_fonts');
  
  // Configurar fuentes
  if (pdfMake.default) {
    pdfMake.default.vfs = (pdfFonts as any).default?.pdfMake?.vfs || (pdfFonts as any).pdfMake?.vfs;
  } else {
    (pdfMake as any).vfs = (pdfFonts as any).default?.pdfMake?.vfs || (pdfFonts as any).pdfMake?.vfs;
  }

  const pdfMakeInstance = pdfMake.default || pdfMake;

  // Obtener fecha y hora actual
  const now = new Date();
  const fechaImpresion = now.toLocaleDateString('es-NI', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const horaImpresion = now.toLocaleTimeString('es-NI', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

  // Construir contenido del PDF
  const pdfContent: Content[] = [];

  // Encabezado (opcional)
  if (includeHeader) {
    pdfContent.push(
      {
        columns: [
          {
            width: '*',
            stack: [
              {
                text: companyName,
                style: 'companyName',
              },
              {
                text: title,
                style: 'reportTitle',
              },
            ],
          },
          {
            width: 'auto',
            stack: [
              {
                text: `Fecha de impresión: ${fechaImpresion}`,
                style: 'headerInfo',
                alignment: 'right',
              },
              {
                text: `Hora: ${horaImpresion}`,
                style: 'headerInfo',
                alignment: 'right',
              },
            ],
          },
        ],
        margin: [0, 0, 0, 15],
      },
      {
        canvas: [
          {
            type: 'line',
            x1: 0,
            y1: 0,
            x2: orientation === 'landscape' ? 750 : 515,
            y2: 0,
            lineWidth: 1,
            lineColor: '#666666',
          },
        ],
        margin: [0, 0, 0, 15],
      }
    );
  }

  // Agregar contenido del reporte
  pdfContent.push(...content);

  // Definición del documento
  const docDefinition: TDocumentDefinitions = {
    pageSize,
    pageOrientation: orientation,
    pageMargins: [40, 40, 40, 40],
    content: pdfContent,
    styles: {
      companyName: {
        fontSize: 14,
        bold: true,
        color: '#000000',
        margin: [0, 0, 0, 5],
      },
      reportTitle: {
        fontSize: 12,
        bold: false,
        color: '#333333',
      },
      headerInfo: {
        fontSize: 9,
        color: '#666666',
      },
      tableHeader: {
        fontSize: 10,
        bold: true,
        fillColor: '#f5f5f5',
        color: '#000000',
        alignment: 'center',
      },
      tableCell: {
        fontSize: 9,
        color: '#000000',
      },
      sectionTitle: {
        fontSize: 11,
        bold: true,
        margin: [0, 10, 0, 5],
      },
    },
    defaultStyle: {
      font: 'Roboto',
      fontSize: 10,
      color: '#000000',
    },
    footer: (currentPage: number, pageCount: number) => ({
      columns: [
        {
          text: `Página ${currentPage} de ${pageCount}`,
          alignment: 'center',
          fontSize: 8,
          color: '#666666',
        },
      ],
      margin: [40, 10],
    }),
  };

  // Generar y abrir PDF
  const pdf = pdfMakeInstance.createPdf(docDefinition);
  pdf.open();
}

/**
 * Helper para crear una tabla básica en formato pdfMake
 */
export function createTableContent(
  headers: string[],
  rows: string[][],
  widths?: (number | string | '*')[],
): Content {
  return {
    table: {
      headerRows: 1,
      widths: widths || Array(headers.length).fill('*'),
      body: [
        // Headers
        headers.map(header => ({
          text: header,
          style: 'tableHeader',
        })),
        // Rows
        ...rows.map(row =>
          row.map(cell => ({
            text: cell,
            style: 'tableCell',
          }))
        ),
      ],
    },
    layout: {
      hLineWidth: () => 1,
      vLineWidth: () => 1,
      hLineColor: () => '#cccccc',
      vLineColor: () => '#cccccc',
      paddingLeft: () => 8,
      paddingRight: () => 8,
      paddingTop: () => 6,
      paddingBottom: () => 6,
    },
  };
}

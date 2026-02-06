// src/lib/pdf/pdfMakeConfig.ts
import pdfMake from 'pdfmake/build/pdfmake';
import * as pdfFonts from 'pdfmake/build/vfs_fonts';

// Configurar las fuentes de pdfmake de forma segura
if (typeof window !== 'undefined') {
  const fonts = (pdfFonts as any).pdfMake?.vfs || pdfFonts;
  if (!pdfMake.vfs) {
    (pdfMake as any).vfs = fonts;
  }
}

export { pdfMake };

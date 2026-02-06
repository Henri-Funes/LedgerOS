# 📄 Sistema de Generación de PDFs para Reportes

## 🎯 Descripción

Sistema centralizado para generar PDFs de reportes usando **pdfMake**. Todos los reportes que usan `FilterReport` ahora generan PDFs en lugar de usar `window.print()`.

---

## ✅ Ventajas del Sistema

1. **✅ Siempre en modo claro:** Los PDFs siempre se generan con fondo blanco y texto negro, sin importar si el usuario está en modo oscuro
2. **✅ Consistencia:** Todos los reportes tienen el mismo formato base (header, footer, estilos)
3. **✅ Personalizable:** Cada reporte puede personalizar su contenido (tablas, gráficos, texto)
4. **✅ Profesional:** PDFs con formato profesional, paginación automática y encabezados
5. **✅ Sin problemas de impresión:** No depende de la configuración del navegador

---

## 📁 Archivos del Sistema

### **1. generateReportPDF.ts** (Core)
Función principal para generar PDFs de reportes.

```typescript
import { generateReportPDF, createTableContent } from '@/lib/pdf/generateReportPDF';
```

### **2. FilterReport.tsx** (Componente)
Componente base que proporciona la UI de filtros e impresión.

---

## 🚀 Uso Básico

### **Ejemplo Simple:**

```typescript
import { generateReportPDF, createTableContent } from '@/lib/pdf/generateReportPDF';

const handlePrint = async (scope: Scope) => {
  const data = scope === 'page' ? currentPageData : allData;
  
  // Crear tabla
  const tableContent = createTableContent(
    ['Columna 1', 'Columna 2', 'Columna 3'],  // Headers
    data.map(item => [item.col1, item.col2, item.col3])  // Rows
  );
  
  // Generar PDF
  await generateReportPDF({
    title: 'Mi Reporte',
    content: [tableContent],
    fileName: 'mi-reporte',
  });
};
```

---

## 📊 Opciones de Configuración

```typescript
interface ReportPDFOptions {
  /** Título del reporte */
  title: string;
  
  /** Nombre de la empresa (opcional) */
  companyName?: string;  // Default: "CENTRO INDUSTRIAL HERMACO, S.A. DE C.V."
  
  /** Incluir encabezado con empresa y fecha (opcional) */
  includeHeader?: boolean;  // Default: true
  
  /** Contenido del reporte (tabla, texto, etc.) */
  content: Content[];
  
  /** Nombre del archivo PDF (opcional) */
  fileName?: string;  // Default: 'reporte'
  
  /** Orientación de la página (opcional) */
  orientation?: 'portrait' | 'landscape';  // Default: 'portrait'
  
  /** Tamaño de página (opcional) */
  pageSize?: 'A4' | 'LETTER';  // Default: 'LETTER'
}
```

---

## 🎨 Helpers Disponibles

### **createTableContent()**
Crea una tabla en formato pdfMake.

```typescript
const tableContent = createTableContent(
  ['Header 1', 'Header 2', 'Header 3'],  // Headers
  [
    ['Row 1 Col 1', 'Row 1 Col 2', 'Row 1 Col 3'],
    ['Row 2 Col 1', 'Row 2 Col 2', 'Row 2 Col 3'],
  ],  // Rows
  ['auto', '*', 'auto']  // Widths (opcional)
);
```

**Parámetros:**
- `headers`: Array de strings con los nombres de las columnas
- `rows`: Array de arrays con los datos de cada fila
- `widths`: (Opcional) Anchos de columnas. Valores posibles:
  - `'auto'`: Ancho automático según contenido
  - `'*'`: Toma todo el espacio disponible
  - `number`: Ancho fijo en puntos

---

## 📝 Ejemplos de Implementación

### **Ejemplo 1: Reporte Simple (Portrait)**

```typescript
const handlePrint = async (scope: Scope) => {
  const data = getData(scope);
  
  const tableContent = createTableContent(
    ['Código', 'Nombre', 'Saldo'],
    data.map(item => [
      item.code,
      item.name,
      item.balance.toFixed(2)
    ]),
    ['auto', '*', 'auto']
  );

  await generateReportPDF({
    title: 'Major Dairy Report',
    content: [tableContent],
    fileName: 'major-dairy-report',
  });
};
```

### **Ejemplo 2: Reporte Complejo (Landscape)**

```typescript
const handlePrint = async (scope: Scope) => {
  const data = getData(scope);
  
  const tableContent = createTableContent(
    ['Fecha', 'Ref.', 'Descripción', 'Debe', 'Haber'],
    data.map(item => [
      item.date,
      item.ref,
      item.description,
      `$ ${item.debit.toFixed(2)}`,
      `$ ${item.credit.toFixed(2)}`
    ]),
    ['auto', 'auto', '*', 'auto', 'auto']
  );

  await generateReportPDF({
    title: 'Cash Book Report',
    content: [tableContent],
    fileName: 'cash-book-report',
    orientation: 'landscape',  // ← Horizontal
  });
};
```

### **Ejemplo 3: Múltiple Contenido**

```typescript
const handlePrint = async (scope: Scope) => {
  const content = [
    // Texto introductorio
    {
      text: 'Resumen del Período',
      style: 'sectionTitle'
    },
    
    // Primera tabla
    createTableContent(
      ['Concepto', 'Monto'],
      [
        ['Ingresos', '$10,000.00'],
        ['Gastos', '$5,000.00']
      ]
    ),
    
    // Espacio
    { text: '', margin: [0, 20] },
    
    // Segunda tabla
    createTableContent(
      ['Detalle', 'Cantidad'],
      data.map(item => [item.detail, item.qty.toString()])
    ),
  ];

  await generateReportPDF({
    title: 'Estado de Resultados',
    content,
    fileName: 'estado-resultados',
  });
};
```

---

## 🎯 Reportes Actualizados

Todos estos reportes ya usan el nuevo sistema:

| Reporte | Archivo | Orientación |
|---------|---------|-------------|
| Major Dairy | `majordairy.tsx` | Portrait |
| General Ledger | `generalledger.tsx` | Landscape |
| Daily Book | `daylibook.tsx` | Landscape |
| Cash Book | `cashbook.tsx` | Landscape |
| Account Detail | `accountdetail.tsx` | Portrait |
| Income Statement | `incomestatement.tsx` | Landscape |

---

## 🔧 Personalización Avanzada

### **Estilos Personalizados**

Puedes agregar estilos personalizados en el contenido:

```typescript
const content = [
  {
    text: 'Título Grande',
    fontSize: 18,
    bold: true,
    color: '#333333',
    margin: [0, 0, 0, 10]
  },
  {
    text: 'Subtítulo',
    fontSize: 14,
    italics: true,
    color: '#666666'
  }
];
```

### **Tablas Personalizadas**

```typescript
const customTable = {
  table: {
    widths: [100, '*', 80],
    body: [
      // Headers con estilo
      [
        { text: 'Col 1', style: 'tableHeader' },
        { text: 'Col 2', style: 'tableHeader' },
        { text: 'Col 3', style: 'tableHeader' }
      ],
      // Rows con colores condicionales
      [
        'Data 1',
        'Data 2',
        { text: 'Negativo', color: 'red' }
      ]
    ]
  },
  layout: 'lightHorizontalLines'
};
```

---

## 🐛 Troubleshooting

### **Problema: El PDF no se genera**
- Verifica que pdfMake esté instalado: `npm list pdfmake`
- Revisa la consola del navegador para errores

### **Problema: Tabla muy ancha**
- Usa `orientation: 'landscape'`
- Ajusta los anchos de columnas con el parámetro `widths`

### **Problema: Texto cortado**
- Reduce el tamaño de fuente
- Usa `layout: 'noBorders'` para quitar bordes y ganar espacio

---

## 📚 Referencias

- [pdfMake Documentation](http://pdfmake.org/)
- [pdfMake Playground](http://pdfmake.org/playground.html)
- [Accounting Voucher Example](../../components/reports/subreportsTranssaction/accountingvoucher.tsx)

---

## 🎉 ¡Listo!

Ahora todos los reportes generan PDFs profesionales y consistentes. 

**Ventaja principal:** No más problemas con fondo negro al imprimir en modo oscuro. ✅

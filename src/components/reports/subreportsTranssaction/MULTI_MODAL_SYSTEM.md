# Sistema de Múltiples Modales - Comprobantes Contables

## 🎯 Características Principales

### 1. **Múltiples Modales Simultáneos**
- **Límite**: Hasta 5 modales abiertos a la vez
- **Comportamiento**: Al abrir un 6º modal, se cierra automáticamente el más antiguo
- **Gestión Inteligente**: Si intentas abrir un modal que ya está abierto, se restaura (desmininiza) en lugar de duplicarse

### 2. **Sistema de Minimización Avanzado**
- **Posicionamiento**: Los modales minimizados se organizan de derecha a izquierda en la parte inferior
- **Espaciado**: 8px de separación entre cada modal minimizado
- **Numeración**: Cada modal minimizado muestra su número de orden (1, 2, 3, 4, 5)
- **Información Visible**: Muestra número de comprobante y concepto en la barra minimizada

### 3. **Indicador Global**
- **Ubicación**: Parte superior derecha de la página, junto al título
- **Información Mostrada**:
  - Cantidad total de modales abiertos
  - Cantidad de modales minimizados
  - Badge visual con colores distintivos

## 🎨 Diseño y Comportamiento

### **Estados del Modal**

#### Estado Normal (Expandido)
- Tamaño completo (1024x600 inicialmente)
- Movible arrastrando desde la barra superior
- Redimensionable desde la esquina inferior derecha
- Z-index dinámico para mejor apilamiento
- Backdrop oscuro de fondo

#### Estado Minimizado
- Barra compacta de 320px de ancho
- Posicionado en la parte inferior de la pantalla
- Sin backdrop (no bloquea la vista)
- Click en la barra para restaurar
- Badge con número de orden
- Información resumida visible

### **Flujo de Trabajo Típico**

```
1. Usuario hace click en un comprobante de la tabla
   ↓
2. Se abre un modal con los detalles completos
   ↓
3. Usuario minimiza el modal (botón "-")
   ↓
4. Modal se convierte en barra compacta abajo
   ↓
5. Usuario puede abrir más comprobantes (hasta 4 más)
   ↓
6. Todos los minimizados se organizan horizontalmente
   ↓
7. Click en cualquier barra minimizada para restaurar
   ↓
8. Al alcanzar 5 modales, el más antiguo se cierra automáticamente
```

## 🔧 Detalles Técnicos

### **Gestión de Estado**

```typescript
// En accountingvoucher.tsx
const [openModals, setOpenModals] = useState<Array<{
  id: number;           // Timestamp único para identificación
  movementId: number;   // ID del comprobante
  isMinimized: boolean; // Estado de minimización
}>>([]);
```

### **Props del Modal Individual**

```typescript
interface ReceiptDetailsProps {
  modalId: number;          // ID único del modal
  movementId: number;       // ID del comprobante a mostrar
  isOpen: boolean;          // Siempre true cuando está en el array
  isMinimized: boolean;     // Estado controlado por padre
  minimizedIndex: number;   // Posición entre los minimizados
  onClose: () => void;      // Callback para cerrar
  onMinimize: (isMin: boolean) => void; // Callback para minimizar
}
```

### **Posicionamiento de Minimizados**

```typescript
const getMinimizedStyle = () => {
  const baseRight = 16;
  const baseBottom = 16;
  const width = 320;
  const gap = 8;
  
  return {
    width: `${width}px`,
    right: `${baseRight + (minimizedIndex * (width + gap))}px`,
    bottom: `${baseBottom}px`,
  };
};
```

### **Z-Index Dinámico**

- Modales minimizados: `z-index: 50`
- Modales expandidos: `z-index: 50 + (modalId % 10)`
- Backdrop: `z-index: 40`

## 📊 Límites y Restricciones

| Característica | Valor | Justificación |
|----------------|-------|---------------|
| **Máximo de modales** | 5 | Evita sobrecarga de UI y rendimiento |
| **Ancho minimizado** | 320px | Balance entre información y espacio |
| **Gap entre minimizados** | 8px | Separación visual clara |
| **Tamaño mínimo expandido** | 400x300px | Mantiene usabilidad |
| **Offset de posición inicial** | 40px × índice | Evita solapamiento total |

## 💡 Casos de Uso

### **Comparación de Comprobantes**
1. Abre primer comprobante → Minimiza
2. Abre segundo comprobante → Minimiza
3. Abre tercer comprobante → Compara
4. Restaura cualquiera de los minimizados para revisar

### **Trabajo Secuencial**
1. Revisa comprobante 1 → Minimiza
2. Revisa comprobante 2 → Minimiza
3. Revisa comprobante 3 → Minimiza
4. Vuelve al primero cuando lo necesites

### **Análisis Multi-vista**
1. Abre varios comprobantes relacionados
2. Minimiza todos menos el que estás analizando
3. Alterna entre ellos rápidamente
4. Cierra los que ya no necesitas

## 🎯 Mejoras Futuras Potenciales

- [ ] Guardar estado de modales en localStorage
- [ ] Arrastrar modales minimizados para reordenar
- [ ] Teclado shortcuts (Esc para minimizar, números para alternar)
- [ ] Grupos de modales por categoría
- [ ] Exportar comparación de múltiples comprobantes
- [ ] Panel lateral con lista de modales abiertos
- [ ] Modo "tiling" para dividir pantalla entre modales

## 🐛 Consideraciones

- Al llegar a 5 modales, el más antiguo se cierra automáticamente
- Los modales minimizados pueden salirse de la pantalla en resoluciones muy bajas
- El backdrop solo aparece cuando hay al menos un modal expandido
- Los modales se centran con un offset basado en su ID para evitar solapamiento exacto

## 📝 Notas de Implementación

- Estado controlado desde el componente padre (`accountingvoucher.tsx`)
- Cada modal es independiente pero comparte el sistema de gestión
- Transiciones suaves de 300ms para minimizar/maximizar
- Responsive hasta 5 modales de 320px + gaps (≈1680px mínimo recomendado)

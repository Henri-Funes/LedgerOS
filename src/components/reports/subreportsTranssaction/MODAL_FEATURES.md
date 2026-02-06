# Modal de Detalles de Comprobante - Características

## 🎯 Funcionalidades Implementadas

### 1. **Movible (Draggable)**
- **Cómo usar**: Haz clic y arrastra desde la barra superior (header) del modal
- **Límites**: El modal no puede salir completamente de la pantalla
- **Indicador visual**: Cuando se está arrastrando, aparece un borde azul brillante

### 2. **Redimensionable (Resizable)**
- **Cómo usar**: Haz clic y arrastra desde el icono en la esquina inferior derecha
- **Tamaño mínimo**: 400px de ancho × 300px de alto
- **Tamaño máximo**: No puede exceder el tamaño de la ventana del navegador
- **Indicador visual**: 
  - Icono de redimensionamiento visible en hover
  - Borde índigo cuando se está redimensionando

### 3. **Minimizable**
- **Cómo minimizar**: Haz clic en el botón "−" en la barra superior
- **Estado minimizado**: 
  - Se convierte en una barra compacta en la esquina inferior derecha
  - Muestra el número de comprobante y concepto
  - Permanece en la página sin backdrop oscuro
- **Cómo restaurar**: Haz clic en la barra minimizada

### 4. **Diseño Responsivo**
- El modal se ajusta automáticamente al tamaño de la ventana
- Los límites de redimensionamiento se adaptan al viewport
- Posicionamiento inteligente al abrir (centrado en pantalla)

## 🎨 Mejoras Visuales

- **Transiciones suaves**: Animaciones de 300ms para minimizar/maximizar
- **Feedback visual**: Bordes de colores durante drag/resize
- **Cursor adaptativo**: 
  - `cursor-move` en el header
  - `cursor-nwse-resize` en el handle de redimensionamiento
  - `cursor-pointer` en estado minimizado
- **Sombras dinámicas**: Cambian según el estado de interacción

## 📋 Layout Reorganizado

El contenido del modal sigue este orden optimizado:

1. **Info cards** (Número, Tipo, Fecha, Moneda)
2. **Concepto**
3. **Cuenta Bancaria**
4. **Detalle Contable** (tabla completa)
5. **Totales** (Debe/Haber)
6. **Gráficos** (Dona y Barras horizontales)

## 🔧 Detalles Técnicos

- **Estado local**: Maneja posición, tamaño, minimizado, dragging, resizing
- **Refs**: Usa `useRef` para referencia al DOM del modal
- **Event listeners**: Manejo eficiente de eventos de mouse con cleanup
- **Límites inteligentes**: Validación de posición y tamaño en tiempo real

## 💡 Consejos de Uso

1. **Para mover**: Arrastra desde cualquier parte de la barra superior
2. **Para redimensionar**: Usa la esquina inferior derecha (icono visible en hover)
3. **Para minimizar**: Usa el botón "−" o cierra temporalmente sin perder contexto
4. **Para cerrar**: Usa el botón "×" o haz clic fuera del modal (cuando no está minimizado)

## 🎯 Casos de Uso

- **Comparar datos**: Minimiza el modal y navega por la tabla principal
- **Trabajo multi-tarea**: Mantén el modal abierto mientras consultas otros comprobantes
- **Vista personalizada**: Ajusta el tamaño según tu preferencia y espacio de pantalla
- **Navegación rápida**: Posiciona el modal donde sea más cómodo para tu flujo de trabajo

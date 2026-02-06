// src/styles/stylesHome.tsx
export function cn(...c: Array<string | false | null | undefined>) {
  return c.filter(Boolean).join(' ');
}

/* ---------- Layout / Shell ---------- */
/* IMPORTANTE: sin fondo aquí; el fondo lo da globals.css */
export const shell = 'min-h-screen antialiased';

export const header =
  'sticky top-0 z-30 border-b backdrop-blur-md ' +
  'bg-[color:var(--surface)]/70 border-[color:var(--border)] ' +
  'supports-[backdrop-filter]:bg-[color:var(--surface)]/60';

// Actualizado con clases que responden a densidad
export const container = 
  'mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 ' +
  'py-[calc(1.5rem*var(--spacing-scale))] ' +
  'sm:py-[calc(1.5rem*var(--spacing-scale))] ' +
  'lg:py-[calc(1.5rem*var(--spacing-scale))]';

// Los headings ahora escalan con la configuración de fuente
export const heading = 
  'text-[calc(1.5rem*var(--font-scale))] ' +
  'sm:text-[calc(1.875rem*var(--font-scale))] ' +
  'font-semibold tracking-tight';

export const subheading = 
  'mt-[calc(0.25rem*var(--spacing-scale))] ' +
  'text-[calc(0.875rem*var(--font-scale))] ' +
  'text-gray-600 dark:text-gray-300';

export const actionsGrid = 
  'mt-[calc(2rem*var(--spacing-scale))] ' +
  'grid grid-cols-1 gap-[calc(1rem*var(--spacing-scale))] ' +
  'sm:grid-cols-3';

/* ---------- Botones (con espaciado adaptativo y estilos llamativos) ---------- */
const buttonBase =
  'inline-flex items-center justify-center ' +
  'gap-[calc(0.5rem*var(--spacing-scale))] ' +
  'rounded-2xl ' +
  'px-[calc(1.25rem*var(--spacing-scale))] ' +
  'py-[calc(0.75rem*var(--spacing-scale))] ' +
  'text-[calc(0.875rem*var(--font-scale))] ' +
  'font-semibold ' + // Cambiado de 'medium' a 'semibold' para más impacto
  'transition-all duration-300 ease-out will-change-transform ' + // Aumentado de 200ms a 300ms
  'hover:-translate-y-1 hover:shadow-xl active:translate-y-0 active:scale-[0.97] ' + // Más movimiento y sombra
  'focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-offset-2 ' + // Ring más grueso
  'disabled:pointer-events-none disabled:opacity-50 ' +
  'dark:focus-visible:ring-offset-[color:var(--surface)]';

/* — Botón principal: colores vibrantes con gradiente y sombra colorida — */
const buttonSolid =
  'text-white shadow-lg shadow-[color:var(--brand-500)]/40 ' + // Sombra colorida
  'bg-gradient-to-r from-[color:var(--brand-500)] to-[color-mix(in oklch,var(--brand-500) 85%, #8b5cf6)] ' + // Gradiente
  'hover:shadow-2xl hover:shadow-[color:var(--brand-500)]/50 ' + // Sombra más intensa al hover
  'hover:from-[color-mix(in oklch,var(--brand-500) 90%, black)] ' +
  'hover:to-[color-mix(in oklch,var(--brand-500) 75%, #7c3aed)] ' +
  'active:shadow-lg ' + // Reducir sombra al hacer click
  'focus-visible:ring-[color:var(--brand-500)]';

/* — Botón outline: con borde colorido y hover con fondo — */
const buttonOutline =
  'shadow-md shadow-[color:var(--brand-500)]/20 ' + // Sombra sutil colorida
  'border-2 border-[color:var(--brand-500)] ' + // Borde más grueso y colorido
  'bg-[color:var(--surface)] text-[color:var(--brand-600)] ' +
  'hover:bg-[color:var(--brand-500)] hover:text-white ' + // Relleno al hover
  'hover:shadow-xl hover:shadow-[color:var(--brand-500)]/40 ' +
  'active:shadow-md';

/* — Botón soft: con fondo colorido suave y hover más intenso — */
const buttonSoft =
  'text-[color:var(--brand-700)] shadow-md ' + // Agregada sombra
  'bg-gradient-to-br from-[color-mix(in oklch,var(--brand-500) 18%, white)] to-[color-mix(in oklch,var(--brand-500) 12%, white)] ' + // Gradiente sutil
  'hover:from-[color-mix(in oklch,var(--brand-500) 28%, white)] ' +
  'hover:to-[color-mix(in oklch,var(--brand-500) 20%, white)] ' +
  'hover:shadow-lg hover:shadow-[color:var(--brand-500)]/30 ' + // Sombra colorida al hover
  'active:shadow';

export type ButtonVariant = 'solid' | 'outline' | 'soft';
export const buttonClass = (v: ButtonVariant = 'solid') =>
  cn(buttonBase, v === 'solid' ? buttonSolid : v === 'outline' ? buttonOutline : buttonSoft);


/* ---------- Tiles / Cards (con espaciado adaptativo mejorado) ---------- */
export const tile =
  'group relative rounded-2xl border shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md ' +
  'border-[color:var(--border)] bg-[color:var(--surface)]';

export const tileInner = 
  'p-[calc(1.25rem*var(--spacing-scale))]';

// MODIFICADO: Burbuja más adaptativa que crece con el contenido
export const tileIconWrap =
  'inline-flex items-center justify-center rounded-xl ring-1 ring-inset ' +
  'min-h-[calc(2.5rem*var(--spacing-scale)*var(--font-scale))] ' +
  'min-w-[calc(2.5rem*var(--spacing-scale)*var(--font-scale))] ' +
  'p-[calc(0.5rem*var(--spacing-scale))] ' +
  'text-[color:var(--brand-700)] ring-[color-mix(in oklch,var(--brand-500) 25%, white)] ' +
  'bg-[color-mix(in oklch,var(--brand-500) 15%, white)] group-hover:bg-[color-mix(in oklch,var(--brand-500) 25%, white)]';

export const tileTitle = 
  'mt-[calc(0.75rem*var(--spacing-scale))] ' +
  'font-medium ' +
  'text-[calc(1rem*var(--font-scale))]';

export const tileDesc = 
  'text-[calc(0.875rem*var(--font-scale))] ' +
  'text-gray-600 dark:text-gray-300';

/* ---------- Icon helpers (adaptativo mejorado) ---------- */
// MODIFICADO: Iconos que se adaptan tanto a font-scale como spacing-scale
export const iconSm = 
  'emoji-icon icon-adaptive-sm ' +
  'h-[calc(1.25rem*var(--font-scale)*var(--spacing-scale))] ' +
  'w-[calc(1.25rem*var(--font-scale)*var(--spacing-scale))]';

export const iconMd = 
  'emoji-icon icon-adaptive ' +
  'h-[calc(1.5rem*var(--font-scale)*var(--spacing-scale))] ' +
  'w-[calc(1.5rem*var(--font-scale)*var(--spacing-scale))]';
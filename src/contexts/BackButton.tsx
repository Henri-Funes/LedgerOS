"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { cn } from "@/styles/stylesHome";

type BackButtonProps = {
  label?: string;
  /** estilo visual */
  variant?: "primary" | "secondary" | "ghost";
  /** ruta a donde caer si no hay historial ni referrer */
  fallbackHref?: string;
  /** clases extra */
  className?: string;
  /** icono opcional (por defecto ←) */
  icon?: React.ReactNode;
  /** accesibilidad */
  title?: string;
  ariaLabel?: string;
  /** ocultar al imprimir */
  hideOnPrint?: boolean;
};

export default function BackButton({
  label = "Atrás",
  variant = "secondary",
  fallbackHref = "/",
  className,
  icon,
  title,
  ariaLabel,
  hideOnPrint = true,
}: BackButtonProps) {
  const router = useRouter();

  const baseBtn = cn(
    "inline-flex items-center justify-center",
    "gap-[calc(0.5rem*var(--spacing-scale))]",
    "rounded-xl",
    "px-[calc(1.25rem*var(--spacing-scale))]",
    "py-[calc(0.75rem*var(--spacing-scale))]",
    "text-[calc(0.875rem*var(--font-scale))] font-medium",
    "transition-all duration-200 ease-out will-change-transform",
    "hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99]",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
  );

  const variants = {
    primary: cn(
      "text-white shadow-sm",
      "bg-[color:var(--brand-500)]",
      "hover:bg-[color-mix(in oklch,var(--brand-500) 88%, black)]",
      "focus-visible:ring-[color:var(--brand-500)]"
    ),
    secondary: cn(
      "border border-[color:var(--border)]",
      "bg-[color:var(--surface)] text-[color:var(--fg)]",
      "hover:bg-[color:var(--muted)]",
      "focus-visible:ring-[color:var(--brand-500)]"
    ),
    ghost: cn(
      "text-[color:var(--fg)]",
      "hover:bg-[color:var(--muted)]",
      "focus-visible:ring-[color:var(--brand-500)]"
    ),
  } as const;

  const handleBack = () => {
    if (typeof window === "undefined") return;

    // 1) si hay historial, vuelve
    if (window.history.length > 1) {
      router.back();
      return;
    }

    // 2) si hay referrer del mismo origen, navega ahí
    try {
      const ref = document.referrer;
      if (ref) {
        const refURL = new URL(ref);
        if (refURL.origin === window.location.origin) {
          window.location.href = refURL.href;
          return;
        }
      }
    } catch {
      /* no-op */
    }

    // 3) fallback definido
    if (fallbackHref) {
      router.push(fallbackHref);
      return;
    }

    // 4) último intento al historial
    window.history.go(-1);
  };

  return (
    <button
      onClick={handleBack}
      className={cn(baseBtn, variants[variant], hideOnPrint && "print:hidden", className)}
      aria-label={ariaLabel ?? label}
      title={title ?? label}
      type="button"
    >
      <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">
        {icon ?? "←"}
      </span>
      <span>{label}</span>
    </button>
  );
}

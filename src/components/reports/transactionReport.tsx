// src/components/reports/transactionReport.tsx
"use client";
import BackButton from "@/contexts/BackButton";

import {
  actionsGrid,
  buttonClass,
  cn,
  container,
  heading,
  iconMd,
  shell,
  subheading,
  tile,
  tileDesc,
  tileIconWrap,
  tileInner,
  tileTitle,
} from "@/styles/stylesHome";
import Link from "next/link";
import React from "react";

type Option = {
  title: string;
  desc: string;
  href: string;
  icon: string;
};

const options: Option[] = [
  {
    title: "Comprobantes Contables",
    desc: "Alta y consulta de asientos (ingreso/egreso/diario).",
    href: "/reports/routeTransactionReport/subreports/accountingvoucher",
    icon: "🧾",
  }
  ,
  {
    title: "Partidas contables",
    desc: "Entradas y salidas de efectivo por fecha.",
    href: "/reports/routeTransactionReport/subreports/cashbook",
    icon: "💵",
  },
  {
    title: "Libro Diario",
    desc: "Asientos cronológicos del período.",
    href: "/reports/routeTransactionReport/subreports/dailybook",
    icon: "📘",
  },
  {
    title: "Libro Diario Mayor",
    desc: "Mayorización: movimientos por cuenta desde el diario.",
    href: "/reports/routeTransactionReport/subreports/generalledger",
    icon: "📒",
  },
  {
    title: "Diario Mayor",
    desc: "Saldos acumulados por cuenta (mayor).",
    href: "/reports/routeTransactionReport/subreports/majordairy",
    icon: "📗",
  },
  {
    title: "Detalle de la cuenta",
    desc: "Movimientos y saldo de una cuenta específica.",
    href: "/reports/routeTransactionReport/subreports/accountdetail",
    icon: "🔎",
  },
];


const TransactionReport: React.FC = () => {
  return (
    <div className={shell}>
      <div className={container}>
        {/* Botón Atrás */}
        <div className="mb-4 flex justify-start no-print">
          <BackButton variant="secondary" fallbackHref="/" />
        </div>
        <header>
          <h1 className={heading}>Reportes</h1>
          <p className={subheading}>Elige una opción para continuar</p>
        </header>

        <div className={actionsGrid}>
          {options.map((opt, idx) => {
            if (idx === 0 || idx === 1) {
              // Comprobantes Contables y Partidas contables habilitados
              return (
                <Link
                  key={opt.title}
                  href={opt.href}
                  aria-label={opt.title}
                  className={tile}
                >
                  <div className={tileInner}>
                    <span className={cn(tileIconWrap, "shrink-0")}> 
                      <span className={iconMd} aria-hidden="true">
                        {opt.icon}
                      </span>
                    </span>
                    <div className="mt-3">
                      <div className={tileTitle}>{opt.title}</div>
                      <div className={tileDesc}>{opt.desc}</div>
                    </div>
                    <div className="mt-4">
                      <span className={buttonClass("solid")}>Abrir</span>
                    </div>
                  </div>
                </Link>
              );
            }
            // Otras opciones deshabilitadas con candado y "Próximamente"
            return (
              <div key={opt.title} className="relative">
                <div className={cn(tile, "cursor-not-allowed opacity-60")}> 
                  <div className={tileInner}>
                    <span className={cn(tileIconWrap, "shrink-0")}> 
                      <span className={iconMd} aria-hidden="true">
                        {opt.icon}
                      </span>
                    </span>
                    <div className="mt-3">
                      <div className={tileTitle}>{opt.title}</div>
                      <div className={tileDesc}>{opt.desc}</div>
                    </div>
                    <div className="mt-4">
                      <span className={buttonClass("solid")}>Abrir</span>
                    </div>
                  </div>
                </div>
                {/* Overlay con candado y texto "Próximamente" */}
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/20 backdrop-blur-[2px] rounded-xl pointer-events-none">
                  <span className="text-4xl mb-2">🔒</span>
                  <span className="text-sm font-semibold text-white bg-black/50 px-3 py-1 rounded-full">
                    Próximamente
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default TransactionReport;

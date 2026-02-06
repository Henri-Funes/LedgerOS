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
import React from "react";

type Option = {
    title: string;
    desc: string;
    href: string;
    icon: string;
};

const options: Option[] = [
    {
        title: "Diario Mayor",
        desc: "Saldos acumulados por cuenta (mayor).",
        href: "/reports/routeBalanceReport/subreports/majordairy",
        icon: "📗",
    },
];

const BalanceReport: React.FC = () => {
    return (
        <div className={shell}>
            <div className={container}>
                {/* Botón Atrás */}
                <div className="mb-4 flex justify-start no-print">
                    <BackButton variant="secondary" fallbackHref="/" />
                </div>
                <header>
                    <h1 className={heading}>Reportes de Balance</h1>
                    <p className={subheading}>Elige una opción para continuar</p>
                </header>

                <div className={actionsGrid}>
                    {options.map((opt) => (
                        <a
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
                        </a>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default BalanceReport;
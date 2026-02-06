// src/components/reports/subreportsTranssaction/PrintableReceipt.tsx
"use client";

import React from "react";
import type { BankMovementDetail } from "@/server/transaction/accountingvoucher/detailTypes";
import {
  logDetailsReceived,
  logLinesReceived,
  logMissingDetails,
  logTotalsReceived,
} from '@/debug/componentsdebug/reports/subreportsTranssaction/PrintableReceiptDebug';

/**
 * Parsea una fecha en formato YYYY-MM-DD a un objeto Date sin problemas de timezone
 * Evita que JavaScript interprete la fecha como UTC y la ajuste a la zona horaria local
 * @param dateString Fecha en formato YYYY-MM-DD
 * @returns Date object con la fecha correcta en hora local
 */
const parseLocalDate = (dateString: string): Date => {
  const [year, month, day] = dateString.split('-').map(Number);
  return new Date(year, month - 1, day);
};

interface PrintableReceiptProps {
  details: BankMovementDetail;
}

/**
 * Componente optimizado para impresión de comprobantes contables
 * Diseño vertical tipo recibo, minimalista y compacto
 */
export const PrintableReceipt: React.FC<PrintableReceiptProps> = ({ details }) => {
  // Debug: Ver qué datos estamos recibiendo
  logDetailsReceived(details);
  logLinesReceived(details?.lineas);
  logTotalsReceived(details?.totales);

  if (!details) {
    logMissingDetails();
    return <div style={{ padding: '20px', color: 'red' }}>Error: No se recibieron datos del comprobante</div>;
  }

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat("es-MX", {
      style: "currency",
      currency: details.moneda || "MXN",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    const date = parseLocalDate(dateString);
    return date.toLocaleDateString("es-MX", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  };

  return (
    <div style={{
      fontFamily: 'Arial, sans-serif',
      fontSize: '9px',
      lineHeight: '1.3',
      color: '#000',
      maxWidth: '100%',
      margin: '0 auto',
      padding: '8px',
    }}>
      {/* ENCABEZADO */}
      <div style={{
        textAlign: 'center',
        borderBottom: '1px solid #333',
        paddingBottom: '6px',
        marginBottom: '6px',
      }}>
        <h1 style={{
          fontSize: '12px',
          fontWeight: 'bold',
          margin: '0 0 2px 0',
        }}>
          {process.env.NEXT_PUBLIC_COMPANY_NAME || "Your Company Name"}
        </h1>
        <p style={{
          fontSize: '8px',
          margin: '0',
          color: '#555',
        }}>
          COMPROBANTE CONTABLE NO.
        </p>
      </div>

      {/* INFORMACIÓN GENERAL */}
      <div style={{
        border: '1px solid #333',
        padding: '4px',
        marginBottom: '4px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2px' }}>
          <span style={{ fontWeight: 'bold', fontSize: '8px' }}>E EG-202309-00791</span>
          <div style={{ textAlign: 'right', fontSize: '7px' }}>
            <div>Página</div>
            <div>Fecha: {formatDate(details.fecha)}</div>
            <div>Hora: {new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>
      </div>

      {/* FECHA COMPROBANTE */}
      <div style={{
        backgroundColor: '#f0f0f0',
        padding: '3px 4px',
        marginBottom: '4px',
        fontSize: '8px',
        fontWeight: 'bold',
        textAlign: 'center',
      }}>
        FECHA COMPROBANTE: {formatDate(details.fecha)}
      </div>

      {/* TABLA DE CUENTAS - FORMATO VERTICAL COMPACTO */}
      <table style={{
        width: '100%',
        borderCollapse: 'collapse',
        fontSize: '7px',
        marginBottom: '4px',
      }}>
        <thead>
          <tr style={{ backgroundColor: '#e0e0e0' }}>
            <th style={{
              border: '1px solid #333',
              padding: '2px 3px',
              textAlign: 'left',
              fontWeight: 'bold',
            }}>
              CUENTA CONTABLE
            </th>
            <th style={{
              border: '1px solid #333',
              padding: '2px 3px',
              textAlign: 'left',
              fontWeight: 'bold',
            }}>
              CONCEPTO
            </th>
            <th style={{
              border: '1px solid #333',
              padding: '2px 3px',
              textAlign: 'right',
              fontWeight: 'bold',
              width: '60px',
            }}>
              DEBE
            </th>
          </tr>
        </thead>
        <tbody>
          {details.lineas.map((linea, index) => (
            <React.Fragment key={index}>
              {/* Fila de cuenta y concepto */}
              <tr>
                <td style={{
                  border: '1px solid #333',
                  padding: '2px 3px',
                  verticalAlign: 'top',
                }}>
                  <div style={{ fontWeight: 'bold' }}>{linea.codigo_cuenta}</div>
                  <div style={{ fontSize: '6px', color: '#555' }}>{linea.nombre_cuenta}</div>
                </td>
                <td style={{
                  border: '1px solid #333',
                  padding: '2px 3px',
                  fontSize: '6.5px',
                }}>
                  {linea.descripcion}
                </td>
                <td style={{
                  border: '1px solid #333',
                  padding: '2px 3px',
                  textAlign: 'right',
                  fontWeight: 'bold',
                }}>
                  {linea.debe > 0 ? formatCurrency(linea.debe) : ''}
                </td>
              </tr>
            </React.Fragment>
          ))}
        </tbody>
      </table>

      {/* TOTALES */}
      <div style={{
        border: '1px solid #333',
        padding: '4px',
        marginBottom: '4px',
        backgroundColor: '#f9f9f9',
      }}>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          marginBottom: '3px',
          paddingBottom: '3px',
          borderBottom: '1px solid #ddd',
        }}>
          <span style={{ fontWeight: 'bold', fontSize: '8px' }}>TOTALES...</span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '7px',
          marginBottom: '2px',
        }}>
          <span>Hecho por:</span>
          <span>Revisado</span>
          <span>Autorizado</span>
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          fontSize: '8px',
          fontWeight: 'bold',
          marginTop: '3px',
        }}>
          <span style={{ marginRight: '8px' }}>DEBE: {formatCurrency(details.totales.debe)}</span>
          <span>HABER: {formatCurrency(details.totales.haber)}</span>
        </div>
      </div>

      {/* CUENTA BANCARIA */}
      <div style={{
        fontSize: '7px',
        padding: '3px 4px',
        backgroundColor: '#f0f0f0',
        marginBottom: '4px',
      }}>
        <strong>Cuenta Bancaria:</strong> {details.cuenta_banco_id} - {details.cuenta_banco_nombre}
      </div>

      {/* PIE DE PÁGINA */}
      <div style={{
        textAlign: 'right',
        fontSize: '7px',
        color: '#666',
        marginTop: '6px',
        paddingTop: '4px',
        borderTop: '1px solid #ddd',
      }}>
        Moneda: {details.moneda}
      </div>
    </div>
  );
};

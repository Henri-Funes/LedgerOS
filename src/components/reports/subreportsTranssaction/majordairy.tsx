"use client";

import React, { useMemo, useState } from "react";
import FilterReport from "@/contexts/FilterReport";
import { generateReportPDF, createTableContent } from "@/lib/pdf/generateReportPDF";

type Scope = "page" | "filtered" | "all";
type MajorRow = { code: string; name: string; balance: number };

export default function MajorDairyReport() {
  const [data] = useState<MajorRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  const filtered = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return data;
    return data.filter(r => [r.code, r.name].join(" ").toLowerCase().includes(t));
  }, [data, searchTerm]);

  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const goToPage = (p: number) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));

  // Función de impresión usando pdfMake
  const handlePrint = async (scope: Scope) => {
    // Determinar qué datos usar según el scope
    const dataToExport = scope === 'page' ? paginated : scope === 'filtered' ? filtered : data;
    
    if (dataToExport.length === 0) {
      alert('No hay datos para imprimir');
      return;
    }

    // Crear contenido de la tabla
    const tableContent = createTableContent(
      ['Código', 'Nombre', 'Saldo'],
      dataToExport.map(row => [
        row.code,
        row.name,
        row.balance.toFixed(2),
      ]),
      ['auto', '*', 'auto'] // Anchos de columnas
    );

    // Generar PDF
    await generateReportPDF({
      title: 'Major Dairy Report',
      content: [tableContent],
      fileName: 'major-dairy-report',
      includeHeader: true,
    });
  };

  const exportExcel = async () => alert("Export placeholder");

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl p-6">
        <FilterReport
          title="Major Dairy"
          version="v1.0"
          totalCount={filtered.length}
          totalLabel="cuentas"
          searchTerm={searchTerm}
          onSearchChange={(v) => { setSearchTerm(v); setCurrentPage(1); }}
          onPrint={handlePrint}
          exportExcel={() => exportExcel()}
        />

        <div className="mt-4">
          {paginated.length === 0 ? (
            <div className="text-center text-gray-500">No hay cuentas</div>
          ) : (
            <table className="w-full">
              <thead><tr><th>Código</th><th>Nombre</th><th className="text-right">Saldo</th></tr></thead>
              <tbody>
                {paginated.map((r, i) => (
                  <tr key={`${r.code}-${i}`}>
                    <td>{r.code}</td>
                    <td>{r.name}</td>
                    <td className="text-right">{r.balance}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {filtered.length > itemsPerPage && (
          <div className="mt-3 flex items-center justify-end gap-2">
            <button onClick={() => goToPage(currentPage - 1)} disabled={currentPage === 1}>←</button>
            <span> Página {currentPage} de {totalPages} </span>
            <button onClick={() => goToPage(currentPage + 1)} disabled={currentPage === totalPages}>→</button>
          </div>
        )}
      </div>
    </div>
  );
}

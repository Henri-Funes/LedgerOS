"use client";

import React, { useMemo, useState } from "react";
import FilterReport from "@/contexts/FilterReport";
import { generateReportPDF, createTableContent } from "@/lib/pdf/generateReportPDF";

type Scope = "page" | "filtered" | "all";
type DayRow = { date: string; account: string; desc: string; amount: number };

export default function DayliBookReport() {
  const [data] = useState<DayRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  const filtered = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return data;
    return data.filter(r => [r.date, r.account, r.desc].join(" ").toLowerCase().includes(t));
  }, [data, searchTerm]);

  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const goToPage = (p: number) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));

  const handlePrint = async (scope: Scope) => {
    const dataToExport = scope === 'page' ? paginated : scope === 'filtered' ? filtered : data;
    
    if (dataToExport.length === 0) {
      alert('No hay datos para imprimir');
      return;
    }

    const tableContent = createTableContent(
      ['Fecha', 'Cuenta', 'Descripción', 'Monto'],
      dataToExport.map(row => [
        row.date,
        row.account,
        row.desc,
        row.amount.toFixed(2),
      ]),
      ['auto', 'auto', '*', 'auto']
    );

    await generateReportPDF({
      title: 'Daily Book Report',
      content: [tableContent],
      fileName: 'daily-book-report',
      orientation: 'landscape',
    });
  };

  const exportExcel = async () => alert("Export placeholder");

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl p-6">
        <FilterReport
          title="Dayli Book"
          version="v1.0"
          totalCount={filtered.length}
          totalLabel="registros"
          searchTerm={searchTerm}
          onSearchChange={(v) => { setSearchTerm(v); setCurrentPage(1); }}
          onPrint={handlePrint}
          exportExcel={() => exportExcel()}
        />

        <div className="mt-4">
          {paginated.length === 0 ? (
            <div className="text-center text-gray-500">No hay entradas</div>
          ) : (
            <table className="w-full">
              <thead><tr><th>Fecha</th><th>Cuenta</th><th>Descripción</th><th className="text-right">Monto</th></tr></thead>
              <tbody>
                {paginated.map((r, i) => (
                  <tr key={`${r.account}-${i}`}>
                    <td>{r.date}</td>
                    <td>{r.account}</td>
                    <td>{r.desc}</td>
                    <td className="text-right">{r.amount}</td>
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

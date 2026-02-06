"use client";

import FilterReport from "@/contexts/FilterReport";
import { createTableContent, generateReportPDF } from "@/lib/pdf/generateReportPDF";
import { useMemo, useState } from "react";

type Scope = "page" | "filtered" | "all";
type CashRow = { date: string; ref: string; description: string; debit: number; credit: number };

export default function AccountingEntriesReport() {
  const [data] = useState<CashRow[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  const filtered = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return data;
    return data.filter(r => [r.date, r.ref, r.description].join(" ").toLowerCase().includes(t));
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
      ['Fecha', 'Ref.', 'Descripción', 'Debe', 'Haber'],
      dataToExport.map(row => [
        row.date,
        row.ref,
        row.description,
        row.debit.toFixed(2),
        row.credit.toFixed(2),
      ]),
      ['auto', 'auto', '*', 'auto', 'auto']
    );

    await generateReportPDF({
      title: 'Partidas contables',
      content: [tableContent],
      fileName: 'partidas-contables',
      orientation: 'landscape',
    });
  };

  const exportExcel = async () => alert("Export placeholder");

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl p-6">
        <FilterReport
          title="Partidas contables"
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
            <div className="text-center text-gray-500">No hay movimientos</div>
          ) : (
            <table className="w-full">
              <thead><tr><th>Fecha</th><th>Ref</th><th>Desc</th><th className="text-right">Debe</th><th className="text-right">Haber</th></tr></thead>
              <tbody>
                {paginated.map((r, i) => (
                  <tr key={`${r.ref}-${i}`}>
                    <td>{r.date}</td>
                    <td>{r.ref}</td>
                    <td>{r.description}</td>
                    <td className="text-right">{r.debit}</td>
                    <td className="text-right">{r.credit}</td>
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

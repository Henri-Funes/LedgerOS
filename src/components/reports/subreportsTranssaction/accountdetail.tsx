"use client";

import React, { useMemo, useState } from "react";
import FilterReport from "@/contexts/FilterReport";
import { generateReportPDF, createTableContent } from "@/lib/pdf/generateReportPDF";

type Scope = "page" | "filtered" | "all";

interface Row {
  id: string;
  name: string;
  value: number;
}

export default function AccountDetailReport() {
  const [data] = useState<Row[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 30;

  const filtered = useMemo(() => {
    const t = searchTerm.trim().toLowerCase();
    if (!t) return data;
    return data.filter(r => (r.name || "").toLowerCase().includes(t));
  }, [data, searchTerm]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / itemsPerPage));
  const paginated = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const goToPage = (p: number) => setCurrentPage(Math.max(1, Math.min(p, totalPages)));

  const handlePrint = async (scope: Scope) => {
    const dataToExport = scope === 'page' ? paginated : scope === 'filtered' ? filtered : data;
    
    if (dataToExport.length === 0) {
      alert('No hay datos para imprimir');
      return;
    }

    const tableContent = createTableContent(
      ['ID', 'Nombre', 'Valor'],
      dataToExport.map(row => [
        row.id,
        row.name,
        row.value.toFixed(2),
      ]),
      ['auto', '*', 'auto']
    );

    await generateReportPDF({
      title: 'Account Detail Report',
      content: [tableContent],
      fileName: 'account-detail-report',
    });
  };

  const exportExcel = async () => {
    alert("Export placeholder");
  };

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-7xl p-6">
        <FilterReport
          title="Account Detail"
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
            <div className="text-center text-gray-500">No hay datos</div>
          ) : (
            <table className="w-full">
              <thead><tr><th>Id</th><th>Nombre</th><th className="text-right">Valor</th></tr></thead>
              <tbody>
                {paginated.map(r => (
                  <tr key={r.id}>
                    <td>{r.id}</td>
                    <td>{r.name}</td>
                    <td className="text-right">{r.value}</td>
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

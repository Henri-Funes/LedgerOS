// src/components/querisFinance/auxiliarBancos.tsx
"use client";

import { getAllBanks, type BankInfo } from "@/data/banks/banksConfig";
import { exportAuxiliarBancosToExcel } from "@/lib/excel";
import { generateAuxiliarBancosPDF } from "@/lib/pdf/generateAuxiliarBancosPDF";
import { Calendar, Download, FileText, Printer, RefreshCw, Search } from "lucide-react";
import React, { useState } from "react";

// Tipos de datos
interface BankMovement {
  partida: string;
  fecha: string;
  descripcion: string;
  debito: number;
  credito: number;
  balance: number;
}

interface BankAccountData {
  codigo: string;
  numero: string;
  nombre: string;
  saldoInicial: number;
  saldoFinal: number;
  movements: BankMovement[];
  totalDebito: number;
  totalCredito: number;
  cantidadMovimientos: number;
}

interface BankGroupData {
  banco: BankInfo;
  cuentas: BankAccountData[];
}

interface SaldoBancarioResponse {
  success: boolean;
  data: {
    moneda: string;
    periodo: {
      desde: string;
      hasta: string;
    };
    resumen: {
      saldo_inicial: number;
      total_cargos: number;
      total_abonos: number;
      saldo_final: number;
      cantidad_movimientos: number;
    };
  };
}

interface LineaPartida {
  codigo_cuenta: string;
  debe: number;
  haber: number;
  descripcion?: string;
}

interface PartidaAPI {
  partida: string;
  correlativo: string;
  fecha: string;
  descripcion: string;
  concepto: string;
  lineas?: LineaPartida[];
}

const AuxiliarBancos: React.FC = () => {
  const banks = getAllBanks();
  
  // Obtener fecha actual en formato YYYY-MM-DD
  const today = new Date().toISOString().split('T')[0];
  
  // Estados
  const [selectedBank, setSelectedBank] = useState<string>("");
  const [dateFrom, setDateFrom] = useState<string>("2026-01-01");
  const [dateTo, setDateTo] = useState<string>(today); // Fecha actual por defecto
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [_bankData, setBankData] = useState<BankGroupData[]>([]);
  const [bankDataOriginal, setBankDataOriginal] = useState<BankGroupData[]>([]); // Data sin filtrar
  const [error, setError] = useState<string>("");
  
  // Cache de partidas para evitar consultas repetidas
  const [partidasCache, setPartidasCache] = useState<{
    fechas: { desde: string; hasta: string };
    partidas: PartidaAPI[];
  } | null>(null);

  // Filtrado de bancos y aplicación de búsqueda
  const filteredBanks = React.useMemo(() => {
    let filtered = bankDataOriginal.filter(bankGroup => {
      if (!selectedBank || selectedBank === "") return false;
      if (selectedBank === "all") return true;
      return bankGroup.banco.codigo === selectedBank;
    });

    // Aplicar búsqueda si hay término
    if (searchTerm.trim()) {
      const searchLower = searchTerm.toLowerCase().trim();
      
      filtered = filtered.map(bankGroup => ({
        ...bankGroup,
        cuentas: bankGroup.cuentas.map(cuenta => ({
          ...cuenta,
          movements: cuenta.movements.filter(mov => 
            mov.partida.toLowerCase().includes(searchLower) ||
            mov.fecha.includes(searchLower) ||
            mov.descripcion.toLowerCase().includes(searchLower)
          )
        }))
      }));
    }

    return filtered;
  }, [bankDataOriginal, selectedBank, searchTerm]);

  // Generar sugerencias de autocompletado
  const searchSuggestions = React.useMemo(() => {
    if (!searchTerm.trim() || searchTerm.length < 2) return [];
    
    const suggestions = new Set<string>();
    const searchLower = searchTerm.toLowerCase();
    
    bankDataOriginal.forEach(bankGroup => {
      bankGroup.cuentas.forEach(cuenta => {
        cuenta.movements.forEach(mov => {
          // Buscar en partida
          if (mov.partida.toLowerCase().includes(searchLower)) {
            suggestions.add(mov.partida);
          }
          // Buscar en fecha
          if (mov.fecha.includes(searchTerm)) {
            suggestions.add(mov.fecha);
          }
          // Buscar en descripción
          if (mov.descripcion.toLowerCase().includes(searchLower)) {
            suggestions.add(mov.descripcion);
          }
        });
      });
    });
    
    return Array.from(suggestions).slice(0, 10); // Máximo 10 sugerencias
  }, [bankDataOriginal, searchTerm]);

  const handleLoadData = async () => {
    setLoading(true);
    setError("");
    setSearchTerm(""); // Limpiar búsqueda al cargar nuevos datos
    
    try {
      console.log('[AuxiliarBancos] Cargando datos...');
      console.log('[AuxiliarBancos] Banco seleccionado:', selectedBank);
      console.log('[AuxiliarBancos] Fechas:', { desde: dateFrom, hasta: dateTo });
      
      // Determinar qué bancos cargar
      const banksToLoad = selectedBank === "all" || !selectedBank ? banks : banks.filter(b => b.codigo === selectedBank);
      
      console.log('[AuxiliarBancos] Bancos a cargar:', banksToLoad.length);
      
      // PASO 1: Cargar saldos bancarios
      const loadedBanks: BankGroupData[] = [];
      
      for (const bank of banksToLoad) {
        try {
          console.log('[AuxiliarBancos] Cargando saldo banco:', bank.bancos, 'Código:', bank.codigo);
          
          const apiUrl = `/api/questions/saldo-bancario?cuenta_contable_id=${bank.codigo}&desde=${dateFrom}&hasta=${dateTo}`;
          const response = await fetch(apiUrl);
          
          if (!response.ok) {
            const errorText = await response.text();
            console.error('[AuxiliarBancos] Error response:', errorText);
            throw new Error(`Error al cargar datos de ${bank.bancos}`);
          }
          
          const result: SaldoBancarioResponse = await response.json();
          
          if (result.success) {
            
            const bankGroup: BankGroupData = {
              banco: bank,
              cuentas: [
                {
                  codigo: bank.codigo,
                  numero: bank.chequeras || '',
                  nombre: bank.bancos,
                  saldoInicial: result.data.resumen.saldo_inicial,
                  saldoFinal: result.data.resumen.saldo_final,
                  movements: [],
                  totalDebito: result.data.resumen.total_cargos,
                  totalCredito: result.data.resumen.total_abonos,
                  cantidadMovimientos: result.data.resumen.cantidad_movimientos
                }
              ]
            };
            
            loadedBanks.push(bankGroup);
          }
        } catch (err) {
          console.error(`[AuxiliarBancos] Error cargando ${bank.bancos}:`, err);
        }
      }
      
      // PASO 2: Cargar partidas si hay saldos
      if (loadedBanks.length > 0) {
        // Verificar si las partidas ya están en cache para estas fechas
        const cacheValido = partidasCache && 
                           partidasCache.fechas.desde === dateFrom && 
                           partidasCache.fechas.hasta === dateTo;
        
        let todasPartidas: PartidaAPI[] = [];
        
        if (cacheValido) {
          console.log('[AuxiliarBancos] Usando partidas desde cache');
          todasPartidas = partidasCache.partidas;
        } else {
          console.log('[AuxiliarBancos] Cargando TODAS las partidas desde API (1000 por página)');
          
          // Hacer primera llamada para conocer total de páginas
          let page = 1;
          let hasMorePages = true;
          
          while (hasMorePages) {
            try {
              const partidasUrl = `/api/questions/partidas?page=${page}&per_page=1000&desde=${dateFrom}&hasta=${dateTo}`;
              console.log(`[AuxiliarBancos] Cargando página ${page} (1000 registros por página)`);
              
              const partidasResponse = await fetch(partidasUrl);
              
              if (partidasResponse.ok) {
                const partidasResult = await partidasResponse.json();
                
                if (partidasResult.success && partidasResult.data) {
                  todasPartidas = [...todasPartidas, ...partidasResult.data];
                  console.log(`[AuxiliarBancos] Página ${page}: ${partidasResult.data.length} partidas. Total acumulado: ${todasPartidas.length}`);
                  
                  // Verificar si hay más páginas
                  if (partidasResult.meta) {
                    console.log(`[AuxiliarBancos] Meta: página ${partidasResult.meta.current_page} de ${partidasResult.meta.last_page}`);
                    hasMorePages = partidasResult.meta.current_page < partidasResult.meta.last_page;
                  } else {
                    // Si no hay meta, verificar si la página devolvió datos completos
                    hasMorePages = partidasResult.data.length === 1000; // Si devolvió 1000, puede haber más
                  }
                  
                  page++;
                } else {
                  hasMorePages = false;
                }
              } else {
                console.error(`[AuxiliarBancos] Error en página ${page}:`, partidasResponse.status);
                hasMorePages = false;
              }
            } catch (err) {
              console.error(`[AuxiliarBancos] Error cargando página ${page}:`, err);
              hasMorePages = false;
            }
          }
          
          console.log(`[AuxiliarBancos] Carga completa: ${todasPartidas.length} partidas totales en memoria`);
          
          // Guardar en cache (se mantiene hasta que cambien las fechas)
          setPartidasCache({
            fechas: { desde: dateFrom, hasta: dateTo },
            partidas: todasPartidas
          });
        }
        
        console.log('[AuxiliarBancos] Total partidas obtenidas:', todasPartidas.length);
        
        // PASO 3: Asignar partidas a cada banco
        loadedBanks.forEach(bankGroup => {
          bankGroup.cuentas.forEach(cuenta => {
            // Filtrar partidas que tienen líneas con esta cuenta
            const partidasDeCuenta: BankMovement[] = [];
            
            todasPartidas.forEach(partida => {
              if (partida.lineas && Array.isArray(partida.lineas)) {
                const lineaCuenta = partida.lineas.find((linea: LineaPartida) => 
                  linea.codigo_cuenta === cuenta.codigo
                );
                
                if (lineaCuenta) {
                  // Calcular el balance (esto es simplificado, deberías calcularlo correctamente)
                  const debito = lineaCuenta.debe || 0;
                  const credito = lineaCuenta.haber || 0;
                  
                  partidasDeCuenta.push({
                    partida: partida.correlativo,
                    fecha: partida.fecha,
                    descripcion: lineaCuenta.descripcion || partida.concepto,
                    debito,
                    credito,
                    balance: 0 // Se calculará después
                  });
                }
              }
            });
            
            // Ordenar por fecha
            partidasDeCuenta.sort((a, b) => a.fecha.localeCompare(b.fecha));
            
            // Calcular balances acumulados
            let balanceAcumulado = cuenta.saldoInicial;
            partidasDeCuenta.forEach(mov => {
              balanceAcumulado = balanceAcumulado + mov.debito - mov.credito;
              mov.balance = balanceAcumulado;
            });
            
            cuenta.movements = partidasDeCuenta;
            
            console.log(`[AuxiliarBancos] Banco ${cuenta.nombre}: ${partidasDeCuenta.length} movimientos asignados`);
          });
        });
      }
      
      setBankData(loadedBanks);
      setBankDataOriginal(loadedBanks); // Guardar copia original sin filtrar
      
      if (loadedBanks.length === 0) {
        setError("No se pudieron cargar datos de ningún banco");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al cargar datos");
    } finally {
      setLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (filteredBanks.length === 0) {
      alert("No hay datos para exportar. Por favor carga los datos primero.");
      return;
    }

    // Exportar el primer banco con datos
    const banco = filteredBanks[0];
    const cuenta = banco.cuentas[0];

    generateAuxiliarBancosPDF(
      process.env.COMPANY_NAME || "Your Company Name",
      cuenta.codigo,
      cuenta.nombre,
      cuenta.numero,
      { desde: dateFrom, hasta: dateTo },
      cuenta.saldoInicial,
      cuenta.saldoFinal,
      cuenta.movements,
      cuenta.totalDebito,
      cuenta.totalCredito
    );
  };

  const handleExportExcel = () => {
    if (filteredBanks.length === 0) {
      alert("No hay datos para exportar. Por favor carga los datos primero.");
      return;
    }

    // Exportar el primer banco con datos
    const banco = filteredBanks[0];
    const cuenta = banco.cuentas[0];

    exportAuxiliarBancosToExcel(
      process.env.COMPANY_NAME || "Your Company Name",
      cuenta.codigo,
      cuenta.nombre,
      cuenta.numero,
      { desde: dateFrom, hasta: dateTo },
      cuenta.saldoInicial,
      cuenta.saldoFinal,
      cuenta.movements,
      cuenta.totalDebito,
      cuenta.totalCredito
    );
  };

  const handlePrint = () => {
    // Validar que hay datos para imprimir
    if (filteredBanks.length === 0) {
      alert('No hay datos para imprimir. Por favor, cargue los datos primero.');
      return;
    }

    // Crear una ventana de impresión con los datos
    const printWindow = window.open('', '', 'width=1200,height=800');
    if (!printWindow) {
      alert('No se pudo abrir la ventana de impresión. Por favor, verifique que los pop-ups no estén bloqueados.');
      return;
    }

    // Obtener los datos de la cuenta seleccionada
    const cuenta = filteredBanks[0].cuentas[0];
    const banco = filteredBanks[0].banco;

    const formatCurrencyForPrint = (value: number): string => {
      return new Intl.NumberFormat('es-SV', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }).format(value);
    };

    const fechaActual = new Date().toLocaleDateString('es-SV');

    // Generar el HTML para impresión
    const printContent = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Auxiliar de Bancos - ${cuenta.codigo}</title>
        <style>
          @media print {
            @page {
              size: landscape;
              margin: 1cm;
            }
          }
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            color: #000;
          }
          .header {
            background: #2563eb;
            color: white;
            padding: 15px;
            margin-bottom: 15px;
            border-radius: 4px;
          }
          .header-content {
            display: flex;
            justify-content: space-between;
            align-items: flex-start;
          }
          .header-left h1 {
            margin: 0;
            font-size: 18px;
          }
          .header-left h2 {
            margin: 5px 0 0 0;
            font-size: 16px;
          }
          .header-right {
            text-align: right;
            font-size: 11px;
          }
          .header-right div {
            margin: 3px 0;
          }
          .account-info {
            background: #d1d5db;
            padding: 10px;
            margin-bottom: 10px;
            font-weight: bold;
            border: 1px solid #9ca3af;
          }
          .saldo-box {
            background: #fef3c7;
            padding: 10px;
            margin-bottom: 10px;
            display: flex;
            justify-content: space-between;
            font-weight: bold;
            border: 1px solid #9ca3af;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 10px;
          }
          th {
            background: #d1d5db;
            padding: 8px;
            text-align: left;
            border: 1px solid #9ca3af;
            font-size: 11px;
            font-weight: bold;
          }
          td {
            padding: 6px 8px;
            border: 1px solid #d1d5db;
            font-size: 10px;
          }
          .text-right {
            text-align: right;
          }
          .total-row {
            background: #d1d5db;
            font-weight: bold;
          }
          .balance-cell {
            font-weight: bold;
          }
        </style>
      </head>
      <body>
        <div class="header">
          <div class="header-content">
            <div class="header-left">
              <h1>${banco.chequeras || banco.bancos}</h1>
              <h2>AUXILIAR DE BANCOS</h2>
            </div>
            <div class="header-right">
              <div>Fecha ${fechaActual}</div>
              <div>PERIODO: DEL ${dateFrom} AL ${dateTo}</div>
            </div>
          </div>
        </div>

        <div class="account-info">
          ${cuenta.codigo} - ${cuenta.nombre} ${cuenta.numero}
        </div>

        <div class="saldo-box">
          <span>SALDO INICIAL</span>
          <span>${formatCurrencyForPrint(cuenta.saldoInicial)}</span>
        </div>

        <div class="saldo-box">
          <span>SALDO FINAL</span>
          <span>${formatCurrencyForPrint(cuenta.saldoFinal)}</span>
        </div>

        <table>
          <thead>
            <tr>
              <th style="width: 100px;">PARTIDA</th>
              <th style="width: 90px;">FECHA</th>
              <th>DESCRIPCIÓN</th>
              <th class="text-right" style="width: 100px;">DEBITO</th>
              <th class="text-right" style="width: 100px;">CREDITO</th>
              <th class="text-right" style="width: 100px;">BALANCE</th>
            </tr>
          </thead>
          <tbody>
            ${cuenta.movements.map(mov => `
              <tr>
                <td>${mov.partida}</td>
                <td>${mov.fecha}</td>
                <td>${mov.descripcion}</td>
                <td class="text-right">${mov.debito > 0 ? formatCurrencyForPrint(mov.debito) : ''}</td>
                <td class="text-right">${mov.credito > 0 ? formatCurrencyForPrint(mov.credito) : ''}</td>
                <td class="text-right balance-cell">${formatCurrencyForPrint(mov.balance)}</td>
              </tr>
            `).join('')}
            <tr class="total-row">
              <td>TOTAL CUENTA</td>
              <td></td>
              <td></td>
              <td class="text-right">${formatCurrencyForPrint(cuenta.totalDebito)}</td>
              <td class="text-right">${formatCurrencyForPrint(cuenta.totalCredito)}</td>
              <td></td>
            </tr>
          </tbody>
        </table>

        <script>
          window.onload = function() {
            window.print();
            setTimeout(function() {
              window.close();
            }, 100);
          };
        </script>
      </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('es-SV', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(value);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950 p-6">
      <div className="max-w-[1600px] mx-auto">
        
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                Auxiliar de Bancos
              </h1>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Movimientos y saldos por cuenta bancaria
              </p>
            </div>
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl p-4 mb-6">
            <p className="text-red-800 dark:text-red-200 text-sm">{error}</p>
          </div>
        )}

        {/* Filtros */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-6 mb-6 border border-gray-200 dark:border-gray-700">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Selector de Banco */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Banco
              </label>
              <select
                value={selectedBank}
                onChange={(e) => setSelectedBank(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
              >
                <option value="">Seleccione un banco</option>
                <option value="all">Todos los bancos</option>
                {banks.map(bank => (
                  <option key={bank.codigo} value={bank.codigo}>
                    {bank.bancos}
                  </option>
                ))}
              </select>
            </div>

            {/* Fecha Desde */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="inline w-4 h-4 mr-1" />
                Fecha Desde
              </label>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>

            {/* Fecha Hasta */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Calendar className="inline w-4 h-4 mr-1" />
                Fecha Hasta
              </label>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all"
              />
            </div>

            {/* Búsqueda */}
            <div className="relative">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                <Search className="inline w-4 h-4 mr-1" />
                Buscar en movimientos
              </label>
              <input
                type="text"
                list="search-suggestions"
                placeholder="Buscar partida, fecha o descripción..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                disabled={bankDataOriginal.length === 0}
                className="w-full px-4 py-2.5 rounded-xl border-2 border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 focus:border-blue-500 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-500/20 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              />
              <datalist id="search-suggestions">
                {searchSuggestions.map((suggestion, idx) => (
                  <option key={idx} value={suggestion} />
                ))}
              </datalist>
              {searchTerm && (
                <button
                  onClick={() => setSearchTerm("")}
                  className="absolute right-3 top-9 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Botones de acción */}
          <div className="flex flex-wrap gap-3 mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleLoadData}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              {loading ? 'Cargando...' : 'Cargar Datos'}
            </button>

            <button
              onClick={handleExportPDF}
              className="flex items-center gap-2 px-5 py-2.5 bg-red-500 hover:bg-red-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              <Download className="w-4 h-4" />
              Exportar PDF
            </button>

            <button
              onClick={handleExportExcel}
              className="flex items-center gap-2 px-5 py-2.5 bg-green-500 hover:bg-green-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              <Download className="w-4 h-4" />
              Exportar Excel
            </button>

            <button
              onClick={handlePrint}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-600 hover:bg-gray-700 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all"
            >
              <Printer className="w-4 h-4" />
              Imprimir
            </button>
          </div>
        </div>

        {/* Contenido Principal */}
        {filteredBanks.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg p-12 text-center border border-gray-200 dark:border-gray-700">
            <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              No hay datos para mostrar. Selecciona un banco y un período, luego haz clic en "Cargar Datos".
            </p>
          </div>
        ) : (
          filteredBanks.map((bankGroup, bankIndex) => (
            <div key={bankIndex} className="mb-8">
              {/* Encabezado del Banco */}
              <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-t-2xl p-6 shadow-lg">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-bold mb-1">
                      {process.env.NEXT_PUBLIC_COMPANY_NAME || "Your Company Name"}
                    </h2>
                    <h3 className="text-xl font-semibold opacity-90">
                      AUXILIAR DE BANCOS
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-sm opacity-90">Página 1</p>
                    <p className="text-sm opacity-90">Fecha {new Date().toLocaleDateString('es-SV')}</p>
                    <p className="text-sm opacity-90">PERIODO: DEL {dateFrom} AL {dateTo}</p>
                  </div>
                </div>
              </div>

              {/* Por cada cuenta del banco */}
              {bankGroup.cuentas.map((cuenta, cuentaIndex) => (
                <div key={cuentaIndex} className="bg-white shadow-lg">
                  
                  {/* Encabezado de la cuenta */}
                  <div className="bg-gray-200 px-4 py-2 border-b border-gray-400">
                    <div className="font-bold text-sm text-black">
                      {cuenta.codigo} - {cuenta.nombre} {cuenta.numero}
                    </div>
                  </div>

                  {/* Saldo Inicial */}
                  <div className="bg-yellow-100 px-4 py-2 border-b border-gray-400 flex justify-between">
                    <span className="font-bold text-sm text-black">SALDO INICIAL</span>
                    <span className="font-bold text-sm text-right text-black">{formatCurrency(cuenta.saldoInicial)}</span>
                  </div>

                  {/* Saldo Final */}
                  <div className="bg-yellow-100 px-4 py-2 border-b border-gray-400 flex justify-between">
                    <span className="font-bold text-sm text-black">SALDO FINAL</span>
                    <span className="font-bold text-sm text-right text-black">
                      {formatCurrency(cuenta.saldoFinal)}
                    </span>
                  </div>

                  {/* Tabla de movimientos */}
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-gray-300 border-b border-gray-400">
                        <th className="px-2 py-2 text-left text-xs font-bold text-black border-r border-gray-400">PARTIDA</th>
                        <th className="px-2 py-2 text-left text-xs font-bold text-black border-r border-gray-400">FECHA</th>
                        <th className="px-2 py-2 text-left text-xs font-bold text-black border-r border-gray-400">DESCRIPCIÓN</th>
                        <th className="px-2 py-2 text-right text-xs font-bold text-black border-r border-gray-400">DEBITO</th>
                        <th className="px-2 py-2 text-right text-xs font-bold text-black border-r border-gray-400">CREDITO</th>
                        <th className="px-2 py-2 text-right text-xs font-bold text-black">BALANCE</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cuenta.movements.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="px-4 py-8 text-center text-gray-500 text-sm">
                            {cuenta.cantidadMovimientos > 0 
                              ? `${cuenta.cantidadMovimientos} movimientos disponibles. Por favor contacta al equipo de desarrollo para habilitar el detalle.`
                              : 'No hay movimientos en este período'
                            }
                          </td>
                        </tr>
                      ) : (
                        cuenta.movements.map((mov, movIndex) => (
                          <tr key={movIndex} className="border-b border-gray-300 hover:bg-gray-50">
                          <td className="px-2 py-2 text-xs text-black border-r border-gray-300">{mov.partida}</td>
                          <td className="px-2 py-2 text-xs text-black border-r border-gray-300">{mov.fecha}</td>
                          <td className="px-2 py-2 text-xs text-black border-r border-gray-300">{mov.descripcion}</td>
                          <td className="px-2 py-2 text-xs text-right text-black font-mono border-r border-gray-300">
                            {mov.debito > 0 ? formatCurrency(mov.debito) : ''}
                          </td>
                          <td className="px-2 py-2 text-xs text-right text-black font-mono border-r border-gray-300">
                            {mov.credito > 0 ? formatCurrency(mov.credito) : ''}
                          </td>
                          <td className="px-2 py-2 text-xs text-right text-black font-mono font-bold">
                            {formatCurrency(mov.balance)}
                          </td>
                        </tr>
                        ))
                      )}
                    </tbody>
                    
                    {/* Total de la cuenta */}
                    <tfoot>
                      <tr className="bg-gray-200 border-t-2 border-gray-400 font-bold">
                        <td className="px-2 py-2 text-xs text-black border-r border-gray-400">TOTAL CUENTA</td>
                        <td className="px-2 py-2 text-xs text-black border-r border-gray-400"></td>
                        <td className="px-2 py-2 text-xs text-black border-r border-gray-400"></td>
                        <td className="px-2 py-2 text-xs text-right text-black font-mono border-r border-gray-400">
                          {formatCurrency(cuenta.totalDebito)}
                        </td>
                        <td className="px-2 py-2 text-xs text-right text-black font-mono border-r border-gray-400">
                          {formatCurrency(cuenta.totalCredito)}
                        </td>
                        <td className="px-2 py-2"></td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              ))}
              
              {/* Borde inferior redondeado */}
              <div className="h-4 bg-gradient-to-r from-blue-600 to-blue-700 rounded-b-2xl shadow-lg"></div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default AuxiliarBancos;

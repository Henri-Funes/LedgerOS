"use client";

import React, { useEffect, useMemo, useState } from 'react';
import { cn } from '../../styles/stylesHome';
import BackButton from "@/contexts/BackButton";
import { determineAccountClass } from '@/lib/accounting/accountClassifier';
import { useActivityLogger } from '@/hooks/useActivityTracker';
import type { WorkSheet } from 'xlsx';
type XLSXModule = typeof import('xlsx');

import {
  logBalancesApiResponse,
  logBalancesDetailData,
  logBalancesDisplayCount,
  logBalancesError,
  logBalancesFilterCleared,
  logBalancesFoundSummary,
  logBalancesNoResults,
  logBalancesResultCount,
  logBalancesSearchStart,
  logBalancesTotals,
  logBalancesUrl,
  logCodeAdded,
  logCodeRemoved,
  logCodeSearchError,
  logCodeSearchFound,
  logCodeSearchNoResult,
  logCodeSearchStart,
  logEmptyCodeInput,
  logFilterTypeCleared,
  logFiltersReset,
  logGoToPageContext,
  logLocalTextFilter,
  logPaginationState,
  logRemoteNavigation,
  logRemotePaginationState,
  logRemotePaginationSummary,
  logSheetJsMissing,
  logTipoSaldoApiResponse,
  logTipoSaldoError,
  logTipoSaldoFilterStart,
  logTipoSaldoMetadata,
  logTipoSaldoNoResults,
  logTipoSaldoPageSuccess,
  logTipoSaldoUrl,
} from '@/debug/componentsdebug/reports/accountsCatalogDebug';

interface BalanceApiItem {
  codigo?: string | number;
  nombre?: string;
  tipo_saldo?: string;
  saldo?: number;
  fecha?: string;
}

interface BalanceApiResponse {
  success: boolean;
  data?: BalanceApiItem[];
  total_cuentas?: number;
  fecha?: string;
  error?: string;
}

interface TipoSaldoMetadata {
  total_pages?: number;
  total_records?: number;
  page?: number;
  has_more?: boolean;
  records_in_page?: number;
}

interface TipoSaldoResponse {
  success: boolean;
  data?: AccountData[];
  metadata?: TipoSaldoMetadata;
  error?: string;
}

interface AccountData {
  CUENTA: number;
  NOMBRECTA: string;
  TIPOCTA: string;
  CLASECTA: string;
  NIVELCTA: number;
  SALDOINI?: number | null; // ✅ Campo opcional para saldos
}

interface Metadata {
  total_registros: number;
  columnas_procesadas: string[];
  campos_requeridos: string[];
  fecha_conversion: string;
  version: string;
  current_page?: number;
  per_page?: number;
  total_pages?: number;
  has_next?: boolean;
  has_prev?: boolean;
}

interface AccountsCatalogProps {
  data: AccountData[];
  metadata: Metadata;
  companyName?: string;
  /** Función para cambiar de página en el servidor */
  onPageChange?: (page: number) => Promise<void>;
  /** Página actual del servidor */
  currentServerPage?: number;
  /** Indica si está cargando una nueva página */
  isLoadingPage?: boolean;
}

type Scope = 'page' | 'filtered' | 'all';

const AccountsCatalog: React.FC<AccountsCatalogProps> = ({
  data,
  metadata,
  companyName = process.env.COMPANY_NAME || "Your Company Name",
  onPageChange,
  currentServerPage = 1,
  isLoadingPage = false,
}) => {
  // Estados de filtros
  const [searchTerm, setSearchTerm] = useState('');
  const [remoteSearchLoading, setRemoteSearchLoading] = useState(false);
  const [remoteSearchError, setRemoteSearchError] = useState<string | null>(null);
  const [remoteSearchResult, setRemoteSearchResult] = useState<AccountData[] | null>(null);
  const [remoteFilterType, setRemoteFilterType] = useState<'codigo' | 'tipo_saldo' | null>(null);
  const [filterType, setFilterType] = useState('all');

  // Estados para filtro de saldos por códigos
  const [accountCodeInput, setAccountCodeInput] = useState('');
  const [accountCodesList, setAccountCodesList] = useState<string[]>([]);
  const [balancesDate, setBalancesDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split('T')[0]; // Formato YYYY-MM-DD
  });
  const [balancesResult, setBalancesResult] = useState<AccountData[] | null>(null);
  const [balancesLoading, setBalancesLoading] = useState(false);
  const [balancesError, setBalancesError] = useState<string | null>(null);

  // Estados para paginación remota (filtro de tipo)
  const [remoteCurrentPage, setRemoteCurrentPage] = useState(1);
  const [remoteTotalPages, setRemoteTotalPages] = useState(1);
  const [remoteTotalRecords, setRemoteTotalRecords] = useState(0);
  const [remotePerPage] = useState(50);

  // Paginación local (solo se usa cuando hay filtros activos)
  const [localCurrentPage, setLocalCurrentPage] = useState(1);
  const [itemsPerPageLocal] = useState(30);

  // Activity tracker
  const { trackCatalogo } = useActivityLogger();

  // Detectar si hay filtros activos
  const hasActiveFilters = searchTerm || filterType !== 'all' || accountCodesList.length > 0;

  // Usar paginación del servidor si no hay filtros, local si hay filtros
  const useServerPagination = !hasActiveFilters && onPageChange;

  // Rastrear actividad cuando cambian página o filtros
  useEffect(() => {
    const activeFilters: string[] = [];
    if (searchTerm) activeFilters.push(`búsqueda: "${searchTerm}"`);
    if (filterType !== 'all') activeFilters.push(`tipo: ${filterType}`);
    if (accountCodesList.length > 0) activeFilters.push(`códigos: ${accountCodesList.join(', ')}`);
    
    const currentPage = useServerPagination ? currentServerPage : localCurrentPage;
    trackCatalogo(currentPage, activeFilters.length > 0 ? activeFilters : undefined);
  }, [localCurrentPage, currentServerPage, searchTerm, filterType, accountCodesList, useServerPagination]);

  // Resetear paginación local cuando cambian los filtros
  useEffect(() => {
    setLocalCurrentPage(1);
  }, [searchTerm, filterType, accountCodesList]);

  // Filtrado de datos (solo se aplica si hay filtros activos)
  const filteredData = useMemo(() => {
    if (remoteSearchResult) return remoteSearchResult;
    if (balancesResult) return balancesResult;
    if (!hasActiveFilters) return data;

    return data.filter(item => {
      const matchesSearch = item.NOMBRECTA?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.CUENTA.toString().includes(searchTerm);

      const matchesType = filterType === 'all' || item.TIPOCTA === filterType;

      return matchesSearch && matchesType;
    });
  }, [data, searchTerm, filterType, hasActiveFilters, remoteSearchResult, balancesResult]);

  // Detectar si usar paginación remota (filtro de tipo activo)
  const useRemotePagination = remoteFilterType === 'tipo_saldo' && remoteSearchResult !== null;
  
  // Detectar si hay resultados de búsqueda de saldos
  const useBalancesResult = balancesResult !== null && balancesResult.length > 0;

  // Paginación: saldos > remota (filtro tipo) > servidor (sin filtros) > local (otros filtros)
  const currentPage = useBalancesResult
    ? 1 // Saldos siempre en página 1 (son pocos)
    : (useRemotePagination 
      ? remoteCurrentPage 
      : (useServerPagination ? currentServerPage : localCurrentPage));
    
  const totalPages = useBalancesResult
    ? 1 // Saldos en una sola página (máximo 5 cuentas)
    : (useRemotePagination
      ? remoteTotalPages
      : (useServerPagination 
        ? (metadata.total_pages || 1) 
        : Math.ceil(filteredData.length / itemsPerPageLocal)));
  
  // Log de estado de paginación
  logPaginationState({
    useBalancesResult,
    useRemotePagination,
    useServerPagination: Boolean(useServerPagination),
    currentPage,
    totalPages,
  });
  if (useBalancesResult) {
    logBalancesResultCount(balancesResult?.length || 0);
  }
  if (useRemotePagination) {
    logRemotePaginationState({
      currentPage: remoteCurrentPage,
      totalPages: remoteTotalPages,
      totalRecords: remoteTotalRecords,
    });
  }
  
  // Datos a mostrar en la tabla
  let paginatedData: AccountData[];
  let startIndex: number;
  let endIndex: number;
  let totalRecords: number;
  
  if (useBalancesResult) {
    // Búsqueda de saldos: mostramos todas las cuentas encontradas
    paginatedData = balancesResult || [];
    startIndex = 1;
    endIndex = paginatedData.length;
    totalRecords = paginatedData.length;
  logBalancesDisplayCount(paginatedData.length);
  } else if (useRemotePagination) {
    // Paginación remota (filtro de tipo): mostramos los datos filtrados
    paginatedData = remoteSearchResult || [];
    startIndex = (remoteCurrentPage - 1) * remotePerPage + 1;
    endIndex = startIndex + paginatedData.length - 1;
    totalRecords = remoteTotalRecords;
  } else if (useServerPagination) {
    // Paginación del servidor: mostramos todos los datos de la página actual
    paginatedData = data;
    startIndex = ((metadata.current_page || 1) - 1) * (metadata.per_page || 50) + 1;
    endIndex = startIndex + data.length - 1;
    totalRecords = metadata.total_registros || data.length;
  } else {
    // Paginación local: aplicamos paginación a los datos filtrados
    startIndex = (localCurrentPage - 1) * itemsPerPageLocal;
    endIndex = startIndex + itemsPerPageLocal;
    paginatedData = filteredData.slice(startIndex, endIndex);
    startIndex += 1; // Para mostrar desde 1 en vez de 0
    totalRecords = filteredData.length;
  }

  const goToPage = async (page: number) => {
    logGoToPageContext({
      page,
      useRemotePagination,
      useServerPagination: Boolean(useServerPagination),
    });
    
    if (useRemotePagination) {
      // Paginación remota: recargar con la página solicitada
      const tipo = filterType as 'A' | 'P';
  logRemoteNavigation(page, tipo);
      await fetchByTipoSaldo(tipo, page);
    } else if (useServerPagination && onPageChange) {
      await onPageChange(page);
    } else {
      setLocalCurrentPage(Math.max(1, Math.min(page, totalPages)));
    }
  };

  const resetFiltersAndPagination = async () => {
    // Limpiar todos los filtros y búsquedas
    setSearchTerm('');
    setFilterType('all');
    setLocalCurrentPage(1);
    
    // Limpiar filtro de saldos por códigos
    setAccountCodeInput('');
    setAccountCodesList([]);
    const today = new Date();
    setBalancesDate(today.toISOString().split('T')[0]);
    setBalancesResult(null);
    setBalancesError(null);
    
    // Limpiar resultados remotos (búsqueda por código y filtro por tipo)
    setRemoteSearchResult(null);
    setRemoteSearchError(null);
    setRemoteFilterType(null);
    setRemoteSearchLoading(false);
    
    // Resetear paginación remota
    setRemoteCurrentPage(1);
    setRemoteTotalPages(1);
    setRemoteTotalRecords(0);
    
    // Volver a la página 1 del servidor si existe la función
    if (onPageChange) {
      await onPageChange(1);
    }
    
  logFiltersReset();
  };

  // Función para buscar por tipo de saldo (Deudor/Acreedor)
  const fetchByTipoSaldo = async (tipo: 'A' | 'P', page: number = 1) => {
    const tipoSaldo = tipo === 'A' ? 'Deudor' : 'Acreedor';
  logTipoSaldoFilterStart(tipoSaldo, page);
    
    setRemoteSearchLoading(true);
    setRemoteSearchError(null);
    setRemoteFilterType('tipo_saldo');
    
    try {
      const url = `/api/catalogo-de-cuentas?tipo_saldo=${tipoSaldo}&page=${page}&per_page=${remotePerPage}`;
  logTipoSaldoUrl(url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });
      
      const apiResponse = await response.json() as TipoSaldoResponse;
  logTipoSaldoApiResponse(apiResponse);
      
      if (!response.ok) {
        throw new Error(apiResponse.error || 'Error en el filtrado');
      }
      
      if (!apiResponse.success || !apiResponse.data || apiResponse.data.length === 0) {
        setRemoteSearchError(`No se encontraron cuentas de tipo "${tipoSaldo}"`);
        setRemoteSearchResult([]);
        setRemoteCurrentPage(1);
        setRemoteTotalPages(1);
        setRemoteTotalRecords(0);
  logTipoSaldoNoResults(tipoSaldo);
      } else {
        const metadata = apiResponse.metadata || {};
        const totalPages = metadata.total_pages || 1;
        const totalRecords = metadata.total_records || apiResponse.data.length;
        const currentPage = metadata.page || page;
        
        logTipoSaldoPageSuccess(apiResponse.data.length);
        logTipoSaldoMetadata({
          currentPage,
          totalPages,
          totalRecords,
          hasMore: metadata.has_more,
          recordsInPage: metadata.records_in_page,
        });
        
        setRemoteSearchResult(apiResponse.data);
        setRemoteCurrentPage(currentPage);
        setRemoteTotalPages(totalPages);
        setRemoteTotalRecords(totalRecords);
        
        logRemotePaginationSummary({
          currentPage,
          totalPages,
          totalRecords,
        });
      }
  } catch (error: unknown) {
        logTipoSaldoError(error);
        const message = error instanceof Error ? error.message : 'Error en el filtrado';
        setRemoteSearchError(message);
        setRemoteSearchResult([]);
        setRemoteCurrentPage(1);
        setRemoteTotalPages(1);
        setRemoteTotalRecords(0);
    } finally {
      setRemoteSearchLoading(false);
    }
  };

  // ===== Filtro de Saldos por Códigos =====
  
  // Agregar código a la lista al presionar Enter
  const handleAddAccountCode = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const code = accountCodeInput.trim();
      
      // Validaciones
      if (!code) {
        logEmptyCodeInput();
        return;
      }
      
      if (code.length > 25) {
        setBalancesError('El código no puede tener más de 25 caracteres');
        return;
      }
      
      if (accountCodesList.length >= 5) {
        setBalancesError('Máximo 5 códigos permitidos');
        return;
      }
      
      if (accountCodesList.includes(code)) {
        setBalancesError('Este código ya está en la lista');
        return;
      }
      
      // Agregar a la lista
      setAccountCodesList([...accountCodesList, code]);
      setAccountCodeInput('');
      setBalancesError(null);
  logCodeAdded(code);
    }
  };
  
  // Eliminar un código de la lista
  const handleRemoveAccountCode = (codeToRemove: string) => {
    setAccountCodesList(accountCodesList.filter(code => code !== codeToRemove));
  logCodeRemoved(codeToRemove);
  };
  
  // Limpiar todos los códigos
  const handleClearBalancesFilter = () => {
    setAccountCodeInput('');
    setAccountCodesList([]);
    const today = new Date();
    setBalancesDate(today.toISOString().split('T')[0]);
    setBalancesResult(null);
    setBalancesError(null);
    setBalancesLoading(false);
    setRemoteFilterType(null); // Limpiar el tipo de filtro remoto
  logBalancesFilterCleared();
  };
  
  // Buscar saldos
  const handleSearchBalances = async () => {
    if (accountCodesList.length === 0) {
      setBalancesError('Debe agregar al menos un código de cuenta');
      return;
    }
    
  logBalancesSearchStart(accountCodesList.length, balancesDate);
    setBalancesLoading(true);
    setBalancesError(null);
    setRemoteFilterType('codigo'); // Marcar como búsqueda remota
    
    try {
      // Construir URL con códigos
      const codigosParams = accountCodesList.map(code => `codigos[]=${encodeURIComponent(code)}`).join('&');
      const timestamp = Date.now(); // Evitar cache
      const url = `/api/catalogo-de-cuentas/saldos?fecha=${balancesDate}&${codigosParams}&_t=${timestamp}`;
      
  logBalancesUrl(url);
      
      const response = await fetch(url, {
        method: 'GET',
        headers: { 
          'Content-Type': 'application/json',
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          'Pragma': 'no-cache',
          'Expires': '0'
        },
        cache: 'no-store',
      });
      
      const apiResponse = await response.json() as BalanceApiResponse;
  logBalancesApiResponse(apiResponse);
      
      if (!response.ok) {
        throw new Error(apiResponse.error || 'Error al buscar saldos');
      }
      
      if (!apiResponse.success || !apiResponse.data || apiResponse.data.length === 0) {
        setBalancesError('No se encontraron cuentas con los códigos especificados');
        setBalancesResult([]);
  logBalancesNoResults(accountCodesList);
      } else {
        // Mapear los datos al formato del frontend
        const mappedBalances = apiResponse.data.map((item) => {
          const rawCodigo = item.codigo;
          const codigo = rawCodigo !== undefined ? String(rawCodigo) : '';
          const cuentaNumerica = Number.parseFloat(codigo);
          const clase = determineAccountClass(codigo || '0');
          
          return {
            CUENTA: Number.isFinite(cuentaNumerica) ? cuentaNumerica : 0,
            NOMBRECTA: item.nombre ?? '',
            TIPOCTA: item.tipo_saldo === 'Deudor' ? 'A' : 'P',
            CLASECTA: clase,
            NIVELCTA: 0,
            SALDOINI: item.saldo ?? null,
          };
        });
        
        setBalancesResult(mappedBalances);
  logBalancesFoundSummary(apiResponse.data.length);
  logBalancesTotals(apiResponse.total_cuentas ?? mappedBalances.length, apiResponse.fecha ?? balancesDate);
        
        // Guardar los saldos originales para uso posterior
        logBalancesDetailData(
          apiResponse.data.map((item) => ({
            codigo: item.codigo ?? '',
            nombre: item.nombre ?? '',
            saldo: item.saldo,
            clase: determineAccountClass(item.codigo !== undefined ? String(item.codigo) : '0'),
          })),
        );
      }
    } catch (error: unknown) {
      logBalancesError(error);
      const message = error instanceof Error ? error.message : 'Error al buscar saldos';
      setBalancesError(message);
      setBalancesResult([]);
    } finally {
      setBalancesLoading(false);
    }
  };

  // ===== Exportar / Imprimir =====
  const pickRowsByScope = (scope: Scope): AccountData[] => {
    if (scope === 'page') return paginatedData;
    if (scope === 'filtered') return filteredData;
    return data;
  };

  const sanitizeForFilename = (s: string) =>
    s.replace(/[\\/:*?"<>|]+/g, ' ').replace(/\s+/g, ' ').trim();

  const handlePrint = (scope: 'page' | 'filtered' | 'all' = 'page') => {
    const cls = scope === 'filtered' ? 'print-filtered' : 'print-page';
    
    // Forzar modo claro para la impresión
    const html = document.documentElement;
    const wasDark = html.classList.contains('dark');
    
    // Remover clase dark temporalmente
    if (wasDark) {
      html.classList.remove('dark');
    }
    
    document.body.classList.add(cls);

    const cleanup = () => {
      document.body.classList.remove('print-page', 'print-filtered');
      // Restaurar modo oscuro si estaba activo
      if (wasDark) {
        html.classList.add('dark');
      }
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => cleanup(), 2000);
    window.print();
  };

  // Excel (import robusto)
  const exportExcel = async (scope: Scope) => {
    const rows = pickRowsByScope(scope);
    const mod = await import('xlsx');
    const XLSX = (mod as { default?: XLSXModule }).default ?? (mod as XLSXModule);

    if (!XLSX || !XLSX.utils) {
      logSheetJsMissing(mod);
      alert('No se pudo cargar la librería de Excel. Revisa la instalación de "xlsx".');
      return;
    }

    const sheetRows = rows.map(r => ({
      CUENTA: String(r.CUENTA),
      NOMBRE: r.NOMBRECTA ?? '',
      NIVEL: r.NIVELCTA,
      TIPO: r.TIPOCTA ?? '',
      CLASE: r.CLASECTA ?? ''
    }));

    const ws = XLSX.utils.json_to_sheet(sheetRows, {
      header: ['CUENTA', 'NOMBRE', 'NIVEL', 'TIPO', 'CLASE']
    }) as WorkSheet & { ['!cols']?: Array<{ wch: number }>; };

    ws['!cols'] = [
      { wch: 14 }, { wch: 48 }, { wch: 8 }, { wch: 10 }, { wch: 10 }
    ];

    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Cuentas');

    const scopeLabel = scope === 'page' ? 'pagina' : scope === 'filtered' ? 'filtrado' : 'completo';
    const dateStr = new Date().toISOString().slice(0, 10);
    const base = sanitizeForFilename(companyName);
    const filename = `Catalogo_Cuentas_${base}_${scopeLabel}_${dateStr}.xlsx`;

    const wbout = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([wbout], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  const getAccountLevel = (nivel: number) => Math.min(nivel, 4);
  const formatCuenta = (cuenta: number) => cuenta.toString();

  // Estilos
  const cardClass = cn(
    'rounded-2xl border shadow-sm transition-all',
    'border-[color:var(--border)] bg-[color:var(--surface)]'
  );

  const inputClass = cn(
    'rounded-xl border transition-all',
    'border-[color:var(--border)] bg-[color:var(--surface)]',
    'text-[color:var(--fg)] placeholder-gray-500',
    'px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-500)] focus:border-transparent'
  );

  const buttonClass = cn(
    'inline-flex items-center justify-center',
    'gap-[calc(0.5rem*var(--spacing-scale))]',
    'rounded-xl',
    'px-[calc(1.25rem*var(--spacing-scale))]',
    'py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'font-medium',
    'transition-all duration-200 ease-out will-change-transform',
    'hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.99]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'text-white shadow-sm',
    'bg-[color:var(--brand-500)]',
    'hover:bg-[color-mix(in oklch,var(--brand-500) 88%, black)]',
    'focus-visible:ring-[color:var(--brand-500)]',
    'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:translate-y-0'
  );

  const secondaryButtonClass = cn(
    'inline-flex items-center justify-center',
    'gap-[calc(0.5rem*var(--spacing-scale))]',
    'rounded-xl',
    'px-[calc(1.25rem*var(--spacing-scale))]',
    'py-[calc(0.75rem*var(--spacing-scale))]',
    'text-[calc(0.875rem*var(--font-scale))]',
    'font-medium',
    'transition-all duration-200 ease-out',
    'border border-[color:var(--border)]',
    'bg-[color:var(--surface)] text-[color:var(--fg)]',
    'hover:bg-[color:var(--muted)]',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'focus-visible:ring-[color:var(--brand-500)]'
  );

  const tableHeaderClass = cn(
    'px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]',
    'text-left text-[calc(0.75rem*var(--font-scale))] font-medium',
    'text-gray-500 dark:text-gray-400 uppercase tracking-wider',
    'border-b border-[color:var(--border)]'
  );

  const tableCellClass = cn(
    'px-[calc(1rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]',
    'whitespace-nowrap text-[calc(0.875rem*var(--font-scale))]',
    'text-[color:var(--fg)] border-b border-[color:var(--border)]'
  );

  const badgeClass = (color: string) => cn(
    'inline-flex items-center px-[calc(0.625rem*var(--spacing-scale))] py-[calc(0.25rem*var(--spacing-scale))]',
    'rounded-full text-[calc(0.75rem*var(--font-scale))] font-medium',
    color === 'blue' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' :
      color === 'green' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
        color === 'purple' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200' :
          'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200'
  );

  const paginationButtonClass = (isActive: boolean, isDisabled: boolean = false) => cn(
    'inline-flex items-center justify-center',
    'min-w-[calc(2.5rem*var(--spacing-scale))] h-[calc(2.5rem*var(--spacing-scale))]',
    'rounded-lg text-[calc(0.875rem*var(--font-scale))] font-medium',
    'transition-all duration-200',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
    'focus-visible:ring-[color:var(--brand-500)]',
    isDisabled ? 'opacity-50 cursor-not-allowed' :
      isActive ? 'bg-[color:var(--brand-500)] text-white' :
        'bg-[color:var(--surface)] text-[color:var(--fg)] border border-[color:var(--border)] hover:bg-[color:var(--muted)]'
  );

  const renderRow = (account: AccountData, key: string | number) => {
    const level = getAccountLevel(account.NIVELCTA);
    return (
      <tr
        key={key}
        className={cn('hover:bg-gray-50 dark:hover:bg-gray-800/30', 'transition-colors duration-150')}
      >
        <td className={cn(tableCellClass, 'font-mono')}>
          {formatCuenta(account.CUENTA)}
        </td>
        <td className={tableCellClass}>
          <div style={{ paddingLeft: `${level * 1.25}rem` }}>
            <div className="flex items-center">
              {level > 0 && (
                <span className="mr-[calc(0.5rem*var(--spacing-scale))] text-gray-400 text-[calc(0.75rem*var(--font-scale))]">
                  {'└'.repeat(Math.min(level, 3))}
                </span>
              )}
              <span className={cn(
                level === 0 ? 'font-semibold text-[color:var(--fg)]' :
                  level === 1 ? 'font-medium text-[color:var(--fg)]' :
                    'text-gray-700 dark:text-gray-300'
              )}>
                {account.NOMBRECTA}
              </span>
            </div>
          </div>
        </td>
        <td className={cn(tableCellClass, 'text-center')}>
          <span className={badgeClass('blue')}>
            {account.NIVELCTA.toString().padStart(2, '0')}
          </span>
        </td>
        <td className={cn(tableCellClass, 'text-center')}>
          <span className={badgeClass('green')}>
            {account.TIPOCTA}
          </span>
        </td>
        <td className={cn(tableCellClass, 'text-center')}>
          <span className={badgeClass('purple')}>
            {account.CLASECTA}
          </span>
        </td>
        {useBalancesResult && (
          <td className={cn(tableCellClass, 'text-right font-mono')}>
            <span className={cn(
              'font-semibold',
              account.SALDOINI && account.SALDOINI > 0 ? 'text-green-600 dark:text-green-400' :
              account.SALDOINI && account.SALDOINI < 0 ? 'text-red-600 dark:text-red-400' :
              'text-gray-600 dark:text-gray-400'
            )}>
              {account.SALDOINI !== null && account.SALDOINI !== undefined
                ? `$ ${new Intl.NumberFormat('es-NI', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2
                  }).format(account.SALDOINI)}`
                : '$ 0.00'}
            </span>
          </td>
        )}
      </tr>
    );
  };

  return (
    <>
      <div className="min-h-screen">
        <div className="mx-auto max-w-7xl px-[calc(1rem*var(--spacing-scale))] py-[calc(1.5rem*var(--spacing-scale))]">
          {/* Botón Atrás */}
          <div className="mb-4 flex justify-start no-print">
            <BackButton variant="secondary" fallbackHref="/" />
          </div>

          {/* Header */}
          <div
            id="print-header"
            className={cn(cardClass, 'p-[calc(1.5rem*var(--spacing-scale))] mb-[calc(1.5rem*var(--spacing-scale))]')}
          >
            <div className="flex items-center justify-between mb-[calc(1rem*var(--spacing-scale))]">
              <div className="flex items-center space-x-[calc(0.75rem*var(--spacing-scale))]">
                <div className={cn(
                  'inline-flex items-center justify-center rounded-xl',
                  'min-h-[calc(3rem*var(--spacing-scale))] min-w-[calc(3rem*var(--spacing-scale))]',
                  'text-[color:var(--brand-700)]',
                  'bg-[color-mix(in oklch,var(--brand-500) 15%, white)]'
                )}>
                  <span className="emoji-icon text-[calc(2rem*var(--font-scale))]">🏢</span>
                </div>
                <div>
                  <h1 className={cn('text-[calc(1.5rem*var(--font-scale))] font-bold', 'text-[color:var(--fg)]')}>
                    {companyName}
                  </h1>
                  <p className={cn('text-[calc(0.875rem*var(--font-scale))]', 'text-gray-600 dark:text-gray-300')}>
                    Catálogo de Cuentas - {metadata.version}
                    {useServerPagination && <span className="ml-2 text-xs">(Paginación del servidor)</span>}
                    {hasActiveFilters && <span className="ml-2 text-xs">(Con filtros - paginación local)</span>}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={cn('text-[calc(0.75rem*var(--font-scale))]', 'text-gray-500 dark:text-gray-400')}>
                  Fecha: {new Date().toLocaleDateString('es-ES')}
                </p>
                <p className={cn('text-[calc(0.75rem*var(--font-scale))]', 'text-gray-500 dark:text-gray-400')}>
                  Total: {totalRecords} registros
                </p>
              </div>
            </div>
          </div>

          {/* Controls */}
          <div
            className={cn(cardClass, 'p-[calc(1rem*var(--spacing-scale))] mb-[calc(1.5rem*var(--spacing-scale))]', 'no-print')}
          >
            <div className="flex flex-col gap-[calc(1rem*var(--spacing-scale))]">
              {/* Búsqueda */}
              <div className="relative">
                <div className="absolute left-[calc(0.75rem*var(--spacing-scale))] top-1/2 transform -translate-y-1/2">
                  <span className="emoji-icon text-[calc(1rem*var(--font-scale))] text-gray-400">🔍</span>
                </div>
                <input
                  type="text"
                  placeholder="Buscar por código de cuenta (presiona Enter) o nombre..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setRemoteSearchResult(null);
                    setRemoteSearchError(null);
                    setRemoteFilterType(null);
                  }}
                  onKeyDown={async (e) => {
                    if (e.key === 'Enter') {
                      const codigo = searchTerm.trim();
                      // Verificar que sea un número (sin límite de dígitos)
                      if (/^\d+$/.test(codigo)) {
                        logCodeSearchStart(codigo);
                        setRemoteSearchLoading(true);
                        setRemoteSearchError(null);
                        setRemoteSearchResult(null);
                        setRemoteFilterType('codigo');
                        try {
                          const url = `/api/catalogo-de-cuentas?codigo=${codigo}`;
                          const response = await fetch(url, {
                            method: 'GET',
                            headers: { 'Content-Type': 'application/json' },
                            cache: 'no-store',
                          });
                          
                          const apiResponse = await response.json() as TipoSaldoResponse;
                          
                          if (!response.ok) {
                            throw new Error(apiResponse.error || 'Error en la búsqueda');
                          }

                          if (!apiResponse.success || !apiResponse.data || apiResponse.data.length === 0) {
                            setRemoteSearchError(`No se encontró la cuenta "${codigo}"`);
                            setRemoteSearchResult([]);
                            logCodeSearchNoResult(codigo);
                          } else {
                            setRemoteSearchResult(apiResponse.data);
                            logCodeSearchFound(apiResponse.data.length);
                          }
                        } catch (error: unknown) {
                          logCodeSearchError(error);
                          const message = error instanceof Error ? error.message : 'Error en la búsqueda';
                          setRemoteSearchError(message);
                          setRemoteSearchResult([]);
                        } finally {
                          setRemoteSearchLoading(false);
                        }
                      } else {
                        // Si no es un número, aplicar filtro local
                        logLocalTextFilter();
                      }
                    }
                  }}
                  className={cn(inputClass, 'w-full pl-[calc(2.5rem*var(--spacing-scale))]')}
                />
                {remoteSearchLoading && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <svg className="animate-spin h-5 w-5 text-blue-500" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                    </svg>
                  </div>
                )}
                {remoteSearchResult && remoteSearchResult.length > 0 && (
                  <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                    <span className="text-green-600 text-xs font-medium">✓ {remoteSearchResult.length} encontrada(s)</span>
                  </div>
                )}
              </div>
              
              {/* Mensaje de error de búsqueda */}
              {remoteSearchError && (
                <div className="px-4 py-2 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800">
                  <div className="flex items-center gap-2">
                    <span className="text-red-500">⚠️</span>
                    <span className="text-red-700 dark:text-red-300 text-sm">{remoteSearchError}</span>
                  </div>
                </div>
              )}

              {/* Filtros + Acciones */}
              <div className="flex flex-wrap gap-[calc(0.5rem*var(--spacing-scale))] items-center justify-between">
                <div className="flex flex-wrap gap-[calc(0.5rem*var(--spacing-scale))]">
                  {/* Filtro de Tipo (solo A y P con búsqueda remota) */}
                  <div className="relative">
                    <select
                      value={filterType}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFilterType(value);
                        
                        // Si selecciona 'A' o 'P', hacer consulta remota
                        if (value === 'A' || value === 'P') {
                          fetchByTipoSaldo(value);
                        } else {
                          // Para "Todos", limpiar resultados remotos y resetear paginación
                          setRemoteSearchResult(null);
                          setRemoteSearchError(null);
                          setRemoteFilterType(null);
                          setRemoteSearchLoading(false);
                          setRemoteCurrentPage(1);
                          setRemoteTotalPages(1);
                          setRemoteTotalRecords(0);
                          logFilterTypeCleared();
                        }
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          const value = filterType;
                          if (value === 'A' || value === 'P') {
                            fetchByTipoSaldo(value);
                          }
                        }
                      }}
                      className={inputClass}
                    >
                      <option value="all">Todos los tipos</option>
                      <option value="A">Tipo A (Deudor)</option>
                      <option value="P">Tipo P (Acreedor)</option>
                    </select>
                  </div>

                  {/* Filtro de Saldos por Códigos */}
                  <div className="flex flex-col gap-[calc(0.5rem*var(--spacing-scale))] bg-[color:var(--surface)] border border-[color:var(--border)] rounded-xl px-[calc(0.75rem*var(--spacing-scale))] py-[calc(0.75rem*var(--spacing-scale))]">
                    {/* Fecha */}
                    <div className="flex items-center gap-[calc(0.5rem*var(--spacing-scale))]">
                      <label className="text-[calc(0.75rem*var(--font-scale))] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        📅 Fecha:
                      </label>
                      <input
                        type="date"
                        value={balancesDate}
                        onChange={(e) => setBalancesDate(e.target.value)}
                        className={cn(
                          'flex-1 border border-[color:var(--border)] bg-[color:var(--surface)] text-[calc(0.875rem*var(--font-scale))]',
                          'text-[color:var(--fg)] placeholder-gray-400',
                          'focus:outline-none focus:ring-2 focus:ring-[color:var(--brand-500)] rounded-md px-2 py-1',
                          'cursor-pointer'
                        )}
                      />
                    </div>

                    {/* Input para agregar códigos */}
                    <div className="flex items-center gap-[calc(0.5rem*var(--spacing-scale))]">
                      <label className="text-[calc(0.75rem*var(--font-scale))] text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        💰 Código:
                      </label>
                      <input
                        type="text"
                        placeholder="Ingresa código y presiona Enter (máx. 5)"
                        value={accountCodeInput}
                        onChange={(e) => setAccountCodeInput(e.target.value)}
                        onKeyDown={handleAddAccountCode}
                        maxLength={25}
                        disabled={accountCodesList.length >= 5}
                        className={cn(
                          'flex-1 border-0 bg-transparent text-[calc(0.875rem*var(--font-scale))]',
                          'text-[color:var(--fg)] placeholder-gray-400',
                          'focus:outline-none focus:ring-1 focus:ring-[color:var(--brand-500)] rounded-md px-2 py-1',
                          accountCodesList.length >= 5 && 'opacity-50 cursor-not-allowed'
                        )}
                      />
                    </div>

                    {/* Lista de códigos agregados */}
                    {accountCodesList.length > 0 && (
                      <div className="flex flex-wrap gap-[calc(0.5rem*var(--spacing-scale))] mt-1">
                        {accountCodesList.map((code, index) => (
                          <div
                            key={index}
                            className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg px-3 py-1 text-[calc(0.75rem*var(--font-scale))]"
                          >
                            <span className="font-mono">{code}</span>
                            <button
                              onClick={() => handleRemoveAccountCode(code)}
                              className="hover:text-red-600 dark:hover:text-red-400 transition-colors"
                              title="Eliminar"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Botones de acción */}
                    <div className="flex items-center gap-[calc(0.5rem*var(--spacing-scale))] mt-2">
                      <button
                        onClick={handleSearchBalances}
                        disabled={accountCodesList.length === 0 || balancesLoading}
                        className={cn(
                          'flex-1 px-4 py-2 rounded-lg font-medium transition-all duration-200',
                          'bg-green-600 hover:bg-green-700 text-white',
                          'disabled:opacity-50 disabled:cursor-not-allowed',
                          'text-[calc(0.875rem*var(--font-scale))]'
                        )}
                      >
                        {balancesLoading ? (
                          <span className="flex items-center justify-center gap-2">
                            <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                            </svg>
                            Buscando...
                          </span>
                        ) : (
                          <>🔍 Buscar Saldos</>
                        )}
                      </button>
                      <button
                        onClick={handleClearBalancesFilter}
                        className={cn(
                          'px-4 py-2 rounded-lg font-medium transition-all duration-200',
                          'bg-red-600 hover:bg-red-700 text-white',
                          'text-[calc(0.875rem*var(--font-scale))]'
                        )}
                      >
                        🗑️ Borrar
                      </button>
                    </div>

                    {/* Error message */}
                    {balancesError && (
                      <div className="text-red-600 dark:text-red-400 text-[calc(0.75rem*var(--font-scale))] mt-1">
                        ⚠️ {balancesError}
                      </div>
                    )}
                  </div>

                  <button onClick={resetFiltersAndPagination} className={secondaryButtonClass}>
                    <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">🔄</span>
                    Limpiar filtros
                  </button>
                </div>

                {/* Acciones: Imprimir + Excel */}
                <div className="flex items-center gap-2">
                  {/* Botón Print - Solo página actual */}
                  <button
                    onClick={() => handlePrint('page')}
                    className={buttonClass}
                    title="Imprimir página actual"
                  >
                    <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">🖨️</span>
                    Imprimir
                  </button>

                  {/* Botón Excel - Solo página actual */}
                  <button
                    onClick={() => exportExcel('page')}
                    className={secondaryButtonClass}
                    title="Exportar página actual a Excel"
                  >
                    <span className="emoji-icon text-[calc(1rem*var(--font-scale))]">🧾</span>
                    Excel
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Información de resultados */}
          <div className={cn('mb-[calc(1rem*var(--spacing-scale))]', 'no-print')}>
            <p className={cn('text-[calc(0.875rem*var(--font-scale))]', 'text-gray-600 dark:text-gray-300')}>
              {isLoadingPage ? (
                <span className="flex items-center gap-2">
                  <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                  </svg>
                  Cargando...
                </span>
              ) : (
                <>
                  Mostrando {startIndex} a {Math.min(endIndex, totalRecords)} de {totalRecords} cuentas
                  {useBalancesResult && (
                    <span className="ml-2 text-green-600 dark:text-green-400">
                      (búsqueda de saldos en fecha {balancesDate})
                    </span>
                  )}
                  {!useBalancesResult && useRemotePagination && (
                    <span className="ml-2 text-blue-600 dark:text-blue-400">
                      (filtrado por tipo {filterType === 'A' ? 'Deudor' : 'Acreedor'})
                    </span>
                  )}
                  {!useBalancesResult && !useRemotePagination && hasActiveFilters && ` (filtrado de ${metadata.total_registros} total)`}
                </>
              )}
            </p>
          </div>

          {/* Tabla */}
          <div id="print-table-page" className={cn(cardClass, 'overflow-hidden')}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className={tableHeaderClass}>Cuenta</th>
                    <th className={tableHeaderClass}>Nombre</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Nivel</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Tipo</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Clase</th>
                    {useBalancesResult && (
                      <th className={cn(tableHeaderClass, 'text-right')}>Saldo</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[color:var(--border)]">
                  {paginatedData.map((account, index) => renderRow(account, `${account.CUENTA}-${index}`))}
                </tbody>
              </table>
            </div>

            {paginatedData.length === 0 && !isLoadingPage && (
              <div className="text-center py-[calc(3rem*var(--spacing-scale))]">
                <div className="text-gray-500 text-[calc(0.875rem*var(--font-scale))]">
                  No se encontraron cuentas que coincidan con los filtros aplicados.
                </div>
              </div>
            )}
          </div>

          {/* Tabla para imprimir (filtrado completo) */}
          <div id="print-table-filtered" style={{ display: 'none' }}>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800/50">
                  <tr>
                    <th className={tableHeaderClass}>Cuenta</th>
                    <th className={tableHeaderClass}>Nombre</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Nivel</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Tipo</th>
                    <th className={cn(tableHeaderClass, 'text-center')}>Clase</th>
                    {useBalancesResult && (
                      <th className={cn(tableHeaderClass, 'text-right')}>Saldo</th>
                    )}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[color:var(--border)]">
                  {filteredData.map((account, index) => renderRow(account, `filtered-${account.CUENTA}-${index}`))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Paginación */}
          {totalPages > 1 && (
            <div className={cn(cardClass, 'mt-[calc(1rem*var(--spacing-scale))] p-[calc(1rem*var(--spacing-scale))]', 'no-print')}>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-[calc(0.5rem*var(--spacing-scale))]">
                  <button
                    onClick={() => goToPage(1)}
                    disabled={currentPage === 1 || isLoadingPage}
                    className={paginationButtonClass(false, currentPage === 1 || isLoadingPage)}
                    aria-label="Ir a la primera página"
                    title="Primera página"
                  >
                    ⏮
                  </button>
                  <button
                    onClick={() => goToPage(currentPage - 1)}
                    disabled={currentPage === 1 || isLoadingPage}
                    className={paginationButtonClass(false, currentPage === 1 || isLoadingPage)}
                    aria-label="Página anterior"
                    title="Anterior"
                  >
                    ←
                  </button>
                  <div className="flex items-center gap-[calc(0.25rem*var(--spacing-scale))]">
                    {Array.from({ length: Math.min(7, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 7) pageNum = i + 1;
                      else if (currentPage <= 4) pageNum = i + 1;
                      else if (currentPage >= totalPages - 3) pageNum = totalPages - 6 + i;
                      else pageNum = currentPage - 3 + i;

                      return (
                        <button
                          key={pageNum}
                          onClick={() => goToPage(pageNum)}
                          disabled={isLoadingPage}
                          className={paginationButtonClass(currentPage === pageNum, isLoadingPage && currentPage !== pageNum)}
                          aria-label={`Ir a la página ${pageNum}`}
                          title={`Página ${pageNum}`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>
                  <button
                    onClick={() => goToPage(currentPage + 1)}
                    disabled={currentPage === totalPages || isLoadingPage}
                    className={paginationButtonClass(false, currentPage === totalPages || isLoadingPage)}
                    aria-label="Página siguiente"
                    title="Siguiente"
                  >
                    →
                  </button>
                  <button
                    onClick={() => goToPage(totalPages)}
                    disabled={currentPage === totalPages || isLoadingPage}
                    className={paginationButtonClass(false, currentPage === totalPages || isLoadingPage)}
                    aria-label="Ir a la última página"
                    title="Última página"
                  >
                    ⏭
                  </button>
                </div>

                <div className={cn('text-[calc(0.875rem*var(--font-scale))]', 'text-gray-600 dark:text-gray-300')}>
                  Página {currentPage} de {totalPages}
                  {isLoadingPage && <span className="ml-2 text-xs">(cargando...)</span>}
                </div>
              </div>
            </div>
          )}

          {/* Footer */}
          <div className={cn(cardClass, 'mt-[calc(1.5rem*var(--spacing-scale))] p-[calc(1rem*var(--spacing-scale))]', 'no-print')}>
            <div className="flex items-center justify-between text-[calc(0.875rem*var(--font-scale))] text-gray-600 dark:text-gray-300">
              <div className="flex items-center gap-[calc(1rem*var(--spacing-scale))]">
                <span>
                  {useServerPagination 
                    ? `Página ${currentPage}/${totalPages} (${metadata.per_page} por página)` 
                    : `Registros filtrados: ${filteredData.length}`
                  }
                </span>
                <span>•</span>
                <span>Total global: <strong>{metadata.total_registros}</strong></span>
              </div>
              <div>
                Generado el {new Date().toLocaleDateString('es-ES')} a las {new Date().toLocaleTimeString('es-ES')}
              </div>
            </div>
            <div className="mt-[calc(0.5rem*var(--spacing-scale))] pt-[calc(0.5rem*var(--spacing-scale))] border-t border-[color:var(--border)]">
              <p className="text-[calc(0.75rem*var(--font-scale))] text-gray-500 dark:text-gray-400">
                Datos convertidos: {metadata.fecha_conversion}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Estilos para impresión */}
      <style jsx global>{`
        @media print {
          @page { 
            margin: 12mm;
            background: white !important;
          }
          
          /* ✅ Forzar modo claro en TODO el documento */
          * {
            background: white !important;
            color: black !important;
            color-scheme: light !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          
          html, body {
            background: white !important;
            color: black !important;
            background-color: white !important;
          }
          
          body * { 
            visibility: hidden !important;
          }
          
          #print-header, #print-header * { 
            visibility: visible !important;
            background: white !important;
            color: black !important;
          }
          #print-header {
            padding: 8px 10px !important;
            margin-bottom: 8px !important;
            box-shadow: none !important;
            background: white !important;
            background-color: white !important;
          }
          #print-header h1 { 
            font-size: 14px !important;
            color: black !important;
            background: white !important;
          }
          #print-header p  { 
            font-size: 11px !important;
            color: #333 !important;
            background: white !important;
          }

          body.print-page #print-table-page,
          body.print-page #print-table-page * {
            visibility: visible !important;
            background: white !important;
            color: black !important;
          }

          body.print-filtered #print-table-filtered {
            display: block !important;
            background: white !important;
          }
          body.print-filtered #print-table-filtered,
          body.print-filtered #print-table-filtered * {
            visibility: visible !important;
            background: white !important;
            color: black !important;
          }

          #print-table-page,
          #print-table-filtered {
            position: static !important;
            margin: 0 0 12px 0 !important;
            box-shadow: none !important;
            border-radius: 0 !important;
            background: white !important;
            background-color: white !important;
          }

          #print-table-page table,
          #print-table-filtered table {
            width: 100% !important;
            border-collapse: collapse !important;
            font-size: 12px !important;
            background: white !important;
            background-color: white !important;
            color: black !important;
          }
          #print-table-page th, #print-table-page td,
          #print-table-filtered th, #print-table-filtered td {
            border: 1px solid #ccc !important;
            padding: 6px 8px !important;
            background: white !important;
            background-color: white !important;
            color: black !important;
          }
          
          #print-table-page tbody tr, 
          #print-table-filtered tbody tr {
            background: white !important;
            background-color: white !important;
          }
          
          #print-table-page tbody tr:nth-child(even),
          #print-table-filtered tbody tr:nth-child(even) {
            background: white !important;
            background-color: white !important;
          }
          
          #print-table-page thead,
          #print-table-filtered thead {
            display: table-header-group !important;
            background: #f5f5f5 !important;
            background-color: #f5f5f5 !important;
          }
          
          #print-table-page thead th,
          #print-table-filtered thead th {
            background: #f5f5f5 !important;
            background-color: #f5f5f5 !important;
            color: black !important;
            font-weight: bold !important;
          }
          #print-table-page tfoot,
          #print-table-filtered tfoot {
            display: table-footer-group !important;
          }

          #print-table-page tr, #print-table-filtered tr { 
            page-break-inside: avoid !important;
            background: white !important;
            background-color: white !important;
          }
          
          /* Forzar badges y spans a fondo blanco */
          span, div, td, th, tr {
            background: white !important;
            background-color: white !important;
          }

          button, input, select { display: none !important; }
          .no-print { display: none !important; }
        }
      `}</style>
    </>
  );
};

export default AccountsCatalog;

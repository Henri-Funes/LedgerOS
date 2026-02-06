import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/reports/accountsCatalog');

export const logPaginationState = (state: {
  useBalancesResult: boolean;
  useRemotePagination: boolean;
  useServerPagination: boolean;
  currentPage: number;
  totalPages: number;
}) => {
  logger.log(
    `📊 Paginación - useBalances: ${state.useBalancesResult}, useRemote: ${state.useRemotePagination}, useServer: ${state.useServerPagination}, currentPage: ${state.currentPage}, totalPages: ${state.totalPages}`,
  );
};

export const logBalancesResultCount = (count: number) => {
  logger.log(`💰 Balances Result - cuentas: ${count}`);
};

export const logRemotePaginationState = (state: {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
}) => {
  logger.log(
    `📊 Remote Pagination - current: ${state.currentPage}, total: ${state.totalPages}, totalRecords: ${state.totalRecords}`,
  );
};

export const logBalancesDisplayCount = (count: number) => {
  logger.log(`💰 Mostrando ${count} cuenta(s) con saldos`);
};

export const logGoToPageContext = (state: {
  page: number;
  useRemotePagination: boolean;
  useServerPagination: boolean;
}) => {
  logger.log(
    `📄 goToPage(${state.page}) - useRemotePagination: ${state.useRemotePagination}, useServerPagination: ${state.useServerPagination}`,
  );
};

export const logRemoteNavigation = (page: number, tipo: string) => {
  logger.log(`🔄 Navegando a página ${page} con filtro tipo ${tipo}`);
};

export const logFiltersReset = () => {
  logger.log('🧹 Filtros limpiados, restaurando listado por defecto');
};

export const logTipoSaldoFilterStart = (tipoSaldo: string, page: number) => {
  logger.log(`🔍 Filtrando cuentas por tipo de saldo: ${tipoSaldo}, página ${page}`);
};

export const logTipoSaldoUrl = (url: string) => {
  logger.log('🌐 URL de petición:', url);
};

export const logTipoSaldoApiResponse = (response: unknown) => {
  logger.log('📦 Respuesta completa de API:', response);
};

export const logTipoSaldoNoResults = (tipoSaldo: string) => {
  logger.log(`❌ Sin resultados para tipo ${tipoSaldo}`);
};

export const logTipoSaldoPageSuccess = (count: number) => {
  logger.log(`✅ Encontradas ${count} cuenta(s) en esta página`);
};

export const logTipoSaldoMetadata = (metadata: {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  hasMore?: boolean;
  recordsInPage?: number;
}) => {
  logger.log('📊 Metadatos de Findex:', metadata);
};

export const logTipoSaldoError = (error: unknown) => {
  logger.error('💥 Error en filtrado por tipo:', error);
};

export const logEmptyCodeInput = () => {
  logger.log('⚠️ Código vacío');
};

export const logCodeAdded = (code: string) => {
  logger.log(`✅ Código agregado: ${code}`);
};

export const logCodeRemoved = (code: string) => {
  logger.log(`🗑️ Código eliminado: ${code}`);
};

export const logBalancesFilterCleared = () => {
  logger.log('🧹 Filtro de saldos limpiado');
};

export const logBalancesSearchStart = (count: number, date: string) => {
  logger.log(`🔍 Buscando saldos para ${count} código(s) en fecha ${date}`);
};

export const logBalancesUrl = (url: string) => {
  logger.log('🌐 URL de petición:', url);
};

export const logBalancesApiResponse = (response: unknown) => {
  logger.log('📦 Respuesta de API de saldos:', response);
};

export const logBalancesNoResults = (codes: string[]) => {
  logger.log(`❌ Sin resultados para los códigos: ${codes.join(', ')}`);
};

export const logBalancesFoundSummary = (count: number) => {
  logger.log(`✅ Encontradas ${count} cuenta(s) con saldos`);
};

export const logBalancesTotals = (totalAccounts: number, date: string) => {
  logger.log(`📊 Total de cuentas: ${totalAccounts}`);
  logger.log(`📅 Fecha consultada: ${date}`);
};

export const logBalancesDetailData = (data: unknown) => {
  logger.log('💰 Saldos:', data);
};

export const logBalancesError = (error: unknown) => {
  logger.error('💥 Error al buscar saldos:', error);
};

export const logSheetJsMissing = (moduleRef: unknown) => {
  logger.error('SheetJS (xlsx) no cargó correctamente:', moduleRef);
};

export const logCodeSearchStart = (code: string) => {
  logger.log(`🔍 Buscando cuenta con código: ${code}`);
};

export const logCodeSearchNoResult = (code: string) => {
  logger.log(`❌ Cuenta ${code} no encontrada`);
};

export const logCodeSearchFound = (count: number) => {
  logger.log(`✅ Encontrada(s) ${count} cuenta(s)`);
};

export const logCodeSearchError = (error: unknown) => {
  logger.error('💥 Error en búsqueda:', error);
};

export const logLocalTextFilter = () => {
  logger.log('🔍 Aplicando filtro local (texto)');
};

export const logFilterTypeCleared = () => {
  logger.log('🔄 Filtro de tipo limpiado, volviendo al listado completo');
};

export const logRemotePaginationSummary = (state: {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
}) => {
  logger.log(
    `📊 Remote Pagination - current: ${state.currentPage}, total: ${state.totalPages}, totalRecords: ${state.totalRecords}`,
  );
};

import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('components/reports/subreportsTranssaction/accountingvoucher');

export const logMaxModalsReached = () => {
  logger.log('Máximo de 5 modales alcanzado. Cerrando el más antiguo...');
};

export const logServerDataLoaded = (count: number) => {
  logger.log(`✅ Datos cargados desde servidor: ${count} registros`);
};

export const logServerRangeError = (error: unknown) => {
  logger.error('Error al cargar datos por rango de fechas:', error);
};

export const logRangeFetchError = (error: unknown) => {
  logger.error('Error en fetch por fecha:', error);
};

export const logOutOfRangeDates = () => {
  logger.log('📡 Fechas fuera de rango, consultando servidor...');
};

export const logSheetJsMissing = (moduleRef: unknown) => {
  logger.error('SheetJS (xlsx) no cargó correctamente:', moduleRef);
};

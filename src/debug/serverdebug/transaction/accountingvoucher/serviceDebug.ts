import { createDebugLogger } from '@/debug/debugLogger';

const movementsLogger = createDebugLogger('server/transaction/accountingvoucher/service');
const detailsLogger = createDebugLogger('server/transaction/accountingvoucher/service:details');

export const logMovementsRequestMessage = (message: string) => {
  movementsLogger.log(message);
};

export const logMovementsTokenMissing = () => {
  movementsLogger.error('❌ [Bank Movements] No hay token de autenticación');
};

export const logMovementsTokenObtained = () => {
  movementsLogger.log('✅ [Bank Movements] Token obtenido');
};

export const logMovementsFetchUrl = (url: string) => {
  movementsLogger.log('📡 [Bank Movements] Petición a:', url);
};

export const logMovementsHttpError = (payload: {
  status: number;
  statusText: string;
  body: string;
}) => {
  movementsLogger.error('❌ [Bank Movements] Error HTTP:', payload);
};

export const logMovementsResponse = (payload: {
  success: boolean | undefined;
  dataLength: number;
  pagination: unknown;
}) => {
  movementsLogger.log('📦 [Bank Movements] Respuesta de Findex:', payload);
};

export const logMovementsPageSummary = (payload: {
  page: number;
  totalPages: number;
  records: number;
  total: number;
}) => {
  movementsLogger.log(
    `✅ [Bank Movements] Página ${payload.page}/${payload.totalPages} - ${payload.records} registros (Total: ${payload.total})`,
  );
};

export const logMovementsError = (error: unknown) => {
  movementsLogger.error('❌ [Bank Movements] Error:', error);
};

export const logDetailsRequest = (id: number) => {
  detailsLogger.log(`🔍 [Bank Movement Details] Obteniendo detalles del movimiento ${id}...`);
};

export const logDetailsTokenMissing = () => {
  detailsLogger.error('❌ [Bank Movement Details] No hay token de autenticación');
};

export const logDetailsTokenObtained = () => {
  detailsLogger.log('✅ [Bank Movement Details] Token obtenido');
};

export const logDetailsFetchUrl = (url: string) => {
  detailsLogger.log('📡 [Bank Movement Details] Petición a:', url);
};

export const logDetailsHttpError = (payload: {
  status: number;
  statusText: string;
  body: string;
}) => {
  detailsLogger.error('❌ [Bank Movement Details] Error HTTP:', payload);
};

export const logDetailsResponse = (payload: {
  success: boolean | undefined;
  movimiento: unknown;
  lineas: number;
}) => {
  detailsLogger.log('📦 [Bank Movement Details] Respuesta de Findex:', payload);
};

export const logDetailsError = (error: unknown) => {
  detailsLogger.error('❌ [Bank Movement Details] Error:', error);
};

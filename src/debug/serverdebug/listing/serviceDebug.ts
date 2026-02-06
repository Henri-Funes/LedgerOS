import { createDebugLogger } from '@/debug/debugLogger';

const listingLogger = createDebugLogger('server/listing/service');
const fallbackLogger = createDebugLogger('server/listing/service:fallback');

export const logCatalogRequest = (page: number) => {
  listingLogger.log(`🔍 [Listing Service] Obteniendo catálogo página ${page} desde Findex...`);
};

export const logCatalogTokenMissing = () => {
  listingLogger.error('❌ [Listing Service] No hay token de autenticación');
};

export const logCatalogTokenObtained = () => {
  listingLogger.log('✅ [Listing Service] Token obtenido');
};

export const logCatalogFetchUrl = (url: string) => {
  listingLogger.log('🌐 [Listing Service] URL:', url);
};

export const logCatalogFetchStatus = (status: number) => {
  listingLogger.log('📡 [Listing Service] Status:', status);
};

export const logCatalogHttpError = (payload: {
  status: number;
  statusText: string;
  body: string;
}) => {
  listingLogger.error('❌ [Listing Service] Error HTTP:', payload);
};

export const logCatalogInvalidResponse = () => {
  listingLogger.error('❌ [Listing Service] Respuesta inválida');
};

export const logCatalogAccountsReceived = (count: number) => {
  listingLogger.log('✅ [Listing Service] Cuentas recibidas:', count);
};

export const logCatalogProcessed = () => {
  listingLogger.log('✅ [Listing Service] Catálogo procesado exitosamente');
};

export const logGeneralListingAttempt = (page: number) => {
  fallbackLogger.log(`🌐 [getGeneralListing] Intentando obtener página ${page} desde Findex...`);
};

export const logGeneralListingFindexError = (error: unknown) => {
  fallbackLogger.warn('⚠️ [getGeneralListing] Error con Findex, usando fallback JSON:', error);
};

export const logFallbackSuccess = (payload: {
  page: number;
  totalPages: number;
}) => {
  fallbackLogger.log(
    `✅ [getGeneralListing] Usando JSON fallback - Página ${payload.page}/${payload.totalPages}`,
  );
};

export const logFallbackError = (error: unknown) => {
  fallbackLogger.error('💥 [getGeneralListing] Error con JSON fallback:', error);
};
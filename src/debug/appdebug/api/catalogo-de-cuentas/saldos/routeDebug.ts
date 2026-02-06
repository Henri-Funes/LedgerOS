import { createDebugLogger } from '@/debug/debugLogger';

const logger = createDebugLogger('api/catalogo-de-cuentas/saldos/route');

const separator = () => '='.repeat(60);

export const logRequestBanner = () => {
  const line = separator();
  logger.log(line);
  logger.log('💰 [API Saldos] Consulta de saldos');
  logger.log(line);
};

export const logUnauthenticated = () => {
  logger.log('❌ [API Saldos] No autenticado');
};

export const logAuthenticated = () => {
  logger.log('✅ [API Saldos] Usuario autenticado');
};

export const logParams = (params: {
  businessId: string;
  fecha: string;
  cantidadCodigos: number;
  codigos: string[];
}) => {
  logger.log('📋 [API Saldos] Parámetros:', params);
};

export const logMissingToken = () => {
  logger.error('❌ [API Saldos] No hay token de autenticación');
};

export const logUrl = (url: string) => {
  logger.log('🌐 [API Saldos] URL a Findex:', url);
};

export const logRequestedCodes = (codes: ReadonlyArray<unknown>) => {
  logger.log('📋 [API Saldos] Códigos solicitados:', codes);
};

export const logStatus = (status: number) => {
  logger.log('📡 [API Saldos] Status:', status);
};

export const logHttpError = (details: {
  status: number;
  statusText: string;
  body: string;
}) => {
  logger.error('❌ [API Saldos] Error HTTP:', details);
};

export const logFindexResponse = (summary: {
  success: boolean;
  cantidadCuentas: number;
  totalCuentas: number | undefined;
  fecha: string | undefined;
}) => {
  logger.log('📥 [API Saldos] Respuesta de Findex:', summary);
};

export const logFilterSummary = (originalCount: number, filteredCount: number) => {
  logger.log(`🔍 [API Saldos] Filtrado: ${originalCount} → ${filteredCount} cuentas`);
};

export const logFoundCodes = (codes: ReadonlyArray<unknown>) => {
  logger.log('📋 [API Saldos] Códigos encontrados:', codes);
};

export const logBalanceDetails = (data: Array<{ codigo: unknown; nombre: unknown; saldo: unknown; tipo_saldo: unknown; }>) => {
  if (!Array.isArray(data) || data.length === 0) {
    return;
  }

  logger.log('💰 [API Saldos] Detalle de saldos:');
  data.forEach((cuenta) => {
    logger.log(`  - ${String(cuenta.codigo)} (${String(cuenta.nombre)}): $${String(cuenta.saldo)} (${String(cuenta.tipo_saldo)})`);
  });
};

export const logErrorDetails = (error: unknown) => {
  const line = separator();
  logger.error(line);
  logger.error('💥 [API Saldos] Error capturado:');
  logger.error('Tipo de error:', error instanceof Error ? 'Error' : typeof error);
  logger.error('Mensaje:', error instanceof Error ? error.message : String(error));
  logger.error('Stack:', error instanceof Error ? error.stack : 'No disponible');
  logger.error(line);
};

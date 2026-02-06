// src/hooks/useActivityTracker.ts
'use client';

import { useEffect, useState } from 'react';

export interface ActivityItem {
  id: string;
  type: 'comprobante' | 'catalogo' | 'reporte' | 'otro';
  description: string;
  timestamp: number;
  details?: {
    page?: number;
    filters?: string[];
    name?: string;
  };
}

const STORAGE_KEY = 'ledger-activity-log';
const MAX_ACTIVITIES = 10;

/**
 * Hook para rastrear y registrar actividad del usuario
 */
export function useActivityTracker() {
  const [activities, setActivities] = useState<ActivityItem[]>([]);

  // Cargar actividades del localStorage al montar
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setActivities(parsed);
      }
    } catch (error) {
      console.error('Error al cargar actividades:', error);
    }
  }, []);

  // Guardar en localStorage cuando cambie
  const saveActivities = (newActivities: ActivityItem[]) => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(newActivities));
      setActivities(newActivities);
    } catch (error) {
      console.error('Error al guardar actividades:', error);
    }
  };

  /**
   * Registrar una nueva actividad
   */
  const trackActivity = (
    type: ActivityItem['type'],
    description: string,
    details?: ActivityItem['details']
  ) => {
    const newActivity: ActivityItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      description,
      timestamp: Date.now(),
      details,
    };

    setActivities((prev) => {
      const updated = [newActivity, ...prev].slice(0, MAX_ACTIVITIES);
      saveActivities(updated);
      return updated;
    });
  };

  /**
   * Registrar visita a un comprobante
   */
  const trackComprobante = (nombreComprobante: string) => {
    trackActivity('comprobante', `Abriste el comprobante: ${nombreComprobante}`, {
      name: nombreComprobante,
    });
  };

  /**
   * Registrar visita al catálogo de cuentas
   */
  const trackCatalogo = (page?: number, filters?: string[]) => {
    const filterText = filters && filters.length > 0 ? ` con filtros: ${filters.join(', ')}` : '';
    const pageText = page ? ` (pág. ${page})` : '';
    trackActivity('catalogo', `Visitaste Catálogo de Cuentas${pageText}${filterText}`, {
      page,
      filters,
    });
  };

  /**
   * Registrar generación de reporte
   */
  const trackReporte = (nombreReporte: string, details?: string) => {
    const detailsText = details ? `: ${details}` : '';
    trackActivity('reporte', `Generaste reporte: ${nombreReporte}${detailsText}`, {
      name: nombreReporte,
    });
  };

  /**
   * Registrar otra actividad personalizada
   */
  const trackCustom = (description: string, details?: ActivityItem['details']) => {
    trackActivity('otro', description, details);
  };

  /**
   * Limpiar todas las actividades
   */
  const clearActivities = () => {
    localStorage.removeItem(STORAGE_KEY);
    setActivities([]);
  };

  /**
   * Obtener resumen de actividad formateado
   */
  const getActivitySummary = (): string[] => {
    return activities.map((activity) => {
      const timeAgo = getTimeAgo(activity.timestamp);
      return `${activity.description} - ${timeAgo}`;
    });
  };

  return {
    activities,
    trackActivity,
    trackComprobante,
    trackCatalogo,
    trackReporte,
    trackCustom,
    clearActivities,
    getActivitySummary,
  };
}

/**
 * Formatear tiempo relativo
 */
function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  
  if (seconds < 60) return 'hace un momento';
  if (seconds < 3600) return `hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `hace ${Math.floor(seconds / 3600)} h`;
  if (seconds < 604800) return `hace ${Math.floor(seconds / 86400)} días`;
  
  return new Date(timestamp).toLocaleDateString('es-MX', { 
    day: '2-digit', 
    month: 'short' 
  });
}

/**
 * Hook para usar el tracker desde cualquier componente
 * Exporta solo las funciones de tracking sin el estado
 */
export function useActivityLogger() {
  const trackComprobante = (nombreComprobante: string) => {
    const activity: ActivityItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'comprobante',
      description: `Abriste el comprobante: ${nombreComprobante}`,
      timestamp: Date.now(),
      details: { name: nombreComprobante },
    };
    
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const activities: ActivityItem[] = raw ? JSON.parse(raw) : [];
      const updated = [activity, ...activities].slice(0, MAX_ACTIVITIES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error al registrar actividad:', error);
    }
  };

  const trackCatalogo = (page?: number, filters?: string[]) => {
    const filterText = filters && filters.length > 0 ? ` con filtros: ${filters.join(', ')}` : '';
    const pageText = page ? ` (pág. ${page})` : '';
    
    const activity: ActivityItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'catalogo',
      description: `Visitaste Catálogo de Cuentas${pageText}${filterText}`,
      timestamp: Date.now(),
      details: { page, filters },
    };
    
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const activities: ActivityItem[] = raw ? JSON.parse(raw) : [];
      
      // Evitar duplicados: Eliminar actividades previas del catálogo
      const filteredActivities = activities.filter(a => a.type !== 'catalogo');
      
      const updated = [activity, ...filteredActivities].slice(0, MAX_ACTIVITIES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error al registrar actividad:', error);
    }
  };

  const trackReporte = (nombreReporte: string, details?: string) => {
    const detailsText = details ? `: ${details}` : '';
    
    const activity: ActivityItem = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type: 'reporte',
      description: `Generaste reporte: ${nombreReporte}${detailsText}`,
      timestamp: Date.now(),
      details: { name: nombreReporte },
    };
    
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const activities: ActivityItem[] = raw ? JSON.parse(raw) : [];
      const updated = [activity, ...activities].slice(0, MAX_ACTIVITIES);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error al registrar actividad:', error);
    }
  };

  return {
    trackComprobante,
    trackCatalogo,
    trackReporte,
  };
}

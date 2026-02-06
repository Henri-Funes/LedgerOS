'use client';

import * as React from 'react';

export type Settings = {
  density: 'comfortable' | 'compact';
  fontSize: 'small' | 'medium' | 'large';
};

type PreferencesContextType = {
  settings: Settings;
  updateSettings: (newSettings: Partial<Settings>) => void;
};

const PreferencesContext = React.createContext<PreferencesContextType | undefined>(undefined);

export function PreferencesProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = React.useState<Settings>(() => {
    // Intentar cargar desde localStorage si está disponible
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('app-preferences');
      if (saved) {
        try {
          return JSON.parse(saved);
        } catch (e) {
          console.error('Error parsing saved preferences:', e);
        }
      }
    }
    return {
      density: 'comfortable',
      fontSize: 'medium',
    };
  });

  // Aplicar configuraciones al DOM
  React.useEffect(() => {
    const root = document.documentElement;
    
    // Aplicar densidad
    root.setAttribute('data-density', settings.density);
    
    // Aplicar tamaño de fuente
    root.setAttribute('data-font-size', settings.fontSize);
    
    // Guardar en localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('app-preferences', JSON.stringify(settings));
    }
  }, [settings]);

  const updateSettings = React.useCallback((newSettings: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  }, []);

  return (
    <PreferencesContext.Provider value={{ settings, updateSettings }}>
      {children}
    </PreferencesContext.Provider>
  );
}

export function usePreferences() {
  const context = React.useContext(PreferencesContext);
  if (!context) {
    throw new Error('usePreferences must be used within PreferencesProvider');
  }
  return context;
}
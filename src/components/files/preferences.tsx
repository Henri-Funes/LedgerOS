'use client';

import * as React from 'react';
import {
  buttonClass,
  heading,
  subheading,
  tile,
  tileInner,
  tileIconWrap,
  tileTitle,
  tileDesc,
  iconMd,
} from '../../styles/stylesHome';

export type Settings = {
  density: 'comfortable' | 'compact';
  fontSize: 'small' | 'medium' | 'large';
};

type PreferencesModalProps = {
  open: boolean;
  onClose: () => void;
  onSave?: (settings: Settings) => void;
  initialSettings?: Partial<Settings>;
};

export default function PreferencesModal({
  open,
  onClose,
  onSave,
  initialSettings,
}: PreferencesModalProps) {
  const [settings, setSettings] = React.useState<Settings>({
    density: 'comfortable',
    fontSize: 'medium',
    ...initialSettings,
  });

  React.useEffect(() => {
    if (open) {
      setSettings((prev) => ({
        density: initialSettings?.density ?? prev.density,
        fontSize: initialSettings?.fontSize ?? prev.fontSize,
      }));
    }
  }, [open, initialSettings]);

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const handleSave = () => {
    onSave?.(settings);
    onClose();
  };

  const handleContactDeveloper = () => {
    window.location.href = 'mailto:borisfunes420@gmail.com?subject=Contacto desde la aplicación';
  };

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="prefs-title"
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
    >
      <button
        aria-label="Cerrar preferencias"
        onClick={onClose}
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
      />

      <div
        className={
          'relative w-full max-w-2xl rounded-2xl border shadow-lg ' +
          'border-[color:var(--border)] bg-[color:var(--surface)]'
        }
      >
        <div className="p-6">
          <h2 id="prefs-title" className={heading}>Preferencias</h2>
          <p className={subheading}>Configura cómo se comporta y se ve el sistema.</p>

          <div className="mt-6 grid grid-cols-1 gap-4">
            {/* Densidad */}
            <section className={tile}>
              <div className={tileInner}>
                <div className="flex items-start gap-4">
                  <div className={tileIconWrap}>
                    <span className={`${iconMd} emoji-icon`} aria-hidden>📏</span>
                  </div>
                  <div className="flex-1">
                    <h3 className={tileTitle}>Densidad de la UI</h3>
                    <p className={tileDesc}>Cambia el espaciado general de los componentes.</p>

                    <fieldset className="mt-4 flex gap-4">
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="density"
                          className="h-4 w-4"
                          checked={settings.density === 'comfortable'}
                          onChange={() => setSettings((s) => ({ ...s, density: 'comfortable' }))}
                        />
                        <span>Cómoda</span>
                      </label>
                      <label className="inline-flex items-center gap-2 text-sm">
                        <input
                          type="radio"
                          name="density"
                          className="h-4 w-4"
                          checked={settings.density === 'compact'}
                          onChange={() => setSettings((s) => ({ ...s, density: 'compact' }))}
                        />
                        <span>Compacta</span>
                      </label>
                    </fieldset>
                  </div>
                </div>
              </div>
            </section>

            {/* Tamaño de fuente */}
            <section className={tile}>
              <div className={tileInner}>
                <div className="flex items-start gap-4">
                  <div className={tileIconWrap}>
                    <span className={`${iconMd} emoji-icon`} aria-hidden>🔤</span>

                  </div>
                  <div className="flex-1">
                    <h3 className={tileTitle}>Tamaño de fuente</h3>
                    <p className={tileDesc}>Ajusta el tamaño del texto en toda la aplicación.</p>

                    <div className="mt-4 flex flex-wrap gap-2">
                      {(['small', 'medium', 'large'] as const).map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSettings((s) => ({ ...s, fontSize: size }))}
                          className={
                            'rounded-xl border px-4 py-2 text-sm transition ' +
                            (settings.fontSize === size
                              ? 'border-[color:var(--brand-500)] bg-[color-mix(in oklch,var(--brand-500) 16%, white)]'
                              : 'border-[color:var(--border)] bg-[color:var(--surface)] hover:bg-[color:var(--surface)]/80')
                          }
                          aria-pressed={settings.fontSize === size}
                        >
                          <span className={
                            size === 'small' ? 'text-xs' :
                              size === 'medium' ? 'text-sm' :
                                'text-base'
                          }>
                            {size === 'small' ? 'Pequeña' : size === 'medium' ? 'Mediana' : 'Grande'}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Contacto al desarrollador */}
            <section className={tile}>
              <div className={tileInner}>
                <div className="flex items-start gap-4">
                  <div className={tileIconWrap}>
                    <span className={`${iconMd} emoji-icon`} aria-hidden>✉️</span>
                  </div>
                  <div className="flex-1">
                    <h3 className={tileTitle}>Contacto al desarrollador</h3>
                    <p className={tileDesc}>
                      ¿Tienes sugerencias o necesitas ayuda? Contáctame directamente.
                    </p>

                    <button
                      type="button"
                      onClick={handleContactDeveloper}
                      className={
                        'mt-4 inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition ' +
                        'border-[color:var(--border)] bg-[color:var(--surface)] hover:bg-[color:var(--surface)]/80 ' +
                        'hover:border-[color:var(--brand-500)]'
                      }
                    >
                      <span className="emoji-icon">📧</span>
                      <span>borisfunes420@gmail.com</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <div className="mt-6 flex items-center justify-end gap-3">
            <button type="button" className={buttonClass('outline')} onClick={onClose}>
              Cancelar
            </button>
            <button type="button" className={buttonClass('solid')} onClick={handleSave}>
              Guardar cambios
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
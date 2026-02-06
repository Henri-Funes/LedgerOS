// src/components/cardInfo.tsx
'use client';

import { useEffect, useMemo, useState } from 'react';
import { cn, tile, tileInner, tileTitle, tileDesc } from '../styles/stylesHome';
import { useActivityTracker } from '../hooks/useActivityTracker';

type NotesMap = Record<string, Array<{ id: string; text: string; time: string; notified?: boolean }>>;

function ymd(d: Date) { return d.toISOString().slice(0, 10); }
function firstDayOfMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth(), 1); }
function daysInMonth(d: Date) { return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate(); }
function esMonthYear(d: Date) { return d.toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }); }
function pad(n: number) { return n.toString().padStart(2, '0'); }
function timeNow() { return new Date().toLocaleTimeString('es-MX', { hour: '2-digit', minute: '2-digit' }); }

export default function CardInfo() {
  const { activities } = useActivityTracker();
  const [cursor, setCursor] = useState(() => firstDayOfMonth(new Date()));
  const [selected, setSelected] = useState<Date | null>(null);
  const [notes, setNotes] = useState<NotesMap>({});
  const [draft, setDraft] = useState('');
  const [showNotification, setShowNotification] = useState(false);
  const [notificationText, setNotificationText] = useState('');
  const [isLoaded, setIsLoaded] = useState(false);

  // Cargar notas al inicio (solo una vez)
  useEffect(() => {
    try {
      const raw = localStorage.getItem('ledger-notes');
      console.log('📖 Cargando notas desde localStorage:', raw);
      if (raw) {
        const loadedNotes = JSON.parse(raw);
        setNotes(loadedNotes);
        console.log('✅ Notas cargadas:', loadedNotes);
      }
    } catch (e) {
      console.error('❌ Error cargando notas:', e);
    }
    setIsLoaded(true);
  }, []);

  // Guardar notas en localStorage cuando cambien (solo después de cargar)
  useEffect(() => {
    if (isLoaded) {
      try {
        const jsonNotes = JSON.stringify(notes);
        localStorage.setItem('ledger-notes', jsonNotes);
        console.log('💾 Notas guardadas en localStorage:', notes);
      } catch (e) {
        console.error('❌ Error guardando notas:', e);
      }
    }
  }, [notes, isLoaded]);

  // Limpieza automática: actividades mayores a 24h
  useEffect(() => {
    try {
      const raw = localStorage.getItem('ledger-activity-log');
      if (raw) {
        const activities = JSON.parse(raw);
        const cutoff = Date.now() - (24 * 60 * 60 * 1000);
        const recent = activities.filter((a: any) => a.timestamp > cutoff);
        if (recent.length !== activities.length) {
          localStorage.setItem('ledger-activity-log', JSON.stringify(recent));
        }
      }
    } catch (e) {
      console.error('Error limpiando actividades:', e);
    }
  }, []);

  useEffect(() => {
    const checkNotifications = () => {
      const todayStr = ymd(new Date());
      const todayNotes = notes[todayStr];
      
      if (todayNotes && todayNotes.length > 0) {
        const unnotified = todayNotes.filter(note => !note.notified);
        
        if (unnotified.length > 0) {
          const texts = unnotified.map(n => n.text).join(', ');
          setNotificationText(`Recordatorios de hoy: ${texts}`);
          setShowNotification(true);
          
          if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'granted') {
            new Notification('Recordatorios de Hermaco', {
              body: texts,
              tag: 'hermaco-reminder',
            });
          }
          
          setNotes(prev => ({
            ...prev,
            [todayStr]: todayNotes.map(note => ({ ...note, notified: true })),
          }));
          
          setTimeout(() => setShowNotification(false), 10000);
        }
      }
    };

    if (typeof window !== 'undefined' && 'Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }

    checkNotifications();
    const interval = setInterval(checkNotifications, 60000);
    return () => clearInterval(interval);
  }, [notes]);

  const todayStr = ymd(new Date());
  const monthDays = useMemo(() => {
    const first = firstDayOfMonth(cursor);
    const lastDay = daysInMonth(cursor);
    const offset = (first.getDay() + 6) % 7;
    const cells: { date: Date; inMonth: boolean }[] = [];
    
    for (let i = 0; i < offset; i++) {
      const d = new Date(first);
      d.setDate(first.getDate() - (offset - i));
      cells.push({ date: d, inMonth: false });
    }
    
    for (let i = 1; i <= lastDay; i++) {
      cells.push({ date: new Date(cursor.getFullYear(), cursor.getMonth(), i), inMonth: true });
    }
    
    while (cells.length % 7 !== 0 || cells.length < 42) {
      const last = cells[cells.length - 1].date;
      const d = new Date(last);
      d.setDate(last.getDate() + 1);
      cells.push({ date: d, inMonth: false });
    }
    
    return cells;
  }, [cursor]);

  function addNote(forDate: string, text: string) {
    if (!text.trim()) return;
    
    const newNote = {
      id: `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      text: text.trim(),
      time: timeNow(),
      notified: false,
    };
    
    console.log('➕ Agregando nota:', { forDate, newNote });
    
    setNotes(prev => {
      const updated = {
        ...prev,
        [forDate]: prev[forDate] ? [...prev[forDate], newNote] : [newNote],
      };
      console.log('📝 Estado de notas actualizado:', updated);
      return updated;
    });
  }

  function deleteNote(forDate: string, noteId: string) {
    console.log('🗑️ Eliminando nota:', { forDate, noteId });
    
    setNotes(prev => {
      const updated = {
        ...prev,
        [forDate]: prev[forDate]?.filter(n => n.id !== noteId) || [],
      };
      console.log('📝 Estado después de eliminar:', updated);
      return updated;
    });
  }

  function goToToday() {
    const today = new Date();
    setCursor(firstDayOfMonth(today));
    setSelected(today);
  }

  return (
    <>
      {showNotification && (
        <div className="fixed top-20 right-4 z-50 animate-in slide-in-from-top-5 duration-500">
          <div className="rounded-xl border-2 border-[color:var(--brand-500)] bg-gradient-to-br from-[color:var(--brand-500)] to-[color:var(--brand-700)] p-4 shadow-2xl shadow-[color:var(--brand-500)]/40 max-w-md">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🔔</span>
              <div className="flex-1">
                <p className="text-sm font-semibold text-white">{notificationText}</p>
              </div>
              <button onClick={() => setShowNotification(false)} className="text-white/80 hover:text-white text-xl leading-none">×</button>
            </div>
          </div>
        </div>
      )}

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className={tile} aria-labelledby="actividad">
          <div className={tileInner}>
            <div className="flex items-center justify-between mb-2">
              <div>
                <h2 id="actividad" className={tileTitle}>Actividad reciente</h2>
                <p className={tileDesc}>Tu última actividad en el sistema</p>
              </div>
              <span className="text-2xl">📊</span>
            </div>

            {activities.length > 0 ? (
              <ol className="mt-4 space-y-2 max-h-[400px] overflow-y-auto">
                {activities.map((activity) => (
                  <li key={activity.id} className="flex items-start gap-3 rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)]/60 px-3 py-2 transition-all hover:shadow-md hover:-translate-y-0.5">
                    <span className="text-xl flex-none">{getActivityIcon(activity.type)}</span>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[color:var(--fg)]">{activity.description}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{getTimeAgo(activity.timestamp)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <div className="mt-4 rounded-xl border-2 border-dashed border-[color:var(--border)] bg-[color:var(--surface)]/30 p-8 text-center">
                <span className="text-4xl block mb-2"></span>
                <p className="text-sm text-gray-500 dark:text-gray-400">No hay actividad reciente. <br />Visita cat�logos o abre comprobantes para ver tu actividad aqu�.</p>
              </div>
            )}
          </div>
        </section>

        <section className={tile} aria-labelledby="calendario">
          <div className={cn(tileInner, 'flex flex-col gap-4')}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-2xl">📅</span>
                <h2 id="calendario" className={tileTitle}>Calendario</h2>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={goToToday} className="rounded-lg bg-[color:var(--brand-500)] px-3 py-1.5 text-xs font-medium text-white shadow-md hover:shadow-lg transition-all hover:-translate-y-0.5">Hoy</button>
                <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() - 1, 1))} className="rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] px-2 py-1 text-sm hover:shadow-md transition-all">‹</button>
                <div className="text-sm font-semibold capitalize min-w-[140px] text-center">{esMonthYear(cursor)}</div>
                <button onClick={() => setCursor(new Date(cursor.getFullYear(), cursor.getMonth() + 1, 1))} className="rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)] px-2 py-1 text-sm hover:shadow-md transition-all">›</button>
              </div>
            </div>

            <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-600 dark:text-gray-300">
              {['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'].map((d) => <div key={d} className="py-1">{d}</div>)}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {monthDays.map(({ date, inMonth }, idx) => {
                const key = ymd(date);
                const isToday = key === todayStr;
                const isSelected = selected && ymd(selected) === key;
                const hasNotes = !!notes[key]?.length;
                const notesCount = notes[key]?.length || 0;

                return (
                  <button
                    key={key + idx}
                    onClick={() => setSelected(date)}
                    disabled={!inMonth}
                    className={cn(
                      'relative h-12 rounded-lg border text-sm font-medium transition-all hover:shadow-md hover:-translate-y-0.5',
                      'border-[color:var(--border)] bg-[color:var(--surface)]/70',
                      !inMonth && 'opacity-30 cursor-default hover:shadow-none hover:translate-y-0',
                      isSelected && 'ring-2 ring-[color:var(--brand-500)] shadow-lg',
                      isToday && !isSelected && 'border-2 border-[color:var(--brand-500)] font-bold',
                      hasNotes && 'bg-gradient-to-br from-[color-mix(in oklch,var(--brand-500) 15%, white)] to-[color:var(--surface)]'
                    )}
                  >
                    <span className={cn('absolute left-2 top-1 text-xs', isToday && 'text-[color:var(--brand-700)] font-bold')}>{date.getDate()}</span>
                    {hasNotes && (
                      <div className="absolute right-1 bottom-1 flex items-center gap-0.5">
                        {Array.from({ length: Math.min(notesCount, 3) }).map((_, i) => (
                          <span key={i} className="inline-flex h-1.5 w-1.5 rounded-full bg-[color:var(--brand-500)] ring-1 ring-white dark:ring-gray-800" />
                        ))}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            {selected && (
              <div className="mt-2 rounded-xl border-2 border-[color:var(--brand-500)]/30 bg-gradient-to-br from-[color:var(--surface)] to-[color-mix(in oklch,var(--brand-500) 8%, var(--surface))] p-4 shadow-lg">
                <div className="text-sm font-bold mb-3 flex items-center justify-between">
                  <span>📝 Recordatorio para {pad(selected.getDate())}/{pad(selected.getMonth() + 1)}/{selected.getFullYear()}</span>
                  {ymd(selected) === todayStr && (<span className="text-xs bg-[color:var(--brand-500)] text-white px-2 py-0.5 rounded-full">HOY</span>)}
                </div>

                {notes[ymd(selected)] && notes[ymd(selected)].length > 0 && (
                  <div className="mb-3 space-y-2">
                    {notes[ymd(selected)].map((note) => (
                      <div key={note.id} className="flex items-start gap-2 rounded-lg border border-[color:var(--border)] bg-[color:var(--surface)]/80 px-3 py-2">
                        <span className="text-sm flex-1">{note.text}</span>
                        <span className="text-xs text-gray-500 flex-none">{note.time}</span>
                        <button onClick={() => deleteNote(ymd(selected), note.id)} className="text-red-500 hover:text-red-700 font-bold text-sm flex-none">×</button>
                      </div>
                    ))}
                  </div>
                )}

                <textarea id="nota-input" value={draft} onChange={(e) => setDraft(e.target.value)} rows={2} placeholder="Escribe tu recordatorio aqui..." className="w-full rounded-lg border-2 border-[color:var(--border)] bg-[color:var(--surface)] p-2 text-sm focus:border-[color:var(--brand-500)] focus:ring-2 focus:ring-[color:var(--brand-500)]/20 outline-none transition-all" />
                <div className="mt-2 flex items-center gap-2">
                  <button onClick={() => { addNote(ymd(selected), draft); setDraft(''); }} disabled={!draft.trim()} className="rounded-lg bg-gradient-to-r from-[color:var(--brand-500)] to-[color-mix(in oklch,var(--brand-500) 85%, #8b5cf6)] px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-[color:var(--brand-500)]/40 hover:shadow-xl transition-all hover:-translate-y-0.5 disabled:opacity-50 disabled:cursor-not-allowed"> Guardar</button>
                  <button onClick={() => { setSelected(null); setDraft(''); }} className="rounded-lg border-2 border-[color:var(--border)] bg-[color:var(--surface)] px-4 py-2 text-xs font-medium hover:shadow-md transition-all">Cancelar</button>
                </div>
              </div>
            )}

            <div className="rounded-xl border-2 border-[color:var(--brand-500)] bg-gradient-to-br from-[color-mix(in oklch,var(--brand-500) 18%, white)] to-[color-mix(in oklch,var(--brand-500) 12%, white)] dark:from-[color-mix(in oklch,var(--brand-500) 25%, black)] dark:to-[color-mix(in oklch,var(--brand-500) 15%, black)] p-3 shadow-lg">
              <div className="mb-2 text-xs font-bold tracking-wide flex items-center gap-2">
                <span></span>
                <span>Recordatorios de hoy ({new Date().toLocaleDateString('es-MX')})</span>
              </div>
              {notes[todayStr]?.length ? (
                <ul className="space-y-1.5">
                  {notes[todayStr].map((note) => (
                    <li key={note.id} className="text-sm flex items-start gap-2">
                      <span className="mt-1.5 inline-block h-2 w-2 flex-none rounded-full bg-[color:var(--brand-500)] ring-2 ring-white dark:ring-gray-800" />
                      <span className="flex-1 font-medium">{note.text}</span>
                      <span className="text-xs text-gray-600 dark:text-gray-300 flex-none">{note.time}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-sm opacity-70 text-center py-2">No hay recordatorios para hoy </div>
              )}
            </div>
          </div>
        </section>
      </div>
    </>
  );
}

function getTimeAgo(timestamp: number): string {
  const seconds = Math.floor((Date.now() - timestamp) / 1000);
  if (seconds < 60) return 'Hace un momento';
  if (seconds < 3600) return `Hace ${Math.floor(seconds / 60)} min`;
  if (seconds < 86400) return `Hace ${Math.floor(seconds / 3600)} h`;
  if (seconds < 604800) return `Hace ${Math.floor(seconds / 86400)} d�as`;
  return new Date(timestamp).toLocaleDateString('es-MX', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' });
}

function getActivityIcon(type: string): string {
  switch (type) {
    case 'comprobante': return '📄';
    case 'catalogo': return '📚';
    case 'reporte': return '📊';
    default: return '📌';
  }
}

// Progress in localStorage (§11.7): key mag:v1:progress. Every access is wrapped; the site works with storage blocked.
export type Estado = 'sin-empezar' | 'en-papel' | 'comprobado' | 'resuelto-sin-pistas';
export type Registro = { estado: Estado; pistasUsadas: number; intentos: number; ts: number };
export const KEY = 'mag:v1:progress';

export function leerTodo(): Record<string, Registro> {
  try { const raw = localStorage.getItem(KEY); return raw ? (JSON.parse(raw) as Record<string, Registro>) : {}; } catch { return {}; }
}
export function leer(id: string): Registro {
  return leerTodo()[id] ?? { estado: 'sin-empezar', pistasUsadas: 0, intentos: 0, ts: 0 };
}
export function guardar(id: string, r: Registro): void {
  try { const all = leerTodo(); all[id] = { ...r, ts: Date.now() }; localStorage.setItem(KEY, JSON.stringify(all)); window.dispatchEvent(new Event('avance')); } catch { /* storage blocked */ }
}

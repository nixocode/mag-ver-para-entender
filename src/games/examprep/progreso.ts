// Best scores and finished days of Exam prep. Only in this browser; keys start with "mag:" so /progreso exports them.
export const K_JUEGOS = 'mag:v1:examprep:juegos', K_DIAS = 'mag:v1:examprep:dias';
export const leer = <T,>(k: string, vacio: T): T => { try { const v = JSON.parse(localStorage.getItem(k) ?? 'null'); return v && typeof v === 'object' ? (v as T) : vacio; } catch { return vacio; } };
export const guardar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked */ } };
export const mejores = () => leer<Record<string, number>>(K_JUEGOS, {});
/** Saves the score if it beats the record; says whether it did. */
export function anota(id: string, v: number): boolean {
  const m = mejores(), nuevo = v > (m[id] ?? -1);
  if (nuevo) { m[id] = v; guardar(K_JUEGOS, m); window.dispatchEvent(new Event('examprep')); }
  return nuevo;
}

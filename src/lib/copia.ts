// Backup of what the site keeps in this browser (every key that starts with "mag:"). Importing only adds: nothing that is
// already here gets lost. Settings (theme, lesson view) are exported too, but "Borrar mi progreso" leaves them alone.
const AJUSTES = ['mag:v1:theme', 'mag:v1:vista'];
const APP = 'ver-para-entender';

const claves = (): string[] => { try { return Object.keys(localStorage).filter((k) => k.startsWith('mag:')); } catch { return []; } };
const objeto = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);
const json = (s: string | null): unknown => { try { return s === null ? undefined : JSON.parse(s); } catch { return undefined; } };

/** Both versions of one value put together: lists are joined, the higher score stays, and of two dated records the newer one. */
export function juntar(a: unknown, b: unknown): unknown {
  if (a === undefined || a === null) return b;
  if (b === undefined || b === null) return a;
  if (Array.isArray(a) && Array.isArray(b)) { const vistos = new Set(a.map((x) => JSON.stringify(x))); return [...a, ...b.filter((x) => !vistos.has(JSON.stringify(x)))]; }
  if (typeof a === 'number' && typeof b === 'number') return Math.max(a, b);
  if (!objeto(a) || !objeto(b)) return b;
  if (typeof a.ts === 'number' && typeof b.ts === 'number') { const [nuevo, viejo] = b.ts > a.ts ? [b, a] : [a, b]; return Array.isArray(nuevo.h) ? { ...nuevo, h: juntar(viejo.h, nuevo.h) } : nuevo; }
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, juntar(a[k], b[k])]));
}

export function exportar(): string {
  const data: Record<string, string> = {};
  for (const k of claves()) data[k] = localStorage.getItem(k)!;
  return JSON.stringify({ app: APP, v: 1, fecha: new Date().toISOString(), data });
}

/** Throws if `texto` is not a backup of this site. */
export function importar(texto: string): void {
  const j = JSON.parse(texto) as { app?: string; data?: unknown };
  if (j.app !== APP || !objeto(j.data)) throw new Error('formato');
  for (const [k, v] of Object.entries(j.data)) {
    if (!k.startsWith('mag:') || typeof v !== 'string') continue;
    const llega = json(v);
    localStorage.setItem(k, AJUSTES.includes(k) || llega === undefined ? v : JSON.stringify(juntar(json(localStorage.getItem(k)), llega)));
  }
}

export function borrar(): void { for (const k of claves()) if (!AJUSTES.includes(k)) localStorage.removeItem(k); }

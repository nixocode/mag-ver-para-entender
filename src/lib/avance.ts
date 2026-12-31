// What the student has done, read from this browser's storage. The course map, the tema line, the lessons and /progreso/
// all count with `avanceDe`, so their numbers agree. The key of a stop says what is counted:
//   s:4/derivada-y-reglas → steps of that session    v:4 → visual challenges
//   e:4 → exercises solved                           x:4 → Exam prep games mastered, each with its own pass mark
//   f:s1 → exercises of a mock exam already scored
import { mejores } from '@/games/examprep/progreso';
import { leerTodo } from './progress';
import { leerRepaso, type Puntos } from './repaso';

export const K_LECCIONES = 'mag:v1:lecciones', K_ULTIMO = 'mag:v1:ultimo', K_RETOS = 'mag:v1:retos';

export type Estado = 'nada' | 'media' | 'hecha';
export type Avance = { n: number; total: number; estado: Estado };
type Sesion = { h: string[]; ts: number };
export type Foto = { pasos: Record<string, Sesion>; retos: string[]; ejercicios: string[]; juegos: Record<string, number>; simulacros: Puntos };
/** Last place visited: the stop, where to go back to, and the name of the step. */
export type Ultimo = { clave: string; href: string; paso?: string; ts: number };

const leer = <T,>(k: string, vacio: T): T => { try { return (JSON.parse(localStorage.getItem(k) ?? 'null') as T | null) ?? vacio; } catch { return vacio; } };
const guardar = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage blocked: the site still works, without progress */ } };

export function foto(): Foto {
  const retos = leer<unknown>(K_RETOS, []);
  return {
    pasos: leer<Record<string, Sesion>>(K_LECCIONES, {}),
    retos: Array.isArray(retos) ? (retos as string[]) : [],
    ejercicios: Object.entries(leerTodo()).filter(([, r]) => r.estado === 'comprobado' || r.estado === 'resuelto-sin-pistas').map(([id]) => id),
    juegos: mejores(),
    simulacros: leerRepaso().sim,
  };
}

/** Whether any of the scores in "reglas=7,reglas:e=7" has been reached. */
export const dominado = (f: Foto, juego: string): boolean => juego.split(',').some((m) => { const [k, v] = m.split('='); return (f.juegos[k] ?? -1) >= Number(v); });

export function hechosDe(f: Foto, clave: string, partes: string[]): string[] {
  const id = clave.slice(2);
  if (clave[0] === 's') { const h = f.pasos[id]?.h ?? []; return partes.filter((p) => h.includes(p)); }
  if (clave[0] === 'v') return partes.filter((p) => f.retos.includes(p));
  if (clave[0] === 'e') return partes.filter((p) => f.ejercicios.includes(p));
  if (clave[0] === 'f') return partes.filter((p) => (f.simulacros[id]?.[p] ?? '') !== '');
  return partes.filter((p) => dominado(f, p));
}

export function avanceDe(f: Foto, clave: string, partes: string[]): Avance {
  const n = hechosDe(f, clave, partes).length, total = partes.length;
  return { n, total, estado: n === 0 ? 'nada' : n < total ? 'media' : 'hecha' };
}

/** Marks steps of a session as done (or not). `sesion` is the key without its prefix, e.g. `4/derivada-y-reglas`. */
export function marcarPasos(sesion: string, pasos: string[], hecho: boolean): void {
  const todo = leer<Record<string, Sesion>>(K_LECCIONES, {});
  const h = new Set(todo[sesion]?.h ?? []);
  for (const p of pasos) { if (hecho) h.add(p); else h.delete(p); }
  todo[sesion] = { h: [...h], ts: Date.now() };
  guardar(K_LECCIONES, todo);
  window.dispatchEvent(new Event('avance'));
}

export const ultimo = (): Ultimo | null => { const u = leer<Ultimo | null>(K_ULTIMO, null); return u && typeof u.href === 'string' && u.href.startsWith('/') && typeof u.clave === 'string' ? u : null; };
export const guardarUltimo = (u: Omit<Ultimo, 'ts'>): void => guardar(K_ULTIMO, { ...u, ts: Date.now() });

/** Runs `fn` once the page is really on screen: Chrome runs the scripts of pages it prepares in advance (Base.astro), and
    those have not been visited. */
export function alVer(fn: () => void): void {
  if ((document as Document & { prerendering?: boolean }).prerendering) document.addEventListener('prerenderingchange', fn, { once: true });
  else fn();
}

/** Runs `fn` now and every time the stored progress may have changed: here, in another tab, or after coming back to the page. */
export function alCambiar(fn: () => void): void {
  fn();
  for (const ev of ['avance', 'reto', 'examprep', 'storage', 'pageshow']) window.addEventListener(ev, fn);
  for (const ev of ['visibilitychange', 'prerenderingchange']) document.addEventListener(ev, fn);
}

const lista = (s?: string) => (s ?? '').split(' ').filter(Boolean);
export const avanceEl = (f: Foto, el: HTMLElement): Avance => avanceDe(f, el.dataset.parada!, lista(el.dataset.partes));

/** Paints every stop inside `raiz`: ring (`--p`, 0 to 1), state, visible count and the words for screen readers. */
export function pintar(raiz: ParentNode = document): void {
  const f = foto();
  for (const el of raiz.querySelectorAll<HTMLElement>('[data-parada]')) {
    const a = avanceEl(f, el);
    el.dataset.estado = a.estado;
    el.style.setProperty('--p', String(a.total ? a.n / a.total : 0));
    el.querySelectorAll('[data-van]').forEach((t) => { t.textContent = `${a.n}/${a.total}`; });
    el.querySelectorAll('[data-dicho]').forEach((t) => { t.textContent = a.estado === 'hecha' ? ', hecho' : a.estado === 'media' ? `, ${a.n} de ${a.total} ${el.dataset.unidad}` : ', sin empezar'; });
  }
}

/** First unfinished step of a session that has been started: where its link should open. */
export function pasoPendiente(f: Foto, clave: string, partes: string[]): string | undefined {
  const h = hechosDe(f, clave, partes);
  return h.length > 0 && h.length < partes.length ? partes.find((p) => !h.includes(p)) : undefined;
}

/** Ticks the finished steps in every list marked with `data-pasos-de="4/derivada-y-reglas"`. */
export function pintarPasos(raiz: ParentNode = document): void {
  const f = foto();
  for (const ol of raiz.querySelectorAll<HTMLElement>('[data-pasos-de]')) {
    const h = f.pasos[ol.dataset.pasosDe!]?.h ?? [];
    for (const li of ol.querySelectorAll<HTMLElement>('[data-paso]')) { const si = h.includes(li.dataset.paso!); li.toggleAttribute('data-hecho', si); li.querySelector('[data-dicho]')!.textContent = si ? ', hecho' : ''; }
  }
}

/** Today in Madrid as YYYY-MM-DD, whatever the clock of the device says. */
export const hoyMadrid = (d = new Date()): string => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' }).format(d);
export const diasEntre = (a: string, b: string): number => Math.round((Date.parse(`${b}T00:00:00Z`) - Date.parse(`${a}T00:00:00Z`)) / 86_400_000);

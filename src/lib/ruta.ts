// The course as a route. Every navigation piece is drawn from this model, so they always agree: the course map (home),
// the tema line on top of each tema page, the tema page, the steps of a session and the "next stop" links.
// Each tema has the same stops in the same order: its sessions, then Visuales, Ejercicios and Exam prep. The course ends
// with the stops that cover all of them: the two mock exams and the mixed games.
// Build time only (it reads the content collection); the browser gets it as HTML and data attributes.
import { temas, type TemaMeta } from '@/config/course';
import { retosDe } from '@/config/retos';
import type { EjercicioT } from '@/content/schemas';
import { simulacros } from '@/data/repaso';
import { meta, metas, modosQuiz } from '@/games/examprep/catalogo';
import { ejemplosDe, leccionHref, leccionesDe } from '@/lessons';
import type { Leccion } from '@/lessons/types';
import { catalogo } from '@/viz/catalogo';
import { ejercicios } from './site';

/** Something to land on inside a step: a graph or a worked example. */
export type Parte = { id: string; titulo: string; tipo: 'grafico' | 'ejemplo' };
/** `juegos`: the games of the step, written as in the `partes` of a stop. Only in Exam prep. */
export type Paso = { id: string; titulo: string; promesa?: string; partes: Parte[]; juegos?: string[] };
export type Tipo = 'sesion' | 'visuales' | 'ejercicios' | 'examprep' | 'simulacro';
export type Parada = {
  /** `s:4/derivada-y-reglas`, `v:4`, `e:4`, `x:4` or `f:s1`: what src/lib/avance.ts counts. */
  clave: string;
  /** `tema` is 0 in the stops that cover the whole course. */
  tipo: Tipo; tema: number; href: string;
  /** Session number; 0 in the practice stops. */
  sesion: number;
  corto: string; titulo: string;
  /** Ids that are counted: steps, visual challenges or exercises. A game is "reglas=7,reglas:e=7": mastered from 7 in either of its two ways. */
  partes: string[];
  unidad: string;
};
export type Linea = { tema: TemaMeta; href: string; paradas: Parada[] };

/** Exercises that a session offers on paper: the ones of its bank that are not already its worked examples. */
export const enPapelDe = (l: Leccion, banco: EjercicioT[]) => { const usados = new Set(ejemplosDe(l)); return banco.filter((e) => e.tema === l.tema && e.leccion === l.slug && !usados.has(e.id)); };

/** The steps of a session, in the order they are read. The ids are also the anchors of the lesson page. */
export function pasosDe(l: Leccion, banco: EjercicioT[]): Paso[] {
  let ej = 0;
  const bloques = l.bloques.map((b, i): Paso => ({
    id: `bloque-${i + 1}`, titulo: b.titulo, promesa: b.promesa,
    partes: b.items.flatMap((it): Parte[] => {
      if (it.k === 'viz') return [{ id: `viz-${it.id}`, titulo: catalogo.find((v) => v.id === it.id)?.titulo ?? it.id, tipo: 'grafico' }];
      if (it.k === 'ejemplo' || it.k === 'ejemplo2') return [{ id: `ejemplo-${++ej}`, titulo: it.titulo, tipo: 'ejemplo' }];
      return [];
    }),
  }));
  const papel: Paso[] = enPapelDe(l, banco).length > 0 ? [{ id: 'ejercicios', titulo: 'Ejercicios en papel', partes: [] }] : [];
  return [...bloques, { id: 'practica', titulo: 'Práctica corta', partes: [] }, { id: 'errores', titulo: 'Errores frecuentes', partes: [] }, ...papel, { id: 'sintesis', titulo: 'Resumen', partes: [] }];
}

/** The exercises of a tema in the order of its sessions: the order of its list, its progress and its previous/next links. */
export const ejerciciosDe = (n: number, banco: EjercicioT[]): EjercicioT[] => leccionesDe(n).flatMap((l) => banco.filter((e) => e.tema === n && e.leccion === l.slug));

/** The games of a tema (0: the ones that mix all of them) as they are counted: "reglas=7,reglas:e=7". */
export const juegosDe = (n: number): string[] => [...(n ? [] : [{ modos: modosQuiz('mezcla') }]), ...metas(n)].map((m) => meta(m.modos).replaceAll(' ', ','));

export const claveSesion = (l: Pick<Leccion, 'tema' | 'slug'>) => `s:${l.tema}/${l.slug}`;

export function lineaDe(n: number, banco: EjercicioT[]): Linea {
  const tema = temas.find((t) => t.n === n)!;
  const practica = (tipo: Tipo, letra: string, href: string, corto: string, titulo: string, partes: string[], unidad: string): Parada => ({ clave: `${letra}:${n}`, tipo, tema: n, href, sesion: 0, corto, titulo, partes, unidad });
  return {
    tema, href: `/temas/${n}/`,
    paradas: [
      ...leccionesDe(n).map((l): Parada => ({ clave: claveSesion(l), tipo: 'sesion', tema: n, href: leccionHref(l), sesion: l.sesion, corto: l.corto, titulo: l.titulo, partes: pasosDe(l, banco).map((p) => p.id), unidad: 'pasos' })),
      practica('visuales', 'v', `/visuales/${n}/`, 'Visuales', 'Retos visuales', retosDe(n).map((r) => r.id), 'retos'),
      practica('ejercicios', 'e', `/ejercicios/tema/${n}/`, 'Ejercicios', 'Ejercicios en papel', ejerciciosDe(n, banco).map((e) => e.id), 'ejercicios'),
      practica('examprep', 'x', `/exam-prep/${n}/`, 'Exam prep', 'Exam prep', juegosDe(n), 'juegos'),
    ],
  };
}

export async function ruta(): Promise<Linea[]> {
  const banco = await ejercicios();
  return temas.map((t) => lineaDe(t.n, banco));
}

/** The end of the course: the two mock exams of the guide and the games that mix the 8 temas. */
export const final: Parada[] = [
  ...simulacros.map((s, i): Parada => ({ clave: `f:${s.id}`, tipo: 'simulacro', tema: 0, href: `/examen/${i + 1}/`, sesion: 0, corto: s.titulo, titulo: s.titulo, partes: s.ejercicios.map((e) => String(e.n)), unidad: 'ejercicios' })),
  { clave: 'x:mezcla', tipo: 'examprep', tema: 0, href: '/exam-prep/#mezcla', sesion: 0, corto: 'Mezcla de los 8 temas', titulo: 'Mezcla de los 8 temas', partes: juegosDe(0), unidad: 'juegos' },
];

/** Colours of a tema (or of the end of the course, with 0) for everything drawn inside the element that gets this style. */
export const colores = (tema: number) => (tema ? `--c: var(--t${tema}); --tx: var(--t${tema}-text); --tint: var(--t${tema}-tint)` : '--c: var(--accent); --tx: var(--accent-text); --tint: var(--accent-tint)');

/** The stop that comes after `clave`, crossing into the next tema at the end of a line and into the mock exams after the last one. */
export function siguienteDe(lineas: Linea[], clave: string): Parada | undefined {
  const todas = [...lineas.flatMap((l) => l.paradas), ...final];
  return todas[todas.findIndex((p) => p.clave === clave) + 1];
}

/** Which tema (and which of its stops) a page belongs to, read from its address. */
export function lugar(path: string): { tema: number; clave: string | null } | null {
  const m = path.match(/^\/(temas|visuales|exam-prep|ejercicios\/tema|imprimir)\/([1-8])(?:\/([\w-]+))?\/?$/);
  if (m) return { tema: Number(m[2]), clave: m[1] === 'temas' ? (m[3] ? `s:${m[2]}/${m[3]}` : null) : `${m[1] === 'visuales' ? 'v' : m[1] === 'exam-prep' ? 'x' : 'e'}:${m[2]}` };
  const e = path.match(/^\/ejercicios\/[A-Z]([1-8])\.\w+\/?$/); // E4.6, P7.2
  return e ? { tema: Number(e[1]), clave: `e:${e[1]}` } : null;
}

export const nivel: Record<EjercicioT['nivel'], string> = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado', examen: 'Tipo examen' };

/** Maths and bold markup removed, for attributes and stored labels. */
export const plano = (s: string) => s.replace(/\$[^$]*\$/g, (m) => m.slice(1, -1).replace(/\\[a-z]+/g, ' ').replace(/[{}^_\\]/g, ' ')).replace(/\*\*?/g, '').replace(/\s+/g, ' ').trim();

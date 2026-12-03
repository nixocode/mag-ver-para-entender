import type { Leccion } from './types';
import { t1 } from './t1';
import { t2 } from './t2';
import { t3 } from './t3';
import { t4 } from './t4';
import { t5 } from './t5';
import { t6 } from './t6';
import { t7 } from './t7';
import { t8 } from './t8';

export const lecciones: Leccion[] = [...t1, ...t2, ...t3, ...t4, ...t5, ...t6, ...t7, ...t8];
export const leccionesDe = (t: number) => lecciones.filter((l) => l.tema === t).sort((a, b) => a.sesion - b.sesion);
export const leccionHref = (l: Pick<Leccion, 'tema' | 'slug'>) => `/temas/${l.tema}/${l.slug}/`;
export const ejemplosDe = (l: Leccion) => l.bloques.flatMap((b) => b.items).flatMap((i) => (i.k === 'ejemplo' ? [i.desde] : []));
export const vizDe = (l: Leccion) => l.bloques.flatMap((b) => b.items).flatMap((i) => (i.k === 'viz' ? [i.id] : []));

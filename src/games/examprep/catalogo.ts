// Every score of Exam prep: its key in mag:v1:examprep:juegos, what it is out of, and from what score it counts as mastered.
import { deTema, DOMINADO, RONDAS, seEscribe } from './gen';
import { guiados } from './pasos';
import { mazo, MEZCLA_CARTAS } from './tarjetas';

/** `total: 100` is a percentage. `clave` is a stored key: never rename one. */
export type Modo = { id: string; txt: string; clave: string; total: number; dominio: number };
export type Tipo = 'quiz' | 'paso' | 'error' | 'orden' | 'parejas' | 'crono' | 'cartas';
export type Ficha = { ancla: string; tema: number; tipo: Tipo; titulo: string; resumen: string; modos: Modo[] };

export const modosQuiz = (id: string): Modo[] => [{ id: 'elegir', txt: 'Elegir', clave: id, total: RONDAS, dominio: DOMINADO }, ...(seEscribe(id) ? [{ id: 'escribir', txt: 'Escribir', clave: `${id}:e`, total: RONDAS, dominio: DOMINADO }] : [])];
export const ERRORES = 5, ORDENES = 3, TABLEROS = 2, SEGUNDOS = 60, CALMA = 10;
const cartas = (t: number) => (t ? mazo(t).length : MEZCLA_CARTAS);
/** The six other games of a tema; with 0, the ones that mix all the temas. */
export const extras = (t: number): Ficha[] => {
  const uno = (tipo: Tipo, titulo: string, resumen: string, modos: Modo[]): Ficha => ({ ancla: t ? tipo : `${tipo}-mezcla`, tema: t, tipo, titulo, resumen, modos });
  const m = (tipo: Tipo, total: number, dominio: number): Modo => ({ id: 'jugar', txt: 'Jugar', clave: `${tipo}:${t}`, total, dominio });
  return [
    ...(t ? [uno('paso', 'Paso a paso', 'Un ejercicio de examen entero. Rellenas cada línea y, si fallas, sale una pista.', guiados.filter((g) => g.tema === t).map((g) => ({ id: g.id, txt: g.titulo, clave: `paso:${g.id}`, total: 100, dominio: 80 })))] : []),
    uno('error', 'Caza el error', 'Una resolución con un fallo. Toca la primera línea que está mal.', [m('error', ERRORES, 4)]),
    uno('orden', 'Ordena los pasos', 'Las líneas están desordenadas. Tócalas en el orden correcto.', [m('orden', ORDENES, 3)]),
    uno('parejas', 'Parejas', 'Une cada ejercicio con su resultado.', [m('parejas', TABLEROS * 5, 8)]),
    uno('crono', '¿Bien o mal?', 'Ves una respuesta y dices si está bien. Un acierto suma 1 y un fallo resta 1.', [{ ...m('crono', 0, 8), txt: '60 segundos' }, { id: 'calma', txt: 'Sin reloj', clave: '', total: CALMA, dominio: CALMA }]),
    uno('cartas', 'Fórmulas', 'Dila de memoria, gira la tarjeta y compara. Las que no sepas vuelven a salir.', [m('cartas', cartas(t), Math.ceil(cartas(t) * 0.8))]),
  ];
};
/** Everything there is to master in a tema: one entry per skill game (either way of answering), per step-by-step exercise and per other game. */
export const metas = (t: number): { titulo: string; ancla: string; modos: Modo[] }[] => [
  ...deTema(t).map((j) => ({ titulo: j.titulo, ancla: j.id, modos: modosQuiz(j.id) })),
  ...extras(t).flatMap((f) => (f.tipo === 'paso' ? f.modos.map((m) => ({ titulo: m.txt, ancla: f.ancla, modos: [m] })) : [{ titulo: f.titulo, ancla: f.ancla, modos: f.modos.filter((m) => m.clave) }])),
];
export const dominada = (modos: Pick<Modo, 'clave' | 'dominio'>[], mejores: Record<string, number>) => modos.some((m) => (mejores[m.clave] ?? 0) >= m.dominio);
export const marca = (m: Modo, v: number | undefined): string => (v === undefined ? '' : m.total === 100 ? `${v} %` : m.total ? `${v}/${m.total}` : String(v));
/** Value of data-meta (see pinta.ts). */
export const meta = (modos: Modo[]) => modos.map((m) => `${m.clave}=${m.dominio}`).join(' ');

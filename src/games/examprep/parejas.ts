// "Parejas": five pairs to match. Most come from the question generators, so their answers are already checked.
import { pick, shuffle, type Rng } from '@/games/gen';
import { juegosEP } from './gen';
import { mazo } from './tarjetas';

export type Par = { a: string; b: string };
/** Games whose questions share one wording, and what the pairs are. `solo`: only questions that match it. */
const fuentes: Record<number, { id: string; que: string; solo?: RegExp }[]> = {
  1: [{ id: 'factorizar', que: 'Une cada polinomio con su factorización' }, { id: 'potencias', que: 'Une las que valen lo mismo' }, { id: 'desigualdades', que: 'Une cada desigualdad con su solución' }],
  2: [{ id: 'dominio', que: 'Une cada función con su dominio' }, { id: 'cortes', que: 'Une cada función con sus cortes con el eje x', solo: /eje x/ }],
  3: [{ id: 'ceros', que: 'Une cada límite con su valor' }, { id: 'infinito', que: 'Une cada límite con su valor' }],
  4: [{ id: 'potencia', que: 'Une cada función con su derivada' }, { id: 'reglas', que: 'Une cada función con su derivada' }],
  6: [{ id: 'primitivas', que: 'Une cada integral con su resultado' }, { id: 'sustitucion', que: 'Une cada integral con su resultado' }],
  7: [{ id: 'parciales', que: 'Une cada función con su f_{x}', solo: /f_\{x\}/ }],
  8: [{ id: 'determinante', que: 'Une cada determinante con su valor' }, { id: 'inversa', que: 'Une cada matriz con su inversa' }],
};
export const PARES = 5;
/** One board. `k` alternates between the sources of the tema; temas with rules to learn use the formula cards as well. */
export function tablero(t: number, k: number, r: Rng): { que: string; pares: Par[] } {
  const fs = fuentes[t] ?? [], usaCartas = fs.length === 0 || (fs.length === 1 && k % 2 === 1);
  if (usaCartas) {
    const pares: Par[] = [];
    for (const c of shuffle(r, mazo(t))) if (pares.length < PARES && c.dorso.length < 60 && !pares.some((p) => p.b === c.dorso)) pares.push({ a: c.frente, b: c.dorso });
    return { que: 'Une cada tarjeta con la suya', pares };
  }
  const f = fs[k % fs.length], j = juegosEP.find((x) => x.id === f.id)!, pares: Par[] = [];
  for (let g = 0; pares.length < PARES && g < 500; g++) {
    const q = j.gen(r); if (f.solo && !f.solo.test(q.pregunta)) continue;
    const p = { a: q.enunciado.replace(/^f\(x, y\) = |^[fA](\(x\))? = /, ''), b: q.opciones[q.ok] };
    if (p.a.length > 60 || pares.some((x) => x.a === p.a || x.b === p.b)) continue;
    pares.push(p);
  }
  return { que: f.que, pares };
}
/** Both columns shuffled, never with every pair face to face. */
export function baraja(pares: Par[], r: Rng): { a: number[]; b: number[] } {
  const ids = pares.map((_, i) => i), a = shuffle(r, ids); let b = shuffle(r, ids);
  for (let g = 0; g < 20 && b.every((v, i) => v === a[i]); g++) b = shuffle(r, ids);
  return { a, b };
}
export const temaAlAzar = (r: Rng) => pick(r, [1, 2, 3, 4, 5, 6, 7, 8]);

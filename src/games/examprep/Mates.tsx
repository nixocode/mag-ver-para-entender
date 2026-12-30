import type { ReactNode } from 'react';
import '@/lib/formulas.css';
import { SignoRaiz } from '@/lib/SignoRaiz';
import { resuelta } from './huecos';

/** Draws the small maths markup of the Exam prep texts as real elements (no HTML strings):
    [[a//b]] fraction · ^{…} _{…} · **bold** · √(…) · §k = 1;5§ sum · ‖1,2;3,4‖ matrix (det ‖…‖ with straight bars) · ⟦3⟧ answer box, drawn by `hueco` (box number, has its own sign), or filled in without it. */
export function Mates({ s, hueco }: { s: string; hueco?: Hueco }) {
  const c: Ctx = { hueco, n: 0 }, ls = (hueco ? s : resuelta(s)).split('\n');
  return <>{ls.length === 1 ? nodos(ls[0], c) : ls.map((l, i) => <span key={i} className="mt-linea">{nodos(l, c)}</span>)}</>;
}
/** Where a line must not break: inside an interval, between f′ and (x), before € and %, after an operator ("3x −" and then "5" reads as +5), and around the = of "x = 5". */
export const unido = (t: string) => t.replace(/([([][^()[\]\s]{1,12}), ([^()[\]\s]{1,12}[)\]])/g, '$1,\u00a0$2').replace(/′\(/g, '′\u2060(').replace(/ (?=[€%])/g, '\u00a0')
  .replace(/ ([+−·=<>≤≥≈≠]) (?=\S)/g, ' $1\u00a0').replace(/((?:^|[\s(])[a-zA-Zλ][₀-₉]?(?:′*\u2060?\([^()\s]{1,6}\))?) ([=<>≤≥]\u00a0)/g, '$1\u00a0$2').replace(/^ (=\u00a0−?[\d.,]*\d(?![^\s.,;:?)]))/, '\u00a0$1');
export type Hueco = (i: number, signo: boolean) => ReactNode;
type Ctx = { hueco?: Hueco; n: number };

function cierre(s: string, i: number, abre: string, cierra: string): number { // index of the matching close, from just after the open
  for (let d = 1, j = i; j < s.length; j++) { if (s.startsWith(cierra, j)) { if (--d === 0) return j; } else if (s.startsWith(abre, j)) d++; }
  return s.length;
}

function nodos(s: string, c: Ctx): ReactNode[] {
  const out: ReactNode[] = []; let t = '', i = 0, k = 0;
  const push = (nodo: ReactNode) => { if (t) { out.push(unido(t)); t = ''; } out.push(nodo); };
  while (i < s.length) {
    if (s.startsWith('[[', i)) {
      const j = cierre(s, i + 2, '[[', ']]'), [a, b] = s.slice(i + 2, j).split('//');
      push(<span key={k++} className="mt-fr"><span>{nodos(a, c)}</span><span className="sr-only"> / </span><span>{nodos(b, c)}</span></span>); i = j + 2;
    } else if (s.startsWith('^{', i) || s.startsWith('_{', i)) {
      const j = cierre(s, i + 2, '{', '}'), d = nodos(s.slice(i + 2, j), c);
      push(s[i] === '^' ? <sup key={k++}>{d}</sup> : <sub key={k++}>{d}</sub>); i = j + 1;
    } else if (s.startsWith('**', i)) {
      const j = s.indexOf('**', i + 2); push(<strong key={k++}>{nodos(s.slice(i + 2, j), c)}</strong>); i = j + 2;
    } else if (s.startsWith('√(', i)) {
      const j = cierre(s, i + 2, '(', ')'); push(<span key={k++} className="mt-raiz"><SignoRaiz /><span>{nodos(s.slice(i + 2, j), c)}</span></span>); i = j + 1;
    } else if (s[i] === '§') {
      const j = s.indexOf('§', i + 1), [de, a] = s.slice(i + 1, j).split(';');
      push(<span key={k++} className="mt-suma"><span aria-hidden="true">{a}</span><span className="mt-suma__s"><span aria-hidden="true">Σ</span><span className="sr-only">{`suma desde ${de} hasta ${a} de `}</span></span><span aria-hidden="true">{de}</span></span>); i = j + 1;
    } else if (s[i] === '‖' || s.startsWith('det ‖', i)) {
      const det = s[i] !== '‖', ini = i + (det ? 5 : 1), j = s.indexOf('‖', ini), filas = s.slice(ini, j).split(';').map((f) => f.split(/,(?![^⟦]*⟧)/)); // the comma of ⟦0,6⟧ is not a separator
      push(<span key={k++} className={`mt-mat${det ? ' mt-mat--det' : ''}`} role={s.slice(ini, j).includes('⟦') ? 'group' : 'img'} aria-label={`${det ? 'determinante' : 'matriz'}: ${filas.map((f) => f.join(', ')).join('; ').replace(/\[\[(.+?)\/\/(.+?)\]\]/g, '$1/$2').replace(/⟦[^⟧]*⟧/g, 'hueco')}`} style={{ gridTemplateColumns: `repeat(${filas[0].length}, auto)` }}>{filas.flat().map((v, q) => <span key={q}>{nodos(v, c)}</span>)}</span>); i = j + 1;
    } else if (s[i] === '⟦') {
      const j = s.indexOf('⟧', i); push(<span key={k++} className="mt-hueco">{c.hueco!(c.n++, s[i + 1] === '±')}</span>); i = j + 1;
    } else t += s[i++];
  }
  if (t) out.push(unido(t));
  return out;
}

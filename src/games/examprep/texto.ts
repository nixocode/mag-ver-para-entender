// Text helpers shared by every Exam prep generator. They write the small markup that Mates.tsx draws.
import { int, type Rng } from '@/games/gen';

export const n = (v: number) => (v < 0 ? '−' : '') + String(+Math.abs(v).toFixed(4)).replace('.', ',');
export const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
export const nz = (r: Rng, a: number, b: number) => { let v = 0; while (v === 0) v = int(r, a, b); return v; };
export const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));
export const fr = (a: number, b: number) => { const g = mcd(a, b) || 1, s = b < 0 ? -1 : 1, p = (s * a) / g, q = (s * b) / g; return q === 1 ? n(p) : `${p < 0 ? '−' : ''}[[${Math.abs(p)}//${q}]]`; };
export const pot = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : `${v}^{${n(e)}}`);
/** Joins signed terms: [[coefficient, "x^{2}"], …] → "3x^{2} − x + 5". */
export function suma(ts: [number, string][]): string {
  let s = '';
  for (const [a, v] of ts) {
    if (a === 0) continue;
    const c = Math.abs(a) === 1 && v ? '' : n(Math.abs(a));
    s += s === '' ? `${a < 0 ? '−' : ''}${c}${v}` : ` ${a < 0 ? '−' : '+'} ${c}${v}`;
  }
  return s || '0';
}
export const poly = (ts: [number, number][], v = 'x') => suma(ts.map(([a, e]) => [a, pot(v, e)]));
export const mono = (a: number, e: number, v = 'x') => poly([[a, e]], v);
/** The factor (x − raíz). */
export const fac = (raiz: number) => `(${poly([[1, 1], [-raiz, 0]])})`;
export const facs = (a: number, b: number) => [a, b].sort((u, v) => u - v).map(fac).join('');
export const mat = (M: number[][]) => `‖${M.map((f) => f.map(n).join(',')).join(';')}‖`;

// ── intervals ──
export type Op = '<' | '≤' | '>' | '≥';
export const gira: Record<Op, Op> = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' };
export const semi = (op: Op, k: number) => ({ '<': `(−∞, ${n(k)})`, '≤': `(−∞, ${n(k)}]`, '>': `(${n(k)}, +∞)`, '≥': `[${n(k)}, +∞)` })[op];
export const fuera = (lo: number, hi: number, c: boolean) => `(−∞, ${n(lo)}${c ? ']' : ')'} ∪ ${c ? '[' : '('}${n(hi)}, +∞)`;
export const entre = (lo: number, hi: number, c: boolean) => `${c ? '[' : '('}${n(lo)}, ${n(hi)}${c ? ']' : ')'}`;

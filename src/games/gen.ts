// Round generators for the visual games (/juegos/). Pure functions of a random source, so the unit tests can
// replay them and check every answer the games show (tests/unit/juegos.test.ts).
export type Rng = () => number;
export type Fn = (x: number) => number;
export const pick = <T,>(r: Rng, xs: readonly T[]): T => xs[Math.floor(r() * xs.length)];
export const int = (r: Rng, a: number, b: number) => a + Math.floor(r() * (b - a + 1));
export function shuffle<T>(r: Rng, xs: T[]): T[] { const a = [...xs]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
/** Small seeded generator (mulberry32) for tests and reproducible rounds. */
export function seeded(seed: number): Rng { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const sgn = (v: number) => (v < 0 ? '−' : '+');
/** c[i] is the coefficient of xⁱ. */
export function polyTex(c: number[]): string {
  const sup = ['', '', '²', '³', '⁴'];
  const t = c.map((v, i) => [v, i] as const).reverse().filter(([v]) => Math.abs(v) > 1e-12)
    .map(([v, i], j) => `${j === 0 ? (v < 0 ? '−' : '') : ` ${sgn(v)} `}${Math.abs(v) === 1 && i > 0 ? '' : String(+Math.abs(v).toFixed(3))}${i === 0 ? '' : i === 1 ? 'x' : `x${sup[i]}`}`).join('');
  return t || '0';
}
const coef = (v: number, first = false) => `${first ? (v < 0 ? '−' : '') : ` ${sgn(v)} `}${Math.abs(v) === 1 ? '' : Math.abs(v)}`;

// ── 1 · ¿Cuál es su derivada? ────────────────────────────────────────────────────────
// f is a cubic or quartic with integer roots; the options are f′, −f′ and f″ (or f′ shifted), shuffled.
export type DerivRound = { f: Fn; tex: string; opciones: { g: Fn; correcta: boolean; tipo: 'derivada' | 'opuesta' | 'segunda' | 'desplazada' }[]; x: [number, number] };
export function rondaDerivada(r: Rng): DerivRound {
  const grado = pick(r, [2, 3, 3, 4] as const);
  const roots = shuffle(r, [-3, -2, -1, 0, 1, 2, 3]).slice(0, grado).sort((a, b) => a - b);
  const k = pick(r, [1, -1]) * (grado === 4 ? 0.25 : grado === 3 ? 0.5 : 1);
  // expand k·Π(x − rᵢ) into coefficients c[0..grado]
  let c = [1];
  for (const ri of roots) { const n = new Array(c.length + 1).fill(0); c.forEach((v, i) => { n[i + 1] += v; n[i] -= v * ri; }); c = n; }
  c = c.map((v) => v * k);
  const ev = (cs: number[]) => (x: number) => cs.reduce((s, v, i) => s + v * x ** i, 0);
  const d = (cs: number[]) => cs.slice(1).map((v, i) => v * (i + 1));
  const f = ev(c), f1 = ev(d(c)), f2 = ev(d(d(c)));
  const tex = 'f(x) = ' + polyTex(c);
  const third = grado === 2 ? { g: (x: number) => f1(x - 1.5), tipo: 'desplazada' as const } : { g: f2, tipo: 'segunda' as const };
  const opciones = shuffle(r, [{ g: f1, correcta: true, tipo: 'derivada' as const }, { g: (x: number) => -f1(x), correcta: false, tipo: 'opuesta' as const }, { ...third, correcta: false }]);
  return { f, tex, opciones, x: [-4, 4] };
}

// ── 2 · Máximo, mínimo o ninguno ─────────────────────────────────────────────────────
export type Tipo = 'max' | 'min' | 'ninguno' | 'silla';
export type ExtRound =
  | { dim: 1; f: Fn; c: number; tipo: Tipo; tex: string; f1: Fn; f2: Fn }
  | { dim: 2; f: (x: number, y: number) => number; tipo: Tipo; tex: string; A: number; B: number; C: number; D: number };
export function rondaExtremo(r: Rng): ExtRound {
  if (r() < 0.5) {
    const c = int(r, -2, 2), d = int(r, -1, 2), a = pick(r, [1, -1]) * pick(r, [0.5, 1]);
    const n = pick(r, [2, 2, 3, 4]);
    const f: Fn = (x) => a * (x - c) ** n + d;
    const f1: Fn = (x) => a * n * (x - c) ** (n - 1), f2: Fn = (x) => a * n * (n - 1) * (x - c) ** (n - 2);
    const tipo: Tipo = n === 3 ? 'ninguno' : a > 0 ? 'min' : 'max';
    const sh = c === 0 ? 'x' : `(x ${c > 0 ? '−' : '+'} ${Math.abs(c)})`;
    const tex = `f(x) = ${a < 0 ? '−' : ''}${Math.abs(a) === 1 ? '' : Math.abs(a)}${sh}${['', '', '²', '³', '⁴'][n]}${d === 0 ? '' : ` ${d < 0 ? '−' : '+'} ${Math.abs(d)}`}`;
    return { dim: 1, f, c, tipo, tex, f1, f2 };
  }
  // f = A x² + B xy + C y² : at (0,0) D = 4AC − B²
  const A = pick(r, [-2, -1, 1, 2]), C = pick(r, [-2, -1, 1, 2]), B = pick(r, [0, 0, -1, 1]);
  const D = 4 * A * C - B * B;
  const tipo: Tipo = D < 0 ? 'silla' : A > 0 ? 'min' : 'max';
  const tex = `f(x, y) = ${coef(A, true)}x²${B === 0 ? '' : `${coef(B)}xy`}${coef(C)}y²`;
  return { dim: 2, f: (x, y) => A * x * x + B * x * y + C * y * y, tipo, tex, A, B, C, D };
}

// ── 3 · Límite a ojo ─────────────────────────────────────────────────────────────────
export type LimTipo = 'continua' | 'agujero' | 'salto' | 'asintota';
export type LimRound = { tipo: LimTipo; a: number; izq: Fn; der: Fn; fa: number | null; lado: 'ambos' | 'izq' | 'der'; respuesta: string; opciones: string[]; asin?: { si: number; sd: number } };
export const fmtN = (v: number) => (Number.isInteger(v) ? String(v) : String(+v.toFixed(2))).replace('-', '−');
export function rondaLimite(r: Rng): LimRound {
  const a = int(r, -2, 2), tipo = pick(r, ['continua', 'agujero', 'salto', 'asintota'] as const);
  const m = pick(r, [-1, -0.5, 0.5, 1]), L = int(r, -2, 3);
  const lado = tipo === 'salto' || tipo === 'asintota' ? pick(r, ['ambos', 'izq', 'der'] as const) : 'ambos';
  let izq: Fn, der: Fn, fa: number | null = null, respuesta: string, cands: string[];
  if (tipo === 'continua') { izq = der = (x) => L + m * (x - a); fa = L; respuesta = fmtN(L); cands = [fmtN(L + 1), 'No existe', '+∞']; }
  else if (tipo === 'agujero') { izq = der = (x) => L + m * (x - a); fa = pick(r, [null, L + 2, L - 2]); respuesta = fmtN(L); cands = fa === null ? [fmtN(L + 1), 'No existe', '+∞'] : [fmtN(fa), 'No existe', fmtN(L - 1)]; }
  else if (tipo === 'salto') {
    const R = L + pick(r, [-3, -2, 2, 3]); izq = (x) => L + m * (x - a); der = (x) => R + m * (x - a); fa = pick(r, [L, R]);
    respuesta = lado === 'ambos' ? 'No existe' : lado === 'izq' ? fmtN(L) : fmtN(R);
    cands = lado === 'ambos' ? [fmtN(L), fmtN(R), '+∞'] : [lado === 'izq' ? fmtN(R) : fmtN(L), 'No existe', '+∞'];
  } else {
    const si = pick(r, [1, -1]), sd = pick(r, [1, -1]);
    izq = (x) => si / Math.abs(x - a); der = (x) => sd / Math.abs(x - a);
    const inf = (s: number) => (s > 0 ? '+∞' : '−∞');
    respuesta = lado === 'izq' ? inf(si) : lado === 'der' ? inf(sd) : si === sd ? inf(si) : 'No existe';
    cands = ['+∞', '−∞', 'No existe', '0'].filter((x) => x !== respuesta);
    const opciones = shuffle(r, [respuesta, ...cands.slice(0, 3)]);
    return { tipo, a, izq, der, fa: null, lado, respuesta, opciones, asin: { si, sd } };
  }
  const opciones = shuffle(r, [respuesta, ...[...new Set(cands)].filter((x) => x !== respuesta).slice(0, 3)]);
  return { tipo, a, izq, der, fa, lado, respuesta, opciones };
}

// ── 4 · Estima el área ───────────────────────────────────────────────────────────────
// f(x) = p + q·x + s·x² positive on [a, b]; exact area by the antiderivative.
export type AreaRound = { f: Fn; a: number; b: number; exacta: number; tex: string; ymax: number };
export function rondaArea(r: Rng): AreaRound {
  for (;;) {
    const a = int(r, 0, 2), b = a + int(r, 2, 4);
    const s = pick(r, [-0.5, -0.25, 0.25, 0.5]), q = int(r, -2, 2), p = int(r, 1, 6);
    const f: Fn = (x) => p + q * x + s * x * x;
    let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 100; i++) { const v = f(a + ((b - a) * i) / 100); lo = Math.min(lo, v); hi = Math.max(hi, v); }
    if (lo < 0.5 || hi > 9) continue;
    const F = (x: number) => p * x + (q * x * x) / 2 + (s * x ** 3) / 3;
    return { f, a, b, exacta: F(b) - F(a), tex: 'f(x) = ' + polyTex([p, q, s]), ymax: Math.ceil(hi) + 1 };
  }
}
export const puntosArea = (guess: number, exacta: number) => Math.max(0, Math.round(100 * (1 - Math.abs(guess - exacta) / exacta / 0.3)));

// ── 5 · Equilibra el mercado ─────────────────────────────────────────────────────────
// Demand p = a − b·q, supply p = c + d·q + t. Equilibrium q* = (a − c − t)/(b + d).
export type MercadoRound = { a: number; b: number; c: number; d: number; t: number; evento: string; pEq: number; qEq: number };
export function rondaMercado(r: Rng): MercadoRound {
  const a = int(r, 8, 14) * 10, b = pick(r, [0.5, 1, 2]), c = int(r, 1, 4) * 10, d = pick(r, [0.5, 1, 1.5]);
  const ev = pick(r, ['base', 'impuesto', 'demanda', 'costes'] as const);
  const t = ev === 'impuesto' ? int(r, 1, 3) * 5 : 0;
  const aa = ev === 'demanda' ? a + 20 : a, cc = ev === 'costes' ? c + 10 : c;
  const evento = { base: 'Mercado sin cambios.', impuesto: `Se pone un impuesto de ${t} € por unidad al productor.`, demanda: 'Sube la demanda: los consumidores pagarían 20 € más por cada cantidad.', costes: 'Suben los costes: la oferta pide 10 € más por cada cantidad.' }[ev];
  const qEq = (aa - cc - t) / (b + d), pEq = aa - b * qEq;
  return { a: aa, b, c: cc, d, t, evento, pEq, qEq };
}
export const qDemanda = (m: MercadoRound, p: number) => Math.max(0, (m.a - p) / m.b);
export const qOferta = (m: MercadoRound, p: number) => Math.max(0, (p - m.c - m.t) / m.d);
export const puntosMercado = (p: number, m: MercadoRound) => (Math.abs(p - m.pEq) <= 0.5 ? 100 : Math.max(0, Math.round(100 - 10 * Math.abs(p - m.pEq))));

// ── 6 · Gauss en pocas jugadas ───────────────────────────────────────────────────────
export class Q {
  readonly n: number; readonly d: number;
  constructor(n: number, d = 1) { if (d === 0) throw new Error('división entre 0'); const g = gcd(Math.abs(n), Math.abs(d)) || 1; const s = d < 0 ? -1 : 1; this.n = (s * n) / g; this.d = (s * d) / g; }
  add(o: Q) { return new Q(this.n * o.d + o.n * this.d, this.d * o.d); }
  mul(o: Q) { return new Q(this.n * o.n, this.d * o.d); }
  neg() { return new Q(-this.n, this.d); }
  inv() { return new Q(this.d, this.n); }
  isZero() { return this.n === 0; }
  eq(v: number) { return this.n === v * this.d; }
  toString() { const s = this.d === 1 ? String(Math.abs(this.n)) : `${Math.abs(this.n)}/${this.d}`; return (this.n < 0 ? '−' : '') + s; }
  static parse(s: string): Q | null {
    const t = s.trim().replace('−', '-').replace(',', '.');
    let m = t.match(/^(-?\d+)\s*\/\s*(\d+)$/); if (m) return +m[2] === 0 ? null : new Q(+m[1], +m[2]);
    m = t.match(/^-?\d+(\.\d+)?$/); if (!m) return null;
    const dec = (t.split('.')[1] ?? '').length; return new Q(Math.round(+t * 10 ** dec), 10 ** dec);
  }
}
function gcd(a: number, b: number): number { return b ? gcd(b, a % b) : a; }
export type Mat = Q[][];
export type GaussRound = { M: Mat; sol: number[]; par: number };
export function rondaGauss(r: Rng, n: 2 | 3 = 2): GaussRound {
  for (;;) {
    const A = Array.from({ length: n }, () => Array.from({ length: n }, () => int(r, -3, 4)));
    if (A[0][0] === 0) continue;
    const det = n === 2 ? A[0][0] * A[1][1] - A[0][1] * A[1][0] : A[0][0] * (A[1][1] * A[2][2] - A[1][2] * A[2][1]) - A[0][1] * (A[1][0] * A[2][2] - A[1][2] * A[2][0]) + A[0][2] * (A[1][0] * A[2][1] - A[1][1] * A[2][0]);
    if (det === 0 || Math.abs(det) > 6) continue;
    const sol = Array.from({ length: n }, () => int(r, -3, 4));
    const b = A.map((row) => row.reduce((s, v, j) => s + v * sol[j], 0));
    return { M: A.map((row, i) => [...row, b[i]].map((v) => new Q(v))), sol, par: n === 2 ? 4 : 9 };
  }
}
export const intercambia = (M: Mat, i: number, j: number): Mat => M.map((row, k) => (k === i ? M[j] : k === j ? M[i] : row));
export const escala = (M: Mat, i: number, k: Q): Mat => { if (k.isZero()) throw new Error('k no puede ser 0'); return M.map((row, r) => (r === i ? row.map((v) => v.mul(k)) : row)); };
export const suma = (M: Mat, i: number, j: number, k: Q): Mat => M.map((row, r) => (r === i ? row.map((v, c) => v.add(M[j][c].mul(k))) : row));
export const esIdentidad = (M: Mat) => M.every((row, i) => row.slice(0, M.length).every((v, j) => v.eq(i === j ? 1 : 0)));
export const estrellas = (jugadas: number, par: number) => (jugadas <= par ? 3 : jugadas <= par + 3 ? 2 : 1);

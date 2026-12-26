// Every Exam prep question is solved again here from its text, with maths independent of the generators.
import { describe, expect, it } from 'vitest';
import { create, all } from 'mathjs';
import { normalizeExpr } from '@/lib/check';
import { seeded } from '@/games/gen';
import { juegosEP, partida, RONDAS, deTema, type Pregunta } from '@/games/examprep/gen';

const math = create(all, {});
const N = 400;
type Scope = Record<string, number>;

/** Markup → mathjs source. */
function js(s: string): string {
  let t = s.replace(/\*\*/g, '').replace(/ \+ C$/, '').replace(/(\d),(\d)/g, '$1.$2').replace(/ : /g, ' / ');
  for (let k = 0; k < 4; k++) t = t.replace(/\[\[((?:(?!\[\[|\/\/|\]\]).)+)\/\/((?:(?!\[\[|\]\]).)+)\]\]/g, '(($1)/($2))');
  t = t.replace(/\^\{([^}]*)\}/g, '^($1)').replace(/(?:ln)\|([^|]+)\|/g, ' log(abs($1))').replace(/\|([^|]+)\|/g, 'abs($1)').replace(/(\d|\))ln\(/g, '$1 ln(').replace(/(\d|\))√/g, '$1*√').replace(/√\(/g, 'sqrt(').replace(/ln\(/g, 'log(').replace(/(\d)sqrt/g, '$1*sqrt').replace(/(\d)\s*log/g, '$1*log').replace(/xy/g, 'x*y').replace(/([xy])(?=[xye])/g, '$1*').replace(/(\)|\d)(?=[ye])/g, '$1*');
  t = t.replace(/(\^\([^)]*\))(?=[a-z(])/g, '$1*');
  return normalizeExpr(t);
}
const cache = new Map<string, { evaluate: (s: Scope) => unknown }>();
const ev = (s: string, sc: Scope = {}): number => { let c = cache.get(s); if (!c) { c = math.compile(js(s)); cache.set(s, c); } const v = c.evaluate({ ...sc }); return typeof v === 'number' ? v : NaN; };
const num = (s: string) => ev(s.replace(/ €| unidades/g, ''));
const XS = [0.37, 1.23, 2.71, 3.9, -0.61, -1.77, -3.3, 5.1];
const same = (a: number, b: number, tol = 1e-6) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(a), Math.abs(b));
const equiv = (a: string, b: string, vs = ['x']) => { let used = 0; for (let i = 0; i < XS.length; i++) { const sc = Object.fromEntries(vs.map((v, j) => [v, XS[(i + 3 * j) % XS.length]])); const u = ev(a, sc), w = ev(b, sc); if (!Number.isFinite(u) || !Number.isFinite(w)) { if (Number.isFinite(u) !== Number.isFinite(w)) return false; continue; } used++; if (!same(u, w)) return false; } return used >= 3; };
const deriv = (s: string, x: number, sc: Scope = {}, v = 'x') => { const h = 1e-5; return (ev(s, { ...sc, [v]: x + h }) - ev(s, { ...sc, [v]: x - h })) / (2 * h); };
const dcheck = (F: string, f: string) => { let used = 0; for (const x of [0.7, 1.3, 2.2, 3.4]) { const a = deriv(F, x), b = ev(f, { x }); if (!Number.isFinite(a) || !Number.isFinite(b)) continue; used++; if (!same(a, b, 1e-4)) return false; } return used >= 2; };
const rhs = (s: string) => s.replace(/^[^=]+= /, '');
const simpson = (f: (x: number) => number, a: number, b: number) => { const k = 400, h = (b - a) / k; let S = f(a) + f(b); for (let i = 1; i < k; i++) S += (i % 2 ? 4 : 2) * f(a + i * h); return (S * h) / 3; };
/** Is x inside "(−∞, 2] ∪ (5, +∞)"? */
function dentro(iv: string, x: number): boolean {
  return iv.split(' ∪ ').some((p) => { const m = p.match(/^([[(])(.+), (.+)([\])])$/)!; const v = (t: string) => (t === '−∞' ? -Infinity : t === '+∞' ? Infinity : num(t)); const a = v(m[2]), b = v(m[3]); return (m[1] === '[' ? x >= a : x > a) && (m[4] === ']' ? x <= b : x < b); });
}
const GRID = Array.from({ length: 161 }, (_, i) => (i - 80) / 4);
const nums = (s: string) => [...s.matchAll(/[−-]?\d+(?:,\d+)?/g)].map((m) => Number(m[0].replace('−', '-').replace(',', '.')));
const mats = (s: string) => [...s.matchAll(/‖([^‖]+)‖/g)].map((m) => m[1].split(';').map((f) => f.split(',').map((v) => Number(v.replace('−', '-')))));
const xs = (s: string) => [...s.matchAll(/x = (\[\[.*?\]\]|−\[\[.*?\]\]|[−\d,]+)/g)].map((m) => num(m[1]));

/** One checker per game: is option `o` a right answer to `q`? */
const ok: Record<string, (q: Pregunta, o: string) => boolean> = {
  signos: (q, o) => equiv(q.enunciado.replace(/^−(\d)\^\{2\}/, '0 − $1^{2}'), o),
  fracciones: (q, o) => equiv(q.enunciado, o),
  potencias: (q, o) => [0.7, 1.9, 3.3].every((x) => same(ev(q.enunciado, { x }), ev(o, { x }))),
  factorizar: (q, o) => equiv(q.enunciado, o),
  ecuaciones: (q, o) => {
    const [l, r] = q.enunciado.split(' = '), g = (x: number) => ev(l, { x }) - ev(r, { x }), c = g(0), a = (g(1) + g(-1)) / 2 - c, b = (g(1) - g(-1)) / 2;
    const real = same(a, 0) ? [-c / b] : b * b - 4 * a * c < -1e-9 ? [] : [(-b - Math.sqrt(b * b - 4 * a * c)) / (2 * a), (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a)];
    const got = xs(o).sort((u, v) => u - v); real.sort((u, v) => u - v);
    return got.length === real.length && got.every((v, i) => same(v, real[i]));
  },
  desigualdades: (q, o) => GRID.every((x) => { const m = q.enunciado.match(/^(.+) ([<≤>≥]) (.+)$/)!, l = ev(m[1], { x }), r = ev(m[3]); return dentro(o, x) === ({ '<': l < r, '≤': l <= r, '>': l > r, '≥': l >= r } as Record<string, boolean>)[m[2]]; }),
  sumatorias: (q, o) => { const m = q.enunciado.match(/^§k = (\d+);(\d+)§ (.+)$/)!; let S = 0; for (let k = +m[1]; k <= +m[2]; k++) S += ev(m[3].replace(/k/g, 'x'), { x: k }); return num(o) === S; },
  beneficio: (q, o) => { const [p, v, F] = nums(q.enunciado), T = q.pregunta.includes('al menos') ? nums(q.pregunta)[0] : 0, B = (k: number) => p * k - (v * k + F), k = nums(o)[0]; return B(k) >= T && B(k - 1) < T; },
  dominio: (q, o) => GRID.every((x) => dentro(o, x) === Number.isFinite(ev(rhs(q.enunciado), { x }))),
  simetria: (q, o) => { const f = rhs(q.enunciado), v = (s: number) => XS.every((x) => same(ev(f, { x: -x }), s * ev(f, { x }))); return o === (v(1) ? 'Par (eje y)' : v(-1) ? 'Impar (origen)' : 'Sin simetría'); },
  cortes: (q, o) => {
    const f = rhs(q.enunciado), pts = [...o.matchAll(/\(([−\d]+), ([−\d]+)\)/g)].map((m) => [num(m[1]), num(m[2])]);
    if (q.pregunta.includes('eje y')) return pts.length === 1 && pts[0][0] === 0 && same(pts[0][1], ev(f, { x: 0 }));
    const zeros = Array.from({ length: 101 }, (_, i) => i - 50).filter((x) => same(ev(f, { x }), 0)); return pts.length === zeros.length && pts.every(([x, y]) => y === 0 && zeros.includes(x));
  },
  ceros: (q, o) => { const m = q.enunciado.match(/^lím_\{x→([−\d]+)\} (.+)$/)!, a = num(m[1]), L = (ev(m[2], { x: a + 1e-4 }) + ev(m[2], { x: a - 1e-4 })) / 2; return o !== 'No existe' && same(num(o), L, 1e-4); },
  infinito: (q, o) => { const L = ev(q.enunciado.replace(/^lím_\{[^}]*\} /, ''), { x: 1e9 }); return o === '+∞' ? L > 1e6 : o === '−∞' ? L < -1e6 : same(num(o), L, 1e-6); },
  continuidad: (q, o) => {
    const a = num((q.pregunta + q.enunciado).match(/x = ([−\d]+)/)![1]), e = 1e-7, ls = q.enunciado.split('\n').map((l) => l.replace(/^f\(x\) = /, '').split(' si ')[0]);
    const k = o.startsWith('k = ') ? num(o.slice(4)) : 0, iz = ev(ls[0], { x: a - e, k }), de = ev(ls[ls.length - 1], { x: a + e, k }), fa = ev(ls[ls.length - 1], { x: a, k });
    if (o.startsWith('k = ')) return same(iz, de, 1e-4);
    const tipo = Math.abs(iz) > 1e5 || Math.abs(de) > 1e5 ? 'Discontinuidad infinita' : !same(iz, de, 1e-4) ? 'Discontinuidad de salto' : Number.isFinite(fa) && same(fa, de, 1e-4) ? 'Continua' : 'Discontinuidad evitable'; return o === tipo;
  },
  potencia: (q, o) => dcheck(rhs(q.enunciado), o),
  reglas: (q, o) => dcheck(rhs(q.enunciado), o),
  tangente: (q, o) => { const f = rhs(q.enunciado), a = num(q.pregunta.match(/x = ([−\d]+)/)![1]), t = rhs(o); return same(ev(f, { x: a }), ev(t, { x: a })) && same(deriv(f, a), deriv(t, a), 1e-4); },
  marginal: (q, o) => { const a = Number(q.pregunta.match(/q = (\d+)/)![1]), f = q.enunciado.startsWith('p') ? `x(${rhs(q.enunciado).replace(/q/g, 'x')})` : rhs(q.enunciado).replace(/q/g, 'x'); return same(deriv(f, a), num(o), 1e-3); },
  estudio: (q, o) => {
    const f = rhs(q.enunciado), d = (x: number) => { const h = 1e-3; return (ev(f, { x: x + h }) - ev(f, { x: x - h })) / (2 * h); };
    if (q.pregunta.includes('crece')) { const s = q.pregunta.includes('decrece') ? -1 : 1; return GRID.every((x) => Math.abs(d(x)) < 1e-3 || dentro(o, x) === d(x) * s > 0); }
    const x = num(o.slice(4)), l = d(x - 0.2), r = d(x + 0.2); if (q.pregunta.includes('inflexión')) { const s = (u: number) => d(u + 0.1) - d(u - 0.1); return s(x - 0.3) * s(x + 0.3) < 0; }
    return q.pregunta.includes('máximo') ? l > 0 && r < 0 : l < 0 && r > 0;
  },
  monopolista: (q, o) => {
    const p = q.enunciado.match(/p = ([^*]+)\*\*/)![1].replace(/q/g, 'x'), c = (q.enunciado.match(/c\(q\) = ([^*]+)\*\*/)?.[1] ?? '0').replace(/q/g, 'x'), B = (x: number) => ev(p, { x }) * x - ev(c, { x });
    let best = 0; for (let x = 0; x <= 400; x += 0.5) if (B(x) > B(best)) best = x; const v = num(o.slice(4)); return o[0] === 'q' ? v === best : o[0] === 'p' ? same(v, ev(p, { x: best })) : same(v, B(best));
  },
  primitivas: (q, o) => dcheck(o, q.enunciado.replace(/^∫ /, '').replace(/ dx$/, '')),
  sustitucion: (q, o) => dcheck(o, q.enunciado.replace(/^∫ /, '').replace(/ dx$/, '')),
  definida: (q, o) => {
    if (q.enunciado.startsWith('y')) { const f = rhs(q.enunciado), k = nums(f.replace(/\^\{2\}/g, '')).find((v) => Math.abs(v) > 1)!; return same(num(o), Math.abs(simpson((x) => ev(f, { x }), 0, Math.abs(k))), 1e-6); }
    const m = q.enunciado.match(/^∫_\{(\d+)\}\^\{(\d+)\} \((.+)\) dx$/)!; return same(num(o), simpson((x) => ev(m[3], { x }), +m[1], +m[2]), 1e-6);
  },
  coste: (q, o) => { const f = q.enunciado.match(/c′\(q\) = ([^*]+)\*\*/)![1].replace(/q/g, 'x'), F = Number(q.enunciado.match(/fijo \*\*(\d+)/)![1]), c = (x: number) => simpson((t) => ev(f, { x: t }), 0, x) + F; const m = q.pregunta.match(/producir (\d+)/); return m ? same(num(o), c(+m[1])) : [0, 3, 11].every((x) => same(ev(o.replace(/q/g, 'x'), { x }), c(x))); },
  excedentes: (q, o) => { const [d, s] = [...q.enunciado.matchAll(/p = ([^*]+)\*\*/g)].map((m) => m[1].replace(/q/g, 'x')); let x = 0; while (ev(d, { x }) > ev(s, { x })) x++; const p = ev(d, { x }); if (o.startsWith('q')) { const m = o.match(/q₀ = (\d+), p₀ = (\d+)/)!; return +m[1] === x && +m[2] === p; } return same(num(o), simpson((t) => (q.pregunta.includes('consumidores') ? ev(d, { x: t }) - p : p - ev(s, { x: t })), 0, x)); },
  parciales: (q, o) => { const f = rhs(q.enunciado), v = q.pregunta.includes('{x}') ? 'x' : 'y'; return [[1.3, 0.7], [0.6, 2.1], [2.2, 1.4]].every(([x, y]) => same(deriv(f, v === 'x' ? x : y, { x, y }, v), ev(o, { x, y }), 1e-4)); },
  hessiana: (q, o) => { const [A, C, B] = [...q.enunciado.matchAll(/= ([−\d]+)/g)].map((m) => num(m[1])), D = A * C - B * B; return o === (D === 0 ? 'La prueba no decide' : D < 0 ? 'Punto silla' : A > 0 ? 'Mínimo relativo' : 'Máximo relativo'); },
  lagrange: (q, o) => { const m = q.enunciado.match(/(\d+)x \+ (\d+)y = (\d+)/)!, [x, y] = nums(o), [a, b, M] = [+m[1], +m[2], +m[3]]; return a * x + b * y === M && same(y / a, x / b); },
  determinante: (q, o) => same(math.det(mats(q.enunciado)[0]), num(o), 1e-9),
  cramer: (q, o) => { const [x, y] = nums(o); return q.enunciado.split('\n').every((l) => { const [i, d] = l.split(' = '); return same(ev(i, { x, y }), num(d)); }); },
  inversa: (q, o) => { const A = mats(q.enunciado)[0], I = mats(o)[0], P = math.multiply(A, I) as number[][]; return P[0][0] === 1 && P[1][1] === 1 && P[0][1] === 0 && P[1][0] === 0; },
};

describe('Exam prep games', () => {
  it('every tema has games, ids are unique and each game has a checker', () => {
    expect(new Set(juegosEP.map((j) => j.id)).size).toBe(juegosEP.length);
    for (let t = 1; t <= 8; t++) expect(deTema(t).length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(ok).sort()).toEqual(juegosEP.map((j) => j.id).sort());
  });
  for (const j of juegosEP) it(`${j.id}: exactly one right option, and it is the marked one`, () => {
    for (let s = 1; s <= N; s++) {
      const q = j.gen(seeded(s * 7919)), at = `seed ${s}: ${q.enunciado} | ${q.pregunta} | ${q.opciones.join(' ; ')} | ok=${q.opciones[q.ok]}`;
      expect(new Set(q.opciones).size, at).toBe(q.opciones.length);
      expect(q.opciones.length, at).toBeGreaterThanOrEqual(3);
      expect(q.ok, at).toBeGreaterThanOrEqual(0);
      expect(q.pasos.length, at).toBeGreaterThan(0);
      const t = [q.enunciado, q.pregunta, q.regla, ...q.opciones, ...q.pasos].join('\n');
      expect(t, at).not.toMatch(/NaN|undefined|Infinity|-\d|[−+] [−+]|\b1x|−0\b(?!,)/);
      q.opciones.forEach((o, i) => expect(ok[j.id](q, o), `${at} | option ${o}`).toBe(i === q.ok));
    }
  });
  it('a game has 8 different questions; the mix covers all temas; the diagnostic covers the Tema 1 blocks', () => {
    for (let s = 1; s <= 30; s++) {
      for (const j of juegosEP) { const p = partida(j.id, seeded(s)); expect(p).toHaveLength(RONDAS); }
      expect(new Set(partida('mezcla', seeded(s)).map((x) => x.juego.tema)).size).toBe(8);
      expect(partida('diagnostico', seeded(s)).map((x) => x.juego.id)).toEqual(deTema(1).map((j) => j.id));
    }
  });
});

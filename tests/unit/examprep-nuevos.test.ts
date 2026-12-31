// The step-by-step exercises, the worked solutions with a mistake, the pairs and the formula cards, solved again from their text.
import { describe, expect, it } from 'vitest';
import { seeded } from '@/games/gen';
import { corrige, resuelta, valoresDe } from '@/games/examprep/huecos';
import { guiados, type Guiado } from '@/games/examprep/pasos';
import { previas, resueltos, type Resuelto } from '@/games/examprep/resueltos';
import { baraja, PARES, tablero } from '@/games/examprep/parejas';
import { cartas, mazo } from '@/games/examprep/tarjetas';
import { juegosEP } from '@/games/examprep/gen';
import { deriv, equiv, ev, mats, nums, num, ok, rhs, same, simpson, dentro, GRID, math } from './ep-util';

const N = 300;
const RARO = /NaN|undefined|Infinity|null|[^\d]-\d|[−+] [−+]|(?<![\d,])−0\b(?!,)/;
const f0 = (e: string) => rhs(e.split('\n')[0]);
const q2x = (s: string) => s.replace(/q/g, 'x');
const negritas = (s: string) => [...s.matchAll(/\*\*([^*]+)\*\*/g)].map((m) => m[1]);
const coefs = (f: string) => { const g = (x: number) => ev(f, { x }), c = g(0), a = (g(1) + g(-1)) / 2 - c; return [a, (g(1) - g(-1)) / 2, c]; };
const abc = (V: number[], i: number) => (x: number) => V[i] * x * x + V[i + 1] * x + V[i + 2];
const fxy = (f: string, x: number, y: number) => ev(f, { x, y });
const casi = (a: number, b: number) => same(a, b, 1e-4);
const XS = [0.7, 1.6, 2.9, -1.3];
const M = (e: string) => mats(e)[0];
const sist = (e: string) => e.split('\n').map((l) => { const [i, d] = l.split(' = '), z = (v: object) => { let t = i; for (const [k, w] of Object.entries(v)) t = t.replace(new RegExp(k, 'g'), `(${w})`); return Number(math.evaluate(t.replace(/−/g, '-').replace(/(\d)\(/g, '$1*('))); }; const c0 = z({ x: 0, y: 0, z: 0 }); return { A: [z({ x: 1, y: 0, z: 0 }) - c0, z({ x: 0, y: 1, z: 0 }) - c0, z({ x: 0, y: 0, z: 1 }) - c0], b: num(d) }; });

/** One checker per exercise. V: every box in order. C: the chosen verdicts. */
const bien: Record<string, (e: string, V: number[], C: string[], g: Guiado) => boolean> = {
  cuadratica: (e, V) => { const [a, b, c] = coefs(e.split(' = ')[0]); return V[0] === a && V[1] === b && V[2] === c && V[3] === b * b - 4 * a * c && V[4] ** 2 === V[3] && V[5] !== V[6] && [V[5], V[6]].every((x) => same(a * x * x + b * x + c, 0)); },
  sumatoria: (e, V) => { const m = e.match(/^§k = 1;(\d+)§ \((.+)\)$/)!; let S = 0, k1 = 0; for (let k = 1; k <= +m[1]; k++) { S += ev(m[2].replace(/k/g, 'x'), { x: k }); k1 += k; } return V[0] === k1 && V[1] + V[2] === S && V[3] === S; },
  unidades: (e, V, _, g) => { const [p, v, F] = nums(e), T = nums(g.pide)[0], q = V[V.length - 1]; return V[0] === p && V[1] === v && V[2] === F && V[3] === p - v && V[4] === -F && p * q - (v * q + F) === T && q > 0; },
  absoluto: (e, V, C) => { const m = e.match(/^\|(.+)\| ≤ (\d+)$/)!, d = +m[2], lo = V[4], hi = V[5]; return same(Math.abs(ev(m[1], { x: lo })), d) && same(Math.abs(ev(m[1], { x: hi })), d) && lo < hi && GRID.every((x) => dentro(C[0], x) === Math.abs(ev(m[1], { x })) <= d); },
  fraccion: (e, V) => [1.7, 11.3, 20.1].every((x) => same(ev(e, { x }), (x + V[4]) / (x + V[5]))) && [1.7, 8.2].every((x) => same(ev(e, { x }), ((x + V[0]) * (x + V[1])) / ((x + V[2]) * (x + V[3])))),
  parabola: (e, V, C) => { const f = rhs(e), [, b, c] = coefs(f); return V[0] === c && V[1] === b * b - 4 * c && same(ev(f, { x: V[2] }), 0) && same(ev(f, { x: V[3] }), 0) && V[2] !== V[3] && XS.every((x) => same(ev(f, { x: -x }), x * x + V[4] * x + V[5])) && ok.simetria({ enunciado: e, pregunta: '' }, C[0]); },
  cubica: (e, V, C) => { const f = rhs(e); return XS.every((x) => same(ev(f, { x: -x }), V[0] * x ** 3 + V[1] * x)) && C[0] === 'Impar' && ok.simetria({ enunciado: e, pregunta: '' }, 'Impar (origen)') && [V[3], V[4], V[5]].every((x) => same(ev(f, { x }), 0)) && new Set(V.slice(3)).size === 3; },
  dominio: (e, V, C) => GRID.every((x) => dentro(C[0], x) === (Number.isFinite(ev(rhs(e), { x })))) && !Number.isFinite(ev(rhs(e), { x: V[1] })) && same(ev(rhs(e), { x: V[0] }), 0),
  'inversa-f': (e, V) => { const f = rhs(e), y = V[3], x = V[4]; return same(ev(f, { x }), y) && XS.every((u) => same((V[0] * ev(f, { x: u }) + V[1]) / V[2], u)); },
  'cero-cero': (e, V) => ok.ceros({ enunciado: e, pregunta: '' }, String(V[8]).replace('-', '−')) || casi(V[8], (() => { const m = e.match(/^lím_\{x→([−\d]+)\} (.+)$/)!, a = num(m[1]); return (ev(m[2], { x: a + 1e-4 }) + ev(m[2], { x: a - 1e-4 })) / 2; })()),
  trozos: (e, V) => { const ls = e.split('\n').map((l) => l.replace('f(x) = ', '').split(' si ')), a = num(ls[0][1].replace('x ≤ ', '')); return same(ev(ls[0][0], { x: a }), V[0]) && same(ev(ls[1][0].replace('+ k', `+ ${0}`), { x: a }), V[1]) && same(V[1] + V[2], V[0]); },
  'al-infinito': (e, V, C) => { const L = ev(e.replace(/^lím_\{[^}]*\} /, ''), { x: 1e7 }), v = V[2]; return C[0] === (V[0] === V[1] ? 'Mismo grado' : V[0] < V[1] ? 'Más grado abajo' : 'Más grado arriba') && (Number.isFinite(v) ? same(L, v, 1e-5) : Math.abs(L) > 1e5 && L > 0 === v > 0); },
  discontinuidades: (e, V, C) => { const f = rhs(e), [p, q] = V, L = (ev(f, { x: p + 1e-5 }) + ev(f, { x: p - 1e-5 })) / 2; return !Number.isFinite(ev(f, { x: p })) && !Number.isFinite(ev(f, { x: q })) && casi(L, V[3]) && [9.1, -8.3].every((x) => same(ev(f, { x }), 1 / (x + V[2]))) && Math.abs(ev(f, { x: q + 1e-6 })) > 1e4 && C[0] === 'Evitable' && C[1] === 'Infinita'; },
  recta: (e, V, _, g) => { const a = num(g.pide.match(/x = ([−\d]+)/)![1]), f = rhs(e); return same(ev(f, { x: a }), V[0]) && casi(deriv(f, a), V[3]) && V[3] === V[4] && same(V[4] * a + V[5], V[0]) && XS.every((x) => casi(deriv(f, x), V[1] * x ** (V[1] - 1) + V[2])); },
  producto: (e, V) => XS.every((x) => casi(deriv(rhs(e), x), abc(V, 6)(x))) && same(V[2] + V[4], V[6]) && V[3] === V[7] && V[5] === V[8],
  cociente: (e, V) => { const m = e.match(/x ([+−]) (\d+)\]\]$/)!, c = (m[1] === '−' ? -1 : 1) * +m[2]; return V[6] === 2 && [8.3, 11.1].every((x) => casi(deriv(rhs(e), x), V[5] / (x + c) ** V[6])); },
  cadena: (e, V) => { const m = rhs(e).match(/^\((.+)\)\^\{(\d)\}$/)!; return [0.4, 1.1].every((x) => casi(deriv(rhs(e), x), V[3] * x * ev(m[1], { x }) ** V[4])) && V[1] === +m[2] && V[2] === V[1] - 1; },
  medio: (e, V, _, g) => { const c = `x(${q2x(rhs(e))})`, q = nums(g.pide).pop()!; return [2, 5].every((x) => same(ev(c, { x }), abc(V, 0)(x)) && casi(deriv(c, x), V[3] * x + V[4])) && same(V[5], V[3] * q + V[4]); },
  completo: (e, V, C) => { const f = rhs(e), [p, q] = [V[3], V[4]]; return XS.every((x) => casi(deriv(f, x), abc(V, 0)(x)) && same(2 * V[0] * x + V[1], V[5] * x + V[6])) && same(abc(V, 0)(p), 0) && same(abc(V, 0)(q), 0) && same(V[5] * p + V[6], V[7]) && same(V[5] * q + V[6], V[8]) && C[0] === (V[7] < 0 ? 'Un máximo' : 'Un mínimo') && same(ev(f, { x: p }), V[9]) && same(ev(f, { x: q }), V[10]) && same(V[5] * V[11] + V[6], 0); },
  'maximo-b': (e, V) => { const [p, c] = negritas(e).map((s) => q2x(rhs(s))), B = (x: number) => ev(p, { x }) * x - ev(c, { x }); let best = 0; for (let x = 0; x <= 200; x++) if (B(x) > B(best)) best = x; return [1, 2, 7].every((x) => same(ev(p, { x }) * x, V[0] * x + V[1] * x * x) && same(B(x), abc(V, 2)(x))) && V[7] === best && same(V[8], ev(p, { x: best })) && same(V[9], B(best)) && V[9] > 0 && V[10] === 2 * V[2] && V[5] === 2 * V[2] && V[6] === V[3]; },
  'medio-min': (e, V) => { const c = q2x(rhs(e)), A = (x: number) => ev(c, { x }) / x; return V[0] * V[6] ** 2 === V[2] && V[5] === V[6] ** 2 && same(A(V[6]), V[7]) && A(V[6] - 1 || 0.5) > V[7] && A(V[6] + 1) > V[7] && [2, 9].every((x) => same(A(x), V[0] * x + V[1] + V[2] / x)); },
  absolutos: (e, V) => { const m = e.match(/^f\(x\) = (.+) en \[(.+), (.+)\]$/)!, [lo, hi] = [num(m[2]), num(m[3])]; let a = -Infinity, b = Infinity; for (let i = 0; i <= 2000; i++) { const v = ev(m[1], { x: lo + ((hi - lo) * i) / 2000 }); a = Math.max(a, v); b = Math.min(b, v); } return same(V[8], a, 1e-4) && same(V[9], b, 1e-4) && same(ev(m[1], { x: V[2] }), V[4]) && same(ev(m[1], { x: V[3] }), V[5]) && same(ev(m[1], { x: lo }), V[6]) && same(ev(m[1], { x: hi }), V[7]) && XS.every((x) => casi(deriv(m[1], x), V[0] * x * x + V[1])); },
  integral: (e, V) => { const m = e.match(/^∫_\{(\d+)\}\^\{(\d+)\} \((.+)\) dx$/)!, F = (x: number) => V[0] * x ** 3 + V[1] * x * x + V[2] * x; return same(V[5], simpson((x) => ev(m[3], { x }), +m[1], +m[2]), 1e-6) && same(F(+m[2]), V[3]) && same(F(+m[1]), V[4]); },
  'area-eje': (e, V, C) => { const f = rhs(e), k = V[1], I = simpson((x) => ev(f, { x }), 0, k); return same(ev(f, { x: 0 }), 0) && same(ev(f, { x: k }), 0) && same(I, V[4], 1e-6) && same(Math.abs(I), V[5], 1e-6) && C[0] === (I > 0 ? 'Encima del eje' : 'Debajo del eje'); },
  'coste-total': (e, V, _, g) => { const [m, F] = negritas(e), c = q2x(rhs(m)), q = nums(g.pide).pop()!; return V[2] === nums(F)[0] && same(V[3], simpson((x) => ev(c, { x }), 0, q) + V[2]) && XS.every((x) => same(2 * V[0] * x + V[1], ev(c, { x }))); },
  'los-dos': (e, V) => { const [d, o] = negritas(e).map((s) => q2x(rhs(s))), q = V[0], p = V[1]; return same(ev(d, { x: q }), p) && same(ev(o, { x: q }), p) && same(V[4], simpson((x) => ev(d, { x }) - p, 0, q)) && same(V[7], simpson((x) => p - ev(o, { x }), 0, q)) && XS.every((x) => same(ev(d, { x }) - p, V[2] + V[3] * x) && same(p - ev(o, { x }), V[5] + V[6] * x)); },
  'cambio-u': (e, V) => { const f = e.replace(/^∫ /, '').replace(/ dx$/, ''), F = (x: number) => V[4] * (x * x + V[5]) ** V[6]; return V[2] === V[4] && V[3] === V[6] && [0.7, 1.4].every((x) => casi((F(x + 1e-5) - F(x - 1e-5)) / 2e-5, ev(f, { x }))); },
  demanda: (e, V) => { const m = q2x(rhs(e)); return XS.every((x) => same(simpson((t) => ev(m, { x: t }), 0, x), V[0] * x + V[1] * x * x)) && V[2] === 0 && V[3] === V[0] && V[4] === V[1]; },
  critico: (e, V, C) => { const f = rhs(e), [x, y] = [V[6], V[7]], h = 1e-3, F = (a: number, b: number) => fxy(f, a, b), fx = (a: number, b: number) => (F(a + h, b) - F(a - h, b)) / (2 * h), fy = (a: number, b: number) => (F(a, b + h) - F(a, b - h)) / (2 * h), D = V[8] * V[9] - V[10] ** 2; return casi(fx(x, y), 0) && casi(fy(x, y), 0) && [[1.2, 0.4], [-2, 3]].every(([a, b]) => casi(fx(a, b), V[0] * a + V[1] * b + V[2]) && casi(fy(a, b), V[3] * a + V[4] * b + V[5])) && V[8] === V[0] && V[9] === V[4] && V[10] === V[1] && V[11] === D && C[0] === (D < 0 ? 'Punto silla' : V[8] > 0 ? 'Mínimo relativo' : 'Máximo relativo'); },
  multiplicador: (e, V) => ok.lagrange({ enunciado: e, pregunta: '' }, `x = ${V[4]}, y = ${V[5]}`) && V[0] * V[3] === V[5] && V[1] * V[3] === V[4] && V[6] === V[4] * V[5],
  'en-un-punto': (e, V, _, g) => { const f = rhs(e), m = g.pide.match(/\(([−\d]+), ([−\d]+)\)/)!, x = num(m[1]), y = num(m[2]), h = 1e-4; return same((fxy(f, x + h, y) - fxy(f, x - h, y)) / (2 * h), V[3], 1e-3) && same((fxy(f, x, y + h) - fxy(f, x, y - h)) / (2 * h), V[6], 1e-3); },
  'cramer-2': (e, V) => { const s = sist(e), [x, y] = V.slice(-2), D = s[0].A[0] * s[1].A[1] - s[0].A[1] * s[1].A[0]; return s.every((l) => same(l.A[0] * x + l.A[1] * y, l.b)) && V[0] === D && V[1] === s[0].b && V[2] === s[1].b && V[3] === D * x && V[6] === D * y; },
  'cramer-3': (e, V, _, g) => { const s = sist(e), D = math.det(s.map((l) => l.A)), sol = V.slice(-3); return same(D, V[0], 1e-9) && s.every((l) => same(l.A[0] * sol[0] + l.A[1] * sol[1] + l.A[2] * sol[2], l.b)) && [0, 1, 2].every((j) => { const A = mats((g.pasos[j + 1] as { linea: string }).linea)[0]; return same(math.det(A), V[j + 1], 1e-9) && A.every((f, i) => f.every((v, k) => v === (k === j ? s[i].b : s[i].A[k]))); }); },
  sarrus: (e, V) => same(math.det(M(e)), V[2], 1e-9) && V[2] === V[0] - V[1],
  'inversa-2': (e, V) => { const A = M(e), P = math.multiply(A, [[V[5], V[6]], [V[7], V[8]]]) as number[][]; return same(math.det(A), V[0], 1e-9) && [[1, 0], [0, 1]].every((f, i) => f.every((v, j) => same(P[i][j], v))) && [1, 2, 3, 4].every((i) => same(V[i] / V[0], V[i + 4])); },
  'gauss-2': (e, V) => { const s = sist(e), y = V[8], x = V[9]; return s.every((l) => same(l.A[0] * x + l.A[1] * y, l.b)) && [V[0], V[2], V[3]].join() === [s[0].A[1], s[1].A[0], s[1].A[1]].join() && V[1] === s[0].b && V[4] === s[1].b && V[5] === -V[2] && V[6] === V[3] + V[5] * V[0] && V[7] === V[4] + V[5] * V[1] && V[6] * y === V[7]; },
};

describe('Step by step', () => {
  it('every exercise has a checker and every tema has at least three', () => {
    expect(Object.keys(bien).sort()).toEqual(guiados.map((g) => g.id).sort());
    for (let t = 1; t <= 8; t++) expect(guiados.filter((g) => g.tema === t).length).toBeGreaterThanOrEqual(3);
  });
  for (const t of guiados) it(`${t.id}: every box is right`, () => {
    for (let s = 1; s <= N; s++) {
      const g = t.gen(seeded(s * 6151)), ls = g.pasos.flatMap((p) => ('linea' in p ? [p.linea] : [])), V = ls.flatMap(valoresDe), C = g.pasos.flatMap((p) => ('opciones' in p ? [p.opciones[p.ok]] : []));
      const at = `seed ${s}: ${g.enunciado} | ${g.pide} | ${ls.join(' ; ')} | ${C.join(' ; ')}`;
      expect([g.enunciado, g.pide, ...g.pasos.flatMap((p) => [p.que, p.pista]), ...ls.map(resuelta), ...C].join('\n'), at).not.toMatch(RARO);
      for (const l of ls) { expect(valoresDe(l).length, at).toBeGreaterThan(0); expect(corrige(l, valoresDe(l).map((v) => (Number.isFinite(v) ? String(v).replace('.', ',') : v > 0 ? '∞' : '−∞'))).ok, `${at} | ${l}`).toBe(true); }
      for (const p of g.pasos) if ('opciones' in p) { expect(p.ok, at).toBeGreaterThanOrEqual(0); expect(new Set(p.opciones).size, at).toBe(p.opciones.length); }
      expect(bien[t.id](g.enunciado, V, C, g), at).toBe(true);
    }
  });
});

const ult = (r: Resuelto, ls = r.lineas) => ls[ls.length - 1], fin = (l: string) => l.replace(/^.* = (?=[^=]+$)/, '').replace(/ €$/, '');
/** Is the last line the right answer to the exercise? */
const acaba: Record<string, (r: Resuelto, l: string) => boolean> = {
  cuadratica: (r, l) => ok.ecuaciones({ enunciado: r.enunciado, pregunta: '' }, l), 'factor-x': (r, l) => ok.ecuaciones({ enunciado: r.enunciado, pregunta: '' }, l),
  desigualdad: (r, l) => ok.desigualdades({ enunciado: r.enunciado, pregunta: '' }, l), sumatoria: (r, l) => ok.sumatorias({ enunciado: r.enunciado, pregunta: '' }, fin(l)),
  empresa: (r, l) => { const [p, v, F] = nums(r.enunciado), T = nums(r.pide)[0], q = num(fin(l)); return p * q - v * q - F === T; },
  algebraica: (r, l) => { const p = l.split(' = '); return [1.3, 12.7].every((x) => same(ev(p[p.length - 1], { x }), ev(r.enunciado, { x }))); },
  simetria: (r, l) => l === 'f(−x) = −f(x): es impar' && ok.simetria({ enunciado: r.enunciado, pregunta: '' }, 'Impar (origen)'),
  dominio: (r, l) => ok.dominio({ enunciado: r.enunciado, pregunta: '' }, l), cortes: (r, l) => ok.cortes({ enunciado: r.enunciado, pregunta: 'eje x' }, l),
  cero: (r, l) => / = /.test(l) && ok.ceros({ enunciado: r.enunciado, pregunta: '' }, fin(l)), grado: (r, l) => ok.infinito({ enunciado: r.enunciado, pregunta: '' }, fin(l)),
  continuidad: (r, l) => /evitable/.test(l) && !/no coinciden/.test(l) && ok.continuidad({ enunciado: r.enunciado, pregunta: r.pide }, 'Discontinuidad evitable') && casi(ev(rhs(r.enunciado), { x: num(r.pide.match(/x = (\d+)/)![1]) + 1e-6 }), num((r.lineas.find((x) => x.startsWith('lím')) ?? '').split(' = ')[1])),
  constante: (r, l) => { const ls = r.enunciado.split('\n').map((x) => x.replace('f(x) = ', '').split(' si ')), a = num(ls[0][1].replace('x ≤ ', '')); return same(ev(ls[0][0], { x: a }), ev(ls[1][0], { x: a, k: num(fin(l)) })); },
  cadena: (r, l) => [0.4, 1.1].every((x) => casi(deriv(f0(r.enunciado), x), ev(rhs(l), { x }))), producto: (r, l) => [0.4, 1.1].every((x) => casi(deriv(f0(r.enunciado), x), ev(rhs(l), { x }))),
  cociente: (r, l) => [8.4, 11.1].every((x) => casi(deriv(f0(r.enunciado), x), ev(rhs(l), { x }))), negativa: (r, l) => [0.9, 1.7].every((x) => casi(deriv(f0(r.enunciado), x), ev(rhs(l), { x }))),
  tangente: (r, l) => ok.tangente({ enunciado: r.enunciado, pregunta: r.pide }, l),
  monopolista: (r, l) => { const [p, c] = negritas(r.enunciado).map((s) => q2x(rhs(s))), B = (x: number) => ev(p, { x }) * x - ev(c, { x }); let b = 0; for (let x = 0; x < 200; x++) if (B(x) > B(b)) b = x; return same(num(fin(l)), ev(p, { x: b })); },
  extremos: (r, l) => { const m = l.match(/^x = (.+) es un máximo y x = (.+) es un mínimo$/), f = f0(r.enunciado); return !!m && casi(deriv(f, num(m[1])), 0) && casi(deriv(f, num(m[2])), 0) && deriv(f, num(m[1]) - 0.1) > 0 && deriv(f, num(m[2]) + 0.1) > 0 && num(m[1]) < num(m[2]); },
  ingreso: (r, l) => { const p = q2x(rhs(negritas(r.enunciado)[0])); let b = 0; for (let x = 0; x < 200; x++) b = Math.max(b, ev(p, { x }) * x); return num(fin(l)) === b; },
  definida: (r, l) => ok.definida({ enunciado: r.enunciado, pregunta: '' }, fin(l)), area: (r, l) => ok.definida({ enunciado: r.enunciado, pregunta: '' }, l.replace(/^.*área es /, '')),
  coste: (r, l) => { const [m, F] = negritas(r.enunciado), q = nums(r.pide)[0]; return same(num(fin(l)), simpson((x) => ev(q2x(rhs(m)), { x }), 0, q) + nums(F)[0]); },
  excedente: (r, l) => { const [d, o] = negritas(r.enunciado).map((s) => q2x(rhs(s))); let q = 0; while (ev(d, { x: q }) > ev(o, { x: q })) q++; const p = ev(d, { x: q }), EC = simpson((x) => ev(d, { x }) - p, 0, q), EP = simpson((x) => p - ev(o, { x }), 0, q); return same(num(fin(l)), EC) && !same(EC, EP); },
  parcial: (r, l) => { const f = rhs(r.enunciado), h = 1e-4; return same((fxy(f, 1 + h, 3) - fxy(f, 1 - h, 3)) / (2 * h), num(fin(l)), 1e-3); },
  hessiana: (r, l) => ok.hessiana({ enunciado: r.enunciado, pregunta: '' }, l.includes('mínimo') ? 'Mínimo relativo' : l.includes('máximo') ? 'Máximo relativo' : 'Punto silla'),
  lagrange: (r, l) => ok.lagrange({ enunciado: r.enunciado, pregunta: '' }, l), determinante: (r, l) => ok.determinante({ enunciado: r.enunciado, pregunta: '' }, fin(l)),
  cramer: (r, l) => { const s = sist(r.enunciado), D = s[0].A[0] * s[1].A[1] - s[0].A[1] * s[1].A[0]; return same(num(fin(l)), (s[0].b * s[1].A[1] - s[0].A[1] * s[1].b) / D); },
  inversa: (r, l) => l.includes('‖') && ok.inversa({ enunciado: r.enunciado, pregunta: '' }, l.replace(/^.*= (?=‖)/, '')),
};
/** Checks the plain sums inside a line: "49 − 24 = 25". Returns the parts that fail. */
const cuentas = (l: string): string[] => {
  const p = l.replace(/^[^:]*: /, '').replace(/ €/g, '').split(/ = |, así que /), mal: string[] = [];
  for (let i = 1; i < p.length; i++) if (!/[a-zA-Zλ§∫′₀{]/.test(p[i - 1] + p[i])) { const a = ev(p[i - 1]), b = ev(p[i]); if (Number.isFinite(a) && Number.isFinite(b) && !same(a, b)) mal.push(`${p[i - 1]} = ${p[i]}`); }
  return mal;
};

describe('Worked solutions: find the mistake and order the steps', () => {
  it('every solution has a checker, and every tema has solutions to fix and to order', () => {
    expect(Object.keys(acaba).sort()).toEqual(resueltos.map((x) => x.id).sort());
    for (let t = 1; t <= 8; t++) { expect(resueltos.filter((x) => x.tema === t).length).toBeGreaterThanOrEqual(3); expect(resueltos.filter((x) => x.tema === t && x.antes).length).toBeGreaterThanOrEqual(2); }
  });
  for (const t of resueltos) it(`${t.id}: the solution ends well, and each wrong version differs from its line on`, () => {
    for (let s = 1; s <= N; s++) {
      const r = t.gen(seeded(s * 7727)), at = `seed ${s}: ${r.enunciado} | ${r.lineas.join(' ; ')}`;
      expect([r.enunciado, r.pide, ...r.lineas, ...r.fallos.flatMap((f) => [...f.lineas, f.porque])].join('\n'), at).not.toMatch(RARO);
      expect(acaba[t.id](r, ult(r)), at).toBe(true);
      expect(r.lineas.flatMap(cuentas), at).toEqual([]);
      expect(new Set(r.lineas).size, at).toBe(r.lineas.length);
      expect(r.fallos.length, at).toBeGreaterThan(0);
      for (const f of r.fallos) {
        const l = [...r.lineas.slice(0, f.en), ...f.lineas], w = `${at} | WRONG ${l.join(' ; ')}`;
        expect(l.length, w).toBeGreaterThanOrEqual(3); expect(f.lineas[0], w).not.toBe(r.lineas[f.en]);
        expect(f.lineas.slice(1).flatMap(cuentas), w).toEqual([]); // after the mistake, the sums follow
        if (/^(f′|f″|B|I|D|F|P|x|q|p|lím)/.test(ult(r, l)) && f.en + f.lineas.length === r.lineas.length) expect(acaba[t.id](r, ult(r, l)), w).toBe(false);
      }
      if (t.antes) { expect(r.lineas.length, at).toBeGreaterThanOrEqual(4); r.lineas.forEach((_, i) => previas(t, i).forEach((p) => expect(p).toBeLessThan(i))); if (t.antes !== true) expect(t.antes.length, at).toBe(r.lineas.length); }
    }
  });
});

describe('Pairs and formula cards', () => {
  it('boards have five pairs without repeated sides', () => {
    for (let t = 1; t <= 8; t++) for (let k = 0; k < 6; k++) for (let s = 1; s <= 40; s++) {
      const { pares, que } = tablero(t, k, seeded(s * 97 + k)), at = `${t}/${k}: ${pares.map((p) => `${p.a} ~ ${p.b}`).join(' ; ')}`;
      expect(que).toBeTruthy(); expect(pares, at).toHaveLength(PARES); expect(new Set(pares.map((p) => p.a)).size, at).toBe(PARES); expect(new Set(pares.map((p) => p.b)).size, at).toBe(PARES);
      const b = baraja(pares, seeded(s)); expect([...b.a].sort().join()).toBe('0,1,2,3,4'); expect([...b.b].sort().join()).toBe('0,1,2,3,4'); expect(b.a.join()).not.toBe(b.b.join());
      const vals = pares.map((p) => p.b); if (t === 1 && que.includes('valen')) vals.forEach((v, i) => vals.forEach((w, j) => { if (i < j) expect(equiv(v, w), at).toBe(false); }));
    }
  });
  it('cards: fronts are unique and every tema has at least eight', () => {
    expect(new Set(cartas.map((c) => c.tema + c.frente)).size).toBe(cartas.length);
    for (let t = 1; t <= 8; t++) expect(mazo(t).length).toBeGreaterThanOrEqual(8);
  });
  it('the algebra on the cards is true', () => {
    const v = { a: 2.3, b: 1.7, c: 0.9, d: 3.1, m: 2, n: 3 };
    const x = (s: string) => { let t = s.replace(/\^\{([^}]*)\}/g, '^($1)').replace(/−/g, '-').replace(/ · /g, '*').replace(/ : /g, '/'); for (let k = 0; k < 3; k++) t = t.replace(/\[\[([^[\]]+?)\/\/([^[\]]+?)\]\]/g, '(($1)/($2))'); t = t.replace(/mn/g, 'm*n').replace(/([abcdn])(?=[abcd])/g, '$1*').replace(/(\d)([a-z(])/g, '$1*$2').replace(/\)\(/g, ')*(').replace(/n\(/g, 'n*('); return Number(math.evaluate(t, { ...v })); };
    const iguales = mazo(1).filter((c) => /^[(\[a]/.test(c.frente) && !/[A-Z]/.test(c.frente));
    expect(iguales.length).toBeGreaterThanOrEqual(9);
    for (const c of iguales) expect(same(x(c.frente), x(c.dorso)), `${c.frente} = ${c.dorso}`).toBe(true);
    let S1 = 0, S2 = 0; for (let k = 1; k <= 3; k++) { S1 += k; S2 += k * k; }
    expect(x(mazo(1).find((c) => c.frente === '§k = 1;n§ k')!.dorso)).toBe(S1); expect(same(x(mazo(1).find((c) => c.frente === '§k = 1;n§ k^{2}')!.dorso), S2)).toBe(true);
  });
  it('every game used for pairs exists', () => { for (let t = 1; t <= 8; t++) expect(juegosEP.some((j) => j.tema === t)).toBe(true); });
});

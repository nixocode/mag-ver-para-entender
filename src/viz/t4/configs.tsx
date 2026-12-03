import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { d1, num } from '../core/util';

// ── derivada-como-funcion · f y f′ enlazadas ──────────────────────────────────────────
const DF: Record<string, { f: (x: number) => number; tex: string; dtex: string; x: [number, number]; y: [number, number]; y1: [number, number] }> = {
  a: { f: (x) => x * x, tex: 'f(x) = x²', dtex: "f′(x) = 2x", x: [-3, 3], y: [-1, 9], y1: [-6, 6] },
  b: { f: (x) => x ** 3 - 3 * x, tex: 'f(x) = x³ − 3x', dtex: "f′(x) = 3x² − 3", x: [-2.5, 2.5], y: [-5, 5], y1: [-4, 16] },
  c: { f: (x) => 18 * x - (2 / 3) * x ** 3, tex: 'f(x) = 18x − (2/3)x³', dtex: "f′(x) = 18 − 2x²", x: [-6, 6], y: [-60, 60], y1: [-60, 25] },
};
const dfF = (p: P) => DF[p.fn as string];
const derivadaFuncion: PlotConfig = {
  id: 'derivada-como-funcion', titulo: 'f y f′ enlazadas', tema: 4,
  prueba: 'Arrastra x sobre f: la pendiente de la tangente roja es la altura del punto en f′.',
  params: [
    { key: 'fn', label: 'Función', options: Object.entries(DF).map(([v, c]) => ({ v, label: c.tex })), init: 'b' },
    { key: 'x', label: 'x', min: -6, max: 6, step: 0.01, init: -1.5 },
  ],
  handles: [{ x: 'x', yOf: (p) => dfF(p).f(num(p, 'x')), label: 'Punto sobre f' }],
  panels: [
    { title: (p) => dfF(p).tex, x: (p) => dfF(p).x, y: (p) => dfF(p).y, height: 260, layers: [
      { t: 'curve', f: (x, p) => dfF(p).f(x) },
      { t: 'line', m: (p) => d1(dfF(p).f)(num(p, 'x')), at: (p) => [num(p, 'x'), dfF(p).f(num(p, 'x'))], cls: 'accent' },
    ] },
    { title: (p) => dfF(p).dtex, x: (p) => dfF(p).x, y: (p) => dfF(p).y1, height: 220, layers: [
      { t: 'area', f: (x, p) => Math.max(0, d1(dfF(p).f)(x)), from: (p) => dfF(p).x[0], to: (p) => dfF(p).x[1], cls: 'good' },
      { t: 'curve', f: (x, p) => d1(dfF(p).f)(x), cls: 'deriv' },
      { t: 'vline', x: (p) => num(p, 'x') },
      { t: 'point', at: (p) => [num(p, 'x'), d1(dfF(p).f)(num(p, 'x'))], cls: 'accent' },
    ] },
  ],
  readouts: (p) => [{ k: 'f(x)', v: fmt(dfF(p).f(num(p, 'x'))) }, { k: "pendiente = f′(x)", v: fmt(d1(dfF(p).f)(num(p, 'x'))), accent: true }],
  lectura: (p) => { const m = d1(dfF(p).f)(num(p, 'x')); return `En x = ${fmt(num(p, 'x'))} la tangente tiene pendiente ${fmt(m)}, que es exactamente la altura de f′ en ese x. ${m > 0.01 ? 'Pendiente positiva: f crece y f′ está por encima del eje.' : m < -0.01 ? 'Pendiente negativa: f decrece y f′ está por debajo del eje.' : 'Tangente horizontal: f′ corta el eje; candidato a máximo o mínimo.'}`; },
};

// ── marginal-vs-incremento · c = 0.01q³ − 0.6q² + 25q + 800 ─────────────────────────────
const c = (q: number) => 0.01 * q ** 3 - 0.6 * q * q + 25 * q + 800;
const cp = (q: number) => 0.03 * q * q - 1.2 * q + 25;
const marginal: PlotConfig = {
  id: 'marginal-vs-incremento', titulo: 'Coste marginal ≈ coste de una unidad más', tema: 4,
  prueba: 'Mueve q y el salto Δq: compara el escalón real c(q + Δq) − c(q) con la estimación c′(q)·Δq.',
  params: [{ key: 'q', label: 'q', min: 0, max: 60, step: 1, init: 30 }, { key: 'dq', label: 'Δq', min: 0.5, max: 15, step: 0.5, init: 1 }],
  handles: [{ x: 'q', yOf: (p) => c(num(p, 'q')), label: 'Producción q' }],
  panels: [{ title: 'c(q) = 0.01q³ − 0.6q² + 25q + 800', x: [0, 62], y: [700, 1800], xLabel: 'q', yLabel: '€', layers: [
    { t: 'curve', f: c },
    { t: 'line', m: (p) => cp(num(p, 'q')), at: (p) => [num(p, 'q'), c(num(p, 'q'))], cls: 'accent', dash: true },
    { t: 'seg', seg: (p) => { const q = num(p, 'q'), d = num(p, 'dq'); return [q, c(q), q + d, c(q)]; }, cls: 'muted' },
    { t: 'seg', seg: (p) => { const q = num(p, 'q'), d = num(p, 'dq'); return [q + d, c(q), q + d, c(q + d)]; }, cls: 'tema' },
    { t: 'point', at: (p) => [num(p, 'q') + num(p, 'dq'), c(num(p, 'q') + num(p, 'dq'))], cls: 'tema' },
    { t: 'point', at: (p) => [num(p, 'q') + num(p, 'dq'), c(num(p, 'q')) + cp(num(p, 'q')) * num(p, 'dq')], cls: 'accent', open: true },
  ] }],
  readouts: (p) => { const q = num(p, 'q'), d = num(p, 'dq'); return [{ k: 'Δc real', v: fmt(c(q + d) - c(q)) }, { k: "c′(q)·Δq", v: fmt(cp(q) * d), accent: true }, { k: 'error', v: fmt(c(q + d) - c(q) - cp(q) * d) }]; },
  presets: [{ label: 'q = 30, una unidad más', values: { q: 30, dq: 1 } }, { label: 'Δq grande', values: { q: 30, dq: 10 } }],
  lectura: (p) => { const q = num(p, 'q'), d = num(p, 'dq'); return `En q = ${fmt(q)}, producir ${fmt(d)} unidad${d === 1 ? '' : 'es'} más cuesta realmente ${fmt(c(q + d) - c(q))} €; el coste marginal estima ${fmt(cp(q) * d)} € (c′(${fmt(q)}) = ${fmt(cp(q))}). Cuanto menor es Δq, más se parecen: Δy ≈ (dy/dx)·Δx.`; },
};

// ── cadena-engranajes · y = f(u), u = g(x) ─────────────────────────────────────────────
const CH: Record<string, { u: (x: number) => number; du: (x: number) => number; y: (u: number) => number; dy: (u: number) => number; tex: string }> = {
  lin: { u: (x) => 2 * x + 3, du: () => 2, y: (u) => 8 * u + 5, dy: () => 8, tex: 'y = 8u + 5, u = 2x + 3' },
  cua: { u: (x) => 2 * x - 1, du: () => 2, y: (u) => u * u, dy: (u) => 2 * u, tex: 'y = u², u = 2x − 1' },
  raiz: { u: (x) => x * x + 5, du: (x) => 2 * x, y: (u) => Math.sqrt(u), dy: (u) => 1 / (2 * Math.sqrt(u)), tex: 'y = √u, u = x² + 5' },
};
const chF = (p: P) => CH[p.fn as string];
const cadena: PlotConfig = {
  id: 'cadena-engranajes', titulo: 'La regla de la cadena como engranajes', tema: 4,
  prueba: 'Gira x una unidad (o menos) y mira cuánto se mueven u e y: las razones se multiplican.',
  params: [
    { key: 'fn', label: 'Composición', options: Object.entries(CH).map(([v, k]) => ({ v, label: k.tex })), init: 'lin' },
    { key: 'x', label: 'x', min: -3, max: 3, step: 0.1, init: 1 },
    { key: 'olvido', label: 'Ver el error «olvidar du/dx»', bool: true, init: false },
  ],
  panels: [{ title: 'Tres ruedas: x → u → y', x: [0, 3.2], y: [-1, 1.4], height: 230, layers: [
    ...[0.5, 1.6, 2.7].map((cx, i) => ({ t: 'poly' as const, cls: (['muted', 'tema', 'accent'] as const)[i], fill: false, pts: () => Array.from({ length: 24 }, (_, k) => { const a = (k / 24) * 2 * Math.PI; const r = k % 2 ? 0.42 : 0.5; return [cx + r * Math.cos(a) * 0.55, 0.3 + r * Math.sin(a)] as [number, number]; }) })),
    ...[0.5, 1.6, 2.7].map((cx, i) => ({ t: 'seg' as const, cls: (['main', 'tema', 'accent'] as const)[i], seg: (p: P) => { const k = chF(p); const x = num(p, 'x'); const ang = [x, k.u(x), k.y(k.u(x))][i] * 0.6; return [cx, 0.3, cx + 0.27 * Math.cos(ang), 0.3 + 0.5 * Math.sin(ang)] as [number, number, number, number]; } })),
    { t: 'text', at: () => [0.5, -0.45], text: (p) => `x = ${fmt(num(p, 'x'))}`, anchor: 'middle' },
    { t: 'text', at: () => [1.6, -0.45], text: (p) => `u = ${fmt(chF(p).u(num(p, 'x')))}`, anchor: 'middle', cls: 'tema' },
    { t: 'text', at: () => [2.7, -0.45], text: (p) => `y = ${fmt(chF(p).y(chF(p).u(num(p, 'x'))))}`, anchor: 'middle', cls: 'accent' },
    { t: 'text', at: () => [1.05, 1.05], text: (p) => `du/dx = ${fmt(chF(p).du(num(p, 'x')))}`, anchor: 'middle', cls: 'tema' },
    { t: 'text', at: () => [2.15, 1.05], text: (p) => `dy/du = ${fmt(chF(p).dy(chF(p).u(num(p, 'x'))))}`, anchor: 'middle', cls: 'accent' },
  ] }],
  readouts: (p) => { const k = chF(p); const x = num(p, 'x'); const a = k.dy(k.u(x)), b = k.du(x); return [{ k: 'dy/dx = (dy/du)(du/dx)', v: `${fmt(a)} × ${fmt(b)} = ${fmt(a * b)}`, accent: true }, ...(p.olvido ? [{ k: 'sin du/dx (error)', v: fmt(a) }] : [])]; },
  lectura: (p) => { const k = chF(p); const x = num(p, 'x'); const a = k.dy(k.u(x)), b = k.du(x); return `Con ${k.tex}: cuando x avanza un poco, u avanza ${fmt(b)} veces eso, e y avanza ${fmt(a)} veces lo que avanzó u. En total y cambia ${fmt(a * b)} veces más rápido que x: dy/dx = ${fmt(a)} · ${fmt(b)} = ${fmt(a * b)}.${p.olvido ? ` Si olvidas du/dx obtendrías ${fmt(a)}, que es incorrecto.` : ''}`; },
};

// ── elasticidad · q = 500 − 2p ─────────────────────────────────────────────────────────
const qd = (p: number) => 500 - 2 * p; const eta = (p: number) => (p / qd(p)) * -2;
const elasticidad: PlotConfig = {
  id: 'elasticidad', titulo: 'Elasticidad de la demanda', tema: 4,
  prueba: 'Desliza el precio: el color indica la zona (elástica, unitaria, inelástica) y el ingreso es máximo donde |η| = 1.',
  params: [{ key: 'p', label: 'precio p (€)', min: 5, max: 245, step: 1, init: 60 }],
  handles: [{ x: 'p', yOf: (p) => qd(num(p, 'p')), label: 'Precio sobre la demanda' }],
  panels: [
    { title: 'Demanda q = 500 − 2p', x: [0, 260], y: [0, 520], xLabel: 'p', yLabel: 'q', height: 240, layers: [
      { t: 'curve', f: qd, from: () => 0, to: () => 250, cls: 'muted' },
      { t: 'curve', f: qd, from: () => 0, to: () => 125, cls: 'deriv' },
      { t: 'curve', f: qd, from: () => 125, to: () => 250, cls: 'accent' },
      { t: 'point', at: () => [125, 250], cls: 'good', label: () => '|η| = 1' },
    ] },
    { title: 'Ingreso r = p·q', x: [0, 260], y: [0, 33000], xLabel: 'p', yLabel: '€', height: 220, layers: [
      { t: 'curve', f: (p) => p * qd(p), from: () => 0, to: () => 250 },
      { t: 'point', at: (p) => [num(p, 'p'), num(p, 'p') * qd(num(p, 'p'))], cls: 'accent' },
      { t: 'vline', x: () => 125, cls: 'good' },
    ] },
  ],
  readouts: (p) => { const e = eta(num(p, 'p')); return [{ k: 'q', v: fmt(qd(num(p, 'p'))) }, { k: 'η', v: fmt(e) }, { k: 'zona', v: Math.abs(Math.abs(e) - 1) < 0.02 ? 'unitaria' : Math.abs(e) > 1 ? 'elástica' : 'inelástica', accent: true }]; },
  lectura: (p) => { const pp = num(p, 'p'); const e = eta(pp); const z = Math.abs(Math.abs(e) - 1) < 0.02 ? 'unitaria' : Math.abs(e) > 1 ? 'elástica' : 'inelástica'; return `A p = ${fmt(pp)} €, η = ${fmt(e)}: demanda ${z}. ${z === 'elástica' ? 'Bajar el precio aumentaría el ingreso.' : z === 'inelástica' ? 'Subir el precio aumentaría el ingreso.' : 'El ingreso está en su máximo (p = 125 €, r = 31 250 €).'}`; },
};

// ── regla-producto-area · (fg)′ = f′g + fg′ ────────────────────────────────────────────
const producto: PlotConfig = {
  id: 'regla-producto-area', titulo: '(fg)′ = f′g + fg′ como área', tema: 4,
  prueba: 'Aumenta Δx: el rectángulo f·g crece en dos tiras (f′g y fg′) y una esquina diminuta.',
  params: [{ key: 'x', label: 'x', min: 1, max: 3, step: 0.05, init: 2 }, { key: 'dx', label: 'Δx', min: 0, max: 0.6, step: 0.02, init: 0.3 }],
  panels: [{ title: 'f(x) = x + 1 (base) y g(x) = x² (altura)', x: [0, 5], y: [0, 14], equal: false, layers: [
    { t: 'poly', pts: (p) => { const x = num(p, 'x'); return [[0, 0], [x + 1, 0], [x + 1, x * x], [0, x * x]]; } },
    { t: 'poly', cls: 'deriv', pts: (p) => { const x = num(p, 'x'), d = num(p, 'dx'); return [[x + 1, 0], [x + 1 + d, 0], [x + 1 + d, x * x], [x + 1, x * x]]; } },
    { t: 'poly', cls: 'accent', pts: (p) => { const x = num(p, 'x'), d = num(p, 'dx'); return [[0, x * x], [x + 1, x * x], [x + 1, (x + d) ** 2], [0, (x + d) ** 2]]; } },
    { t: 'poly', cls: 'muted', pts: (p) => { const x = num(p, 'x'), d = num(p, 'dx'); return [[x + 1, x * x], [x + 1 + d, x * x], [x + 1 + d, (x + d) ** 2], [x + 1, (x + d) ** 2]]; } },
  ] }],
  readouts: (p) => { const x = num(p, 'x'); return [{ k: "f′g", v: fmt(x * x) }, { k: "fg′", v: fmt((x + 1) * 2 * x) }, { k: "(fg)′", v: fmt(x * x + 2 * x * (x + 1)), accent: true }, { k: "f′g′ (error)", v: fmt(2 * x) }]; },
  lectura: (p) => { const x = num(p, 'x'); return `En x = ${fmt(x)}: la tira derecha (f′g = ${fmt(x * x)}) más la tira superior (fg′ = ${fmt(2 * x * (x + 1))}) dan (fg)′ = ${fmt(x * x + 2 * x * (x + 1))}. La esquina gris es de orden Δx² y desaparece al límite. Multiplicar f′g′ = ${fmt(2 * x)} no tiene nada que ver.`; },
};

// ── exp-log-derivadas ──────────────────────────────────────────────────────────────────
const explog: PlotConfig = {
  id: 'exp-log-derivadas', titulo: '(eˣ)′ = eˣ y (ln x)′ = 1/x', tema: 4,
  prueba: 'Mueve x: en eˣ la pendiente coincide con la altura; en ln x vale 1/x.',
  params: [{ key: 'fn', label: 'Función', options: [{ v: 'e', label: 'y = eˣ' }, { v: 'l', label: 'y = ln x' }], init: 'e' }, { key: 'x', label: 'x', min: 0.2, max: 2.5, step: 0.01, init: 1 }],
  handles: [{ x: 'x', yOf: (p) => (p.fn === 'e' ? Math.exp(num(p, 'x')) : Math.log(num(p, 'x'))), label: 'Punto sobre la curva' }],
  panels: [{ x: [-1, 3], y: [-2, 10], layers: [
    { t: 'curve', f: (x, p) => (p.fn === 'e' ? Math.exp(x) : Math.log(x)) },
    { t: 'line', m: (p) => (p.fn === 'e' ? Math.exp(num(p, 'x')) : 1 / num(p, 'x')), at: (p) => [num(p, 'x'), p.fn === 'e' ? Math.exp(num(p, 'x')) : Math.log(num(p, 'x'))], cls: 'accent' },
  ] }],
  readouts: (p) => { const x = num(p, 'x'); return p.fn === 'e' ? [{ k: 'eˣ', v: fmt(Math.exp(x)) }, { k: 'pendiente', v: fmt(Math.exp(x)), accent: true }] : [{ k: 'ln x', v: fmt(Math.log(x)) }, { k: 'pendiente', v: fmt(1 / x), accent: true }]; },
  lectura: (p) => { const x = num(p, 'x'); return p.fn === 'e' ? `En x = ${fmt(x)}, eˣ = ${fmt(Math.exp(x))} y la pendiente también vale ${fmt(Math.exp(x))}: la exponencial es su propia derivada.` : `En x = ${fmt(x)}, la pendiente de ln x vale 1/x = ${fmt(1 / x)}.`; },
};

export const configs: Record<string, PlotConfig> = {
  'derivada-como-funcion': derivadaFuncion, 'marginal-vs-incremento': marginal, 'cadena-engranajes': cadena,
  elasticidad, 'regla-producto-area': producto, 'exp-log-derivadas': explog,
};

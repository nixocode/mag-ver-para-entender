import type { PlotConfig } from '../core/Plot';
import { fmt } from '../core/Plot';
import { num } from '../core/util';

// ── lote-economico · D = 3600 u/año, F = 50 €/pedido, h = 1 €/u·año ─────────────────────
const Ct = (q: number) => (50 * 3600) / q + q / 2;
const lote: PlotConfig = {
  id: 'lote-economico', titulo: 'Tamaño económico del lote', tema: 5,
  prueba: 'Mueve el tamaño del pedido q: el coste de pedir baja, el de almacenar sube, y el total tiene un mínimo.',
  params: [{ key: 'q', label: 'tamaño del pedido q', min: 100, max: 1500, step: 10, init: 300 }],
  handles: [{ x: 'q', yOf: (p) => Ct(num(p, 'q')), panel: 1, label: 'Tamaño de pedido q' }],
  panels: [
    { title: (p) => `Inventario a lo largo del año (${fmt(3600 / num(p, 'q'), 1)} pedidos)`, x: [0, 1], y: [0, 1600], height: 180, xLabel: 'año', layers: [
      { t: 'curve', f: (t, p) => { const q = num(p, 'q'); const T = q / 3600; return q * (1 - (t % T) / T); }, cls: 'tema' },
      { t: 'hline', y: (p) => num(p, 'q') / 2, label: () => 'stock medio q/2' },
    ] },
    { title: 'Costes anuales (€)', x: [0, 1500], y: [0, 1600], xLabel: 'q', layers: [
      { t: 'curve', f: (q) => (50 * 3600) / q, cls: 'deriv', from: () => 50 }, { t: 'curve', f: (q) => q / 2, cls: 'aux' },
      { t: 'curve', f: Ct, from: () => 50 },
      { t: 'point', at: () => [600, 600], cls: 'good', label: () => 'mín (600, 600)' },
    ] },
  ],
  readouts: (p) => { const q = num(p, 'q'); return [{ k: 'pedir', v: `${fmt(180000 / q)} €` }, { k: 'almacenar', v: `${fmt(q / 2)} €` }, { k: 'total', v: `${fmt(Ct(q))} €`, accent: true }]; },
  lectura: (p) => { const q = num(p, 'q'); return `Con pedidos de ${fmt(q)} unidades se hacen ${fmt(3600 / q, 1)} pedidos al año: coste de pedir ${fmt(180000 / q)} € y de almacenar ${fmt(q / 2)} €, total ${fmt(Ct(q))} €. El mínimo está en q* = √(2·50·3600/1) = 600, donde los dos costes se igualan (300 € cada uno).`; },
};

// ── asintotas ──────────────────────────────────────────────────────────────────────────
const AS: Record<string, { f: (x: number) => number; tex: string; v: number[]; h?: number; ob?: (x: number) => number; txt: string }> = {
  a: { f: (x) => (2 * x * x + 1) / (x * x - 4), tex: 'f(x) = (2x² + 1)/(x² − 4)', v: [-2, 2], h: 2, txt: 'verticales x = −2 y x = 2; horizontal y = 2' },
  b: { f: (x) => (x * x + 1) / x, tex: 'f(x) = (x² + 1)/x', v: [0], ob: (x) => x, txt: 'vertical x = 0; oblicua y = x' },
  c: { f: (x) => (3 * x) / (x + 1), tex: 'f(x) = 3x/(x + 1)', v: [-1], h: 3, txt: 'vertical x = −1; horizontal y = 3' },
};
const asintotas: PlotConfig = {
  id: 'asintotas', titulo: 'Asíntotas vertical, horizontal y oblicua', tema: 5,
  prueba: 'Elige una función: las asíntotas aparecen en rojo discontinuo; la curva se pega a ellas.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(AS).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }],
  panels: [{ x: [-6, 6], y: [-10, 10], layers: [
    { t: 'curve', f: (x, p) => AS[p.fn as string].f(x) },
    ...[0, 1].map((i) => ({ t: 'vline' as const, cls: 'accent' as const, x: (p: import('../core/Plot').P) => AS[p.fn as string].v[i], when: (p: import('../core/Plot').P) => AS[p.fn as string].v.length > i })),
    { t: 'hline', y: (p) => AS[p.fn as string].h ?? 0, cls: 'accent', when: (p) => AS[p.fn as string].h !== undefined },
    { t: 'curve', f: (x, p) => (AS[p.fn as string].ob ?? (() => NaN))(x), cls: 'accent', dash: true },
  ] }],
  lectura: (p) => `${AS[p.fn as string].tex}: asíntotas ${AS[p.fn as string].txt}. Vertical: el denominador se anula y el numerador no. Horizontal: términos dominantes. Oblicua: división de polinomios (grado del numerador = grado del denominador + 1).`,
};

// ── laffer ─────────────────────────────────────────────────────────────────────────────
const laffer: PlotConfig = {
  id: 'laffer', titulo: 'La curva de Laffer', tema: 5,
  prueba: 'Mueve el tipo impositivo: con 0 % y con 100 % se recauda 0, así que entre medias hay un máximo.',
  params: [{ key: 't', label: 'tipo t (%)', min: 0, max: 100, step: 1, init: 30 }],
  handles: [{ x: 't', yOf: (p) => { const t = num(p, 't') / 100; return 100 * t * (1 - t) ** 0.8; }, label: 'Tipo impositivo' }],
  panels: [{ title: 'Recaudación (esquema ilustrativo, no un dato real)', x: [0, 100], y: [0, 40], xLabel: 't (%)', layers: [
    { t: 'curve', f: (x) => { const t = x / 100; return 100 * t * (1 - t) ** 0.8; } },
    { t: 'point', at: () => [0, 0], label: () => '0 %' }, { t: 'point', at: () => [100, 0], label: () => '100 %' },
  ] }],
  lectura: (p) => `Con un tipo del ${fmt(num(p, 't'))} %, el esquema da una recaudación relativa de ${fmt(100 * (num(p, 't') / 100) * (1 - num(p, 't') / 100) ** 0.8, 1)}. Como R(0) = R(100) = 0 y la curva es continua, tiene un máximo interior (teorema de los valores extremos). Dónde está ese t* en la realidad es una cuestión empírica, no matemática.`,
};

export const configs2: Record<string, PlotConfig> = { 'lote-economico': lote, asintotas, laffer };

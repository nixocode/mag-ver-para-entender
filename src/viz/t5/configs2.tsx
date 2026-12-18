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

export const configs2: Record<string, PlotConfig> = { 'lote-economico': lote, laffer };

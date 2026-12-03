import type { PlotConfig } from '../core/Plot';
import { fmt } from '../core/Plot';
import { nice, num } from '../core/util';

// ── sistema-2x2-rectas · a1x + b1y = c1, a2x + b2y = c2 ────────────────────────────────
const sistema: PlotConfig = {
  id: 'sistema-2x2-rectas', titulo: 'Una, ninguna o infinitas soluciones', tema: 8,
  prueba: 'Cambia los coeficientes de la segunda recta: si son paralelas no hay solución; si coinciden, infinitas.',
  params: [
    { key: 'a1', label: 'a₁', min: -4, max: 4, step: 1, init: 1 }, { key: 'b1', label: 'b₁', min: -4, max: 4, step: 1, init: 1 }, { key: 'c1', label: 'c₁', min: -10, max: 10, step: 1, init: 5 },
    { key: 'a2', label: 'a₂', min: -4, max: 4, step: 1, init: 2 }, { key: 'b2', label: 'b₂', min: -4, max: 4, step: 1, init: -1 }, { key: 'c2', label: 'c₂', min: -10, max: 10, step: 1, init: 1 },
  ],
  presets: [{ label: 'Compatible determinado', values: { a1: 1, b1: 1, c1: 5, a2: 2, b2: -1, c2: 1 } }, { label: 'Incompatible (paralelas)', values: { a1: 1, b1: 1, c1: 5, a2: 2, b2: 2, c2: 4 } }, { label: 'Indeterminado (coinciden)', values: { a1: 1, b1: 1, c1: 5, a2: 2, b2: 2, c2: 10 } }],
  panels: [{ x: [-6, 6], y: [-6, 6], equal: true, layers: [
    { t: 'curve', f: (x, p) => (num(p, 'c1') - num(p, 'a1') * x) / num(p, 'b1'), when: (p) => num(p, 'b1') !== 0 },
    { t: 'vline', x: (p) => num(p, 'c1') / num(p, 'a1'), cls: 'main', dash: false, when: (p) => num(p, 'b1') === 0 && num(p, 'a1') !== 0 },
    { t: 'curve', f: (x, p) => (num(p, 'c2') - num(p, 'a2') * x) / num(p, 'b2'), cls: 'accent', when: (p) => num(p, 'b2') !== 0 },
    { t: 'vline', x: (p) => num(p, 'c2') / num(p, 'a2'), cls: 'accent', dash: false, when: (p) => num(p, 'b2') === 0 && num(p, 'a2') !== 0 },
    { t: 'point', cls: 'good', at: (p) => { const D = num(p, 'a1') * num(p, 'b2') - num(p, 'a2') * num(p, 'b1'); return [(num(p, 'c1') * num(p, 'b2') - num(p, 'c2') * num(p, 'b1')) / D, (num(p, 'a1') * num(p, 'c2') - num(p, 'a2') * num(p, 'c1')) / D]; }, when: (p) => num(p, 'a1') * num(p, 'b2') - num(p, 'a2') * num(p, 'b1') !== 0, label: (p) => { const D = num(p, 'a1') * num(p, 'b2') - num(p, 'a2') * num(p, 'b1'); return `(${nice((num(p, 'c1') * num(p, 'b2') - num(p, 'c2') * num(p, 'b1')) / D)}, ${nice((num(p, 'a1') * num(p, 'c2') - num(p, 'a2') * num(p, 'c1')) / D)})`; } },
  ] }],
  readouts: (p) => { const D = num(p, 'a1') * num(p, 'b2') - num(p, 'a2') * num(p, 'b1'); return [{ k: 'det A', v: fmt(D), accent: true }]; },
  lectura: (p) => {
    const a1 = num(p, 'a1'), b1 = num(p, 'b1'), c1 = num(p, 'c1'), a2 = num(p, 'a2'), b2 = num(p, 'b2'), c2 = num(p, 'c2'); const D = a1 * b2 - a2 * b1;
    if (D !== 0) return `det A = ${D} ≠ 0: las rectas se cortan en un único punto (${nice((c1 * b2 - c2 * b1) / D)}, ${nice((a1 * c2 - a2 * c1) / D)}). Sistema compatible determinado.`;
    const coinc = a1 * c2 - a2 * c1 === 0 && b1 * c2 - b2 * c1 === 0;
    return coinc ? 'det A = 0 y las ecuaciones son proporcionales: es la misma recta, infinitas soluciones (compatible indeterminado).' : 'det A = 0 pero los términos independientes no son proporcionales: rectas paralelas, sin solución (incompatible).';
  },
};

// ── determinante-area ──────────────────────────────────────────────────────────────────
const det: PlotConfig = {
  id: 'determinante-area', titulo: 'El determinante como área', tema: 8,
  prueba: 'Arrastra las puntas de los dos vectores columna: el área del paralelogramo es |det|.',
  params: [{ key: 'a', label: 'a (col 1, x)', min: -4, max: 4, step: 0.5, init: 3 }, { key: 'c', label: 'c (col 1, y)', min: -4, max: 4, step: 0.5, init: 1 }, { key: 'b', label: 'b (col 2, x)', min: -4, max: 4, step: 0.5, init: 1 }, { key: 'd', label: 'd (col 2, y)', min: -4, max: 4, step: 0.5, init: 2 }],
  handles: [{ x: 'a', y: 'c', label: 'Vector columna 1' }, { x: 'b', y: 'd', label: 'Vector columna 2', cls: 'tema' }],
  panels: [{ x: [-5, 5], y: [-5, 5], equal: true, layers: [
    { t: 'poly', pts: (p) => [[0, 0], [num(p, 'a'), num(p, 'c')], [num(p, 'a') + num(p, 'b'), num(p, 'c') + num(p, 'd')], [num(p, 'b'), num(p, 'd')]], cls: 'tema' },
    { t: 'seg', seg: (p) => [0, 0, num(p, 'a'), num(p, 'c')], cls: 'accent', arrow: true },
    { t: 'seg', seg: (p) => [0, 0, num(p, 'b'), num(p, 'd')], cls: 'deriv', arrow: true },
  ] }],
  readouts: (p) => { const D = num(p, 'a') * num(p, 'd') - num(p, 'b') * num(p, 'c'); return [{ k: 'det = ad − bc', v: fmt(D), accent: true }, { k: 'área', v: fmt(Math.abs(D)) }]; },
  lectura: (p) => { const D = num(p, 'a') * num(p, 'd') - num(p, 'b') * num(p, 'c'); return `A = [[${fmt(num(p, 'a'))}, ${fmt(num(p, 'b'))}], [${fmt(num(p, 'c'))}, ${fmt(num(p, 'd'))}]]: det = ${fmt(D)}. ${D === 0 ? 'Los vectores están alineados: el paralelogramo se aplasta, área 0, la matriz no tiene inversa.' : `El área es ${fmt(Math.abs(D))}; el signo ${D > 0 ? 'positivo indica orientación conservada' : 'negativo indica que la orientación se invierte'}.`}`; },
};

// ── leontief · A = [[0.2, 0.3], [0.4, 0.1]] ────────────────────────────────────────────
const leon = (d1: number, d2: number) => { const a = 0.8, b = -0.3, c = -0.4, d = 0.9; const D = a * d - b * c; return [(d * d1 - b * d2) / D, (-c * d1 + a * d2) / D]; };
const leontief: PlotConfig = {
  id: 'leontief', titulo: 'Modelo insumo-producto de Leontief', tema: 8,
  prueba: 'Mueve la demanda final de cada sector: la producción necesaria X = (I − A)⁻¹D se recalcula.',
  params: [{ key: 'd1', label: 'demanda final sector 1', min: 0, max: 300, step: 10, init: 120 }, { key: 'd2', label: 'demanda final sector 2', min: 0, max: 300, step: 10, init: 90 }],
  panels: [{ title: 'Producción de cada sector', x: [0, 3], y: [0, 700], height: 260, layers: [
    { t: 'poly', cls: 'tema', pts: (p) => { const [x1] = leon(num(p, 'd1'), num(p, 'd2')); return [[0.4, 0], [1.2, 0], [1.2, x1], [0.4, x1]]; } },
    { t: 'poly', cls: 'deriv', pts: (p) => { const [, x2] = leon(num(p, 'd1'), num(p, 'd2')); return [[1.8, 0], [2.6, 0], [2.6, x2], [1.8, x2]]; } },
    { t: 'text', at: (p) => [0.8, leon(num(p, 'd1'), num(p, 'd2'))[0] + 20], text: (p) => `X₁ = ${fmt(leon(num(p, 'd1'), num(p, 'd2'))[0], 1)}`, anchor: 'middle' },
    { t: 'text', at: (p) => [2.2, leon(num(p, 'd1'), num(p, 'd2'))[1] + 20], text: (p) => `X₂ = ${fmt(leon(num(p, 'd1'), num(p, 'd2'))[1], 1)}`, anchor: 'middle' },
  ] }],
  extra: () => <p className="ui">A = [[0.2, 0.3], [0.4, 0.1]]: para producir 1 € del sector 1 hacen falta 0.2 € del propio sector 1 y 0.4 € del sector 2.</p>,
  lectura: (p) => { const [x1, x2] = leon(num(p, 'd1'), num(p, 'd2')); return `Para servir una demanda final de ${num(p, 'd1')} y ${num(p, 'd2')}, el sector 1 debe producir ${fmt(x1, 1)} y el sector 2 ${fmt(x2, 1)}: parte de lo producido se consume como insumo intermedio.`; },
};

// ── rouche-frobenius · x + y + z = 3, x + 2y + 3z = 6, 2x + 3y + az = b ─────────────────
const rouche: PlotConfig = {
  id: 'rouche-frobenius', titulo: 'Clasificar antes de resolver (Rouché–Frobenius)', tema: 8,
  prueba: 'Mueve a y b: el veredicto cambia cuando a = 4 (y depende de si b = 9).',
  params: [{ key: 'a', label: 'a', min: 0, max: 8, step: 0.5, init: 5 }, { key: 'b', label: 'b', min: 5, max: 13, step: 0.5, init: 9 }],
  panels: [],
  extra: (p) => { const a = num(p, 'a'), b = num(p, 'b'); const rA = a === 4 ? 2 : 3; const rAb = a === 4 ? (b === 9 ? 2 : 3) : 3; const v = rA === rAb ? (rA === 3 ? 'SCD: solución única' : 'SCI: infinitas soluciones') : 'SI: sin solución'; return <div className="ui"><p>x + y + z = 3 · x + 2y + 3z = 6 · 2x + 3y + {fmt(a)}z = {fmt(b)}</p><p>Tras F₂ ← F₂ − F₁ y F₃ ← F₃ − 2F₁ − F₂ (reducida): la última fila es [0 0 {fmt(a - 4)} | {fmt(b - 9)}]</p><p>rango A = {rA} · rango (A|b) = {rAb} · n = 3 → <strong>{v}</strong></p></div>; },
  lectura: (p) => { const a = num(p, 'a'), b = num(p, 'b'); return a !== 4 ? `Con a = ${fmt(a)} ≠ 4 los dos rangos valen 3 = n: sistema compatible determinado.` : b === 9 ? 'Con a = 4 y b = 9 los dos rangos valen 2 < 3: compatible indeterminado.' : `Con a = 4 y b = ${fmt(b)} ≠ 9, rango A = 2 y rango (A|b) = 3: incompatible.`; },
};

export const configs: Record<string, PlotConfig> = { 'sistema-2x2-rectas': sistema, 'determinante-area': det, leontief, 'rouche-frobenius': rouche };

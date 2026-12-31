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
    if (D !== 0) return `det A = ${fmt(D)} ≠ 0: las rectas se cortan en un único punto (${nice((c1 * b2 - c2 * b1) / D)}, ${nice((a1 * c2 - a2 * c1) / D)}). Sistema compatible determinado.`;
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
  lectura: (p) => { const D = num(p, 'a') * num(p, 'd') - num(p, 'b') * num(p, 'c'); return `A = [[${fmt(num(p, 'a'))}, ${fmt(num(p, 'b'))}], [${fmt(num(p, 'c'))}, ${fmt(num(p, 'd'))}]], det(A) = ${fmt(D)}. ${D === 0 ? 'Los vectores están alineados: el paralelogramo se aplasta, área 0, la matriz no tiene inversa.' : `El área es ${fmt(Math.abs(D))}; el signo ${D > 0 ? 'positivo indica orientación conservada' : 'negativo indica que la orientación se invierte'}.`}`; },
};

export const configs: Record<string, PlotConfig> = { 'sistema-2x2-rectas': sistema, 'determinante-area': det };

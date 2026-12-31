import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { num } from '../core/util';
import { F } from '../core/F';

type F2 = (x: number, y: number) => number;
const SF: Record<string, { f: F2; tex: string; x: [number, number]; y: [number, number]; levels: number[]; fx: F2; fy: F2 }> = {
  parab: { f: (x, y) => x * x + y * y, tex: 'z = x² + y² (paraboloide)', x: [-3, 3], y: [-3, 3], levels: [0.5, 1, 2, 3, 4.5, 6, 8], fx: (x) => 2 * x, fy: (_x, y) => 2 * y },
  silla: { f: (x, y) => x * x - y * y, tex: 'z = x² − y² (silla)', x: [-3, 3], y: [-3, 3], levels: [-6, -4, -2, -0.5, 0.5, 2, 4, 6], fx: (x) => 2 * x, fy: (_x, y) => -2 * y },
  cobb: { f: (L, K) => 20 * L ** 0.6 * K ** 0.4, tex: 'P = 20L^{0.6}K^{0.4} (Cobb–Douglas)', x: [0.1, 20], y: [0.1, 20], levels: [50, 100, 150, 200, 250, 300], fx: (L, K) => 12 * L ** -0.4 * K ** 0.4, fy: (L, K) => 8 * L ** 0.6 * K ** -0.6 },
  coste: { f: (x, y) => 2 * x * x + x * y + y * y + 100, tex: 'c(x, y) = 2x² + xy + y² + 100', x: [-6, 6], y: [-6, 6], levels: [105, 110, 120, 140, 160, 190], fx: (x, y) => 4 * x + y, fy: (x, y) => x + 2 * y },
};
const sf = (p: P) => SF[p.fn as string];

// Isometric wireframe projected into a 2D panel (no WebGL needed; works without JS too once SSR'd).
function iso(f: F2, [x0, x1]: [number, number], [y0, y1]: [number, number], zs: number) {
  const pr = (x: number, y: number) => { const u = (x - x0) / (x1 - x0) - 0.5, v = (y - y0) / (y1 - y0) - 0.5; const z = f(x, y) * zs; return [u - v, (u + v) * 0.5 + z] as [number, number]; };
  return pr;
}
const superficie: PlotConfig = {
  id: 'superficie-y-niveles', titulo: 'z = f(x, y): superficie ↔ curvas de nivel', tema: 7,
  prueba: 'Mueve el punto sobre el mapa de curvas de nivel: en la superficie se marca el mismo punto y su altura.',
  params: [{ key: 'fn', label: 'Superficie', options: Object.entries(SF).map(([v, k]) => ({ v, label: k.tex })), init: 'parab' }, { key: 'x', label: 'x', min: -3, max: 20, step: 0.05, init: 1 }, { key: 'y', label: 'y', min: -3, max: 20, step: 0.05, init: 1 }],
  handles: [{ x: 'x', y: 'y', panel: 1, label: 'Punto (x, y) en el mapa' }],
  panels: [
    { title: 'Superficie (vista isométrica)', x: [-1.1, 1.1], y: [-0.8, 1.2], height: 260, ejes: 'no', layers: [
      ...Array.from({ length: 11 }, (_, i) => ({ t: 'poly' as const, cls: 'muted' as const, fill: false, pts: (p: P) => { const k = sf(p); const zmax = Math.max(...k.levels) * 1.2; const pr = iso(k.f, k.x, k.y, 0.6 / zmax); const xv = k.x[0] + ((k.x[1] - k.x[0]) * i) / 10; const a = Array.from({ length: 21 }, (_, j) => pr(xv, k.y[0] + ((k.y[1] - k.y[0]) * j) / 20)); return [...a, ...[...a].reverse()]; } })),
      ...Array.from({ length: 11 }, (_, i) => ({ t: 'poly' as const, cls: 'tema' as const, fill: false, pts: (p: P) => { const k = sf(p); const zmax = Math.max(...k.levels) * 1.2; const pr = iso(k.f, k.x, k.y, 0.6 / zmax); const yv = k.y[0] + ((k.y[1] - k.y[0]) * i) / 10; const a = Array.from({ length: 21 }, (_, j) => pr(k.x[0] + ((k.x[1] - k.x[0]) * j) / 20, yv)); return [...a, ...[...a].reverse()]; } })),
      { t: 'point', cls: 'accent', at: (p) => { const k = sf(p); const zmax = Math.max(...k.levels) * 1.2; return iso(k.f, k.x, k.y, 0.6 / zmax)(num(p, 'x'), num(p, 'y')); } },
    ] },
    { title: 'Curvas de nivel f(x, y) = k', x: (p) => sf(p).x, y: (p) => sf(p).y, height: 320, equal: true, layers: [
      { t: 'contour', f: (x, y, p) => sf(p).f(x, y), levels: (p) => sf(p).levels },
      { t: 'seg', seg: (p) => { const k = sf(p); const x = num(p, 'x'), y = num(p, 'y'); const gx = k.fx(x, y), gy = k.fy(x, y); const n = Math.hypot(gx, gy) || 1; const s = (k.x[1] - k.x[0]) * 0.12; return [x, y, x + (gx / n) * s, y + (gy / n) * s]; }, cls: 'accent', arrow: true },
    ] },
  ],
  readouts: (p) => { const k = sf(p); const x = num(p, 'x'), y = num(p, 'y'); return [{ k: 'f(x, y)', v: fmt(k.f(x, y)), accent: true }, { k: 'f_x', v: fmt(k.fx(x, y)) }, { k: 'f_y', v: fmt(k.fy(x, y)) }]; },
  lectura: (p) => { const k = sf(p); const x = num(p, 'x'), y = num(p, 'y'); return `En (${fmt(x)}, ${fmt(y)}) la altura es ${fmt(k.f(x, y))}. Las curvas de nivel son los cortes horizontales de la superficie; la flecha roja (el gradiente) apunta hacia donde f sube más rápido y es perpendicular a la curva de nivel.`; },
};

// ── corte-parcial ──────────────────────────────────────────────────────────────────────
const cf: F2 = (x, y) => x * x * y + 3 * y * y; // f(x,y) = x²y + 3y²
const corte: PlotConfig = {
  id: 'corte-parcial', titulo: 'La derivada parcial es una pendiente en un corte', tema: 7,
  prueba: 'Fija y (o x) y mira la curva del corte: su pendiente en el punto es la derivada parcial.',
  params: [{ key: 'dir', label: 'Corte', options: [{ v: 'x', label: 'fijo y = y₀ → ∂f/∂x' }, { v: 'y', label: 'fijo x = x₀ → ∂f/∂y' }], init: 'x' }, { key: 'x', label: 'x₀', min: -3, max: 3, step: 0.1, init: 1 }, { key: 'y', label: 'y₀', min: -3, max: 3, step: 0.1, init: 2 }],
  handles: [{ x: 'x', y: 'y', label: 'Punto (x₀, y₀)' }],
  panels: [
    { title: 'Mapa de f(x, y) = x²y + 3y² con la recta de corte', x: [-3, 3], y: [-3, 3], equal: true, height: 300, layers: [
      { t: 'contour', f: (x, y) => cf(x, y), levels: () => [-6, -2, 0, 2, 6, 12, 20, 30] },
      { t: 'hline', y: (p) => num(p, 'y'), cls: 'accent', dash: false, when: (p) => p.dir === 'x' },
      { t: 'vline', x: (p) => num(p, 'x'), cls: 'accent', dash: false, when: (p) => p.dir === 'y' },
    ] },
    { title: (p) => (p.dir === 'x' ? `Corte y = ${fmt(num(p, 'y'))}: z = f(x, y₀)` : `Corte x = ${fmt(num(p, 'x'))}: z = f(x₀, y)`), x: [-3, 3], y: [-15, 45], height: 240, layers: [
      { t: 'curve', f: (s, p) => (p.dir === 'x' ? cf(s, num(p, 'y')) : cf(num(p, 'x'), s)) },
      { t: 'line', m: (p) => (p.dir === 'x' ? 2 * num(p, 'x') * num(p, 'y') : num(p, 'x') ** 2 + 6 * num(p, 'y')), at: (p) => [p.dir === 'x' ? num(p, 'x') : num(p, 'y'), cf(num(p, 'x'), num(p, 'y'))], cls: 'accent' },
      { t: 'point', at: (p) => [p.dir === 'x' ? num(p, 'x') : num(p, 'y'), cf(num(p, 'x'), num(p, 'y'))], cls: 'accent' },
    ] },
  ],
  readouts: (p) => { const x = num(p, 'x'), y = num(p, 'y'); return [{ k: 'f_x = 2xy', v: fmt(2 * x * y), accent: p.dir === 'x' }, { k: 'f_y = x² + 6y', v: fmt(x * x + 6 * y), accent: p.dir === 'y' }]; },
  lectura: (p) => { const x = num(p, 'x'), y = num(p, 'y'); return p.dir === 'x' ? `Fijando y = ${fmt(y)}, f se convierte en una función de x; su pendiente en x = ${fmt(x)} es ∂f/∂x = 2xy = ${fmt(2 * x * y)}.` : `Fijando x = ${fmt(x)}, f es una función de y; su pendiente en y = ${fmt(y)} es ∂f/∂y = x² + 6y = ${fmt(x * x + 6 * y)}.`; },
};

// ── clasificador-puntos-criticos ───────────────────────────────────────────────────────
const CP: Record<string, { f: F2; tex: string; pts: { x: number; y: number; fxx: number; fyy: number; fxy: number }[]; levels: number[]; r: number }> = {
  min: { f: (x, y) => x * x + y * y - 4 * x + 2 * y, tex: 'f = x² + y² − 4x + 2y', pts: [{ x: 2, y: -1, fxx: 2, fyy: 2, fxy: 0 }], levels: [-4.5, -4, -3, -1, 1, 4, 8], r: 4 },
  silla: { f: (x, y) => x * x - y * y, tex: 'f = x² − y²', pts: [{ x: 0, y: 0, fxx: 2, fyy: -2, fxy: 0 }], levels: [-6, -3, -1, 1, 3, 6], r: 3 },
  dos: { f: (x, y) => x ** 3 - 3 * x + y * y, tex: 'f = x³ − 3x + y²', pts: [{ x: 1, y: 0, fxx: 6, fyy: 2, fxy: 0 }, { x: -1, y: 0, fxx: -6, fyy: 2, fxy: 0 }], levels: [-2, -1, 0, 1, 2, 3, 5], r: 2.5 },
  ben: { f: (x, y) => 40 * x + 50 * y - (x * x + x * y + y * y), tex: 'B = 40x + 50y − (x² + xy + y²)', pts: [{ x: 10, y: 20, fxx: -2, fyy: -2, fxy: -1 }], levels: [300, 450, 550, 620, 670, 695], r: 25 },
};
const verdict = (k: { fxx: number; fyy: number; fxy: number }) => { const D = k.fxx * k.fyy - k.fxy ** 2; return { D, v: D < 0 ? 'punto silla' : D === 0 ? 'no concluyente' : k.fxx > 0 ? 'mínimo relativo' : 'máximo relativo' }; };
const clasificador: PlotConfig = {
  id: 'clasificador-puntos-criticos', titulo: 'Máximo, mínimo o punto silla', tema: 7,
  prueba: 'Elige una función: los puntos críticos se marcan en el mapa y la prueba D decide.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(CP).map(([v, k]) => ({ v, label: k.tex })), init: 'dos' }],
  panels: [{ x: (p) => { const k = CP[p.fn as string]; const c = k.pts[0]; return [c.x - k.r, c.x + k.r]; }, y: (p) => { const k = CP[p.fn as string]; const c = k.pts[0]; return [c.y - k.r, c.y + k.r]; }, equal: true, layers: [
    { t: 'contour', f: (x, y, p) => CP[p.fn as string].f(x, y), levels: (p) => CP[p.fn as string].levels },
    ...[0, 1].map((i) => ({ t: 'point' as const, cls: 'accent' as const, at: (p: P) => [CP[p.fn as string].pts[i].x, CP[p.fn as string].pts[i].y] as [number, number], when: (p: P) => CP[p.fn as string].pts.length > i, label: (p: P) => verdict(CP[p.fn as string].pts[i]).v })),
  ] }],
  extra: (p) => <table className="sign-table"><caption className="ui"><F s="D = f_xx·f_yy − (f_xy)²" /></caption><thead><tr><th scope="col">punto</th>{['f_xx', 'f_yy', 'f_xy'].map((h) => <th key={h} scope="col"><F s={h} /></th>)}<th scope="col">D</th><th scope="col">veredicto</th></tr></thead><tbody>{CP[p.fn as string].pts.map((k, i) => { const v = verdict(k); return <tr key={i}><td>({fmt(k.x)}, {fmt(k.y)})</td><td>{fmt(k.fxx)}</td><td>{fmt(k.fyy)}</td><td>{fmt(k.fxy)}</td><td>{fmt(v.D)}</td><td>{v.v}</td></tr>; })}</tbody></table>,
  lectura: (p) => { const k = CP[p.fn as string]; return `${k.tex}: ${k.pts.map((c) => { const v = verdict(c); return `en (${fmt(c.x)}, ${fmt(c.y)}) D = ${fmt(v.D)} → ${v.v}${p.fn === 'ben' ? `, B = ${fmt(k.f(c.x, c.y))}` : ''}`; }).join('; ')}. Curvas de nivel cerradas (óvalos) rodean máximos o mínimos; en una silla se cruzan como hipérbolas.`; },
};

// ── lagrange-tangencia · P = 50√(LK), 20L + 80K = 16000 ────────────────────────────────
const Pq = (L: number, K: number) => 50 * Math.sqrt(L * K);
const lagrange: PlotConfig = {
  id: 'lagrange-tangencia', titulo: 'Multiplicadores de Lagrange: la tangencia', tema: 7,
  prueba: 'Desliza el punto por la recta presupuestaria: la producción sube y baja; en el óptimo la isocuanta toca la recta.',
  params: [{ key: 'L', label: 'trabajo L', min: 20, max: 780, step: 5, init: 200 }, { key: 'k', label: 'presupuesto (€)', min: 8000, max: 24000, step: 1000, init: 16000 }],
  handles: [{ x: 'L', yOf: (p) => (num(p, 'k') - 20 * num(p, 'L')) / 80, label: 'Punto sobre la recta presupuestaria' }],
  panels: [{ title: 'Isocuantas 50√(LK) = P y recta 20L + 80K = presupuesto', x: [0, 1000], y: [0, 260], xLabel: 'L', yLabel: 'K', layers: [
    { t: 'contour', f: (L, K) => Pq(L, K), levels: () => [4000, 7000, 10000, 13000, 16000] },
    { t: 'curve', f: (L, p) => (num(p, 'k') - 20 * L) / 80, cls: 'accent' },
    { t: 'curve', f: (L, p) => { const P0 = Pq(num(p, 'L'), (num(p, 'k') - 20 * num(p, 'L')) / 80); return (P0 / 50) ** 2 / L; }, cls: 'deriv', dash: true, from: () => 5 },
    { t: 'point', at: (p) => [num(p, 'k') / 40, num(p, 'k') / 160], cls: 'good', label: (p) => `óptimo (${fmt(num(p, 'k') / 40, 0)}, ${fmt(num(p, 'k') / 160, 0)})` },
  ] }],
  readouts: (p) => { const L = num(p, 'L'), K = (num(p, 'k') - 20 * L) / 80; return [{ k: 'K', v: fmt(K, 1) }, { k: 'P', v: fmt(Pq(L, Math.max(0, K)), 0), accent: true }, { k: 'λ', v: '0.625' }]; },
  presets: [{ label: 'Ir al óptimo', values: { L: 400, k: 16000 } }],
  lectura: (p) => { const L = num(p, 'L'), k = num(p, 'k'), K = (k - 20 * L) / 80; return `Con L = ${fmt(L)} y K = ${fmt(K, 1)} se gasta todo el presupuesto (${fmt(k, 0)} €) y se producen ${fmt(Pq(L, Math.max(0, K)), 0)} unidades. El máximo está en L = ${fmt(k / 40, 0)}, K = ${fmt(k / 160, 0)} (P = ${fmt(Pq(k / 40, k / 160), 0)}), donde la isocuanta es tangente a la recta. λ = 0.625: cada euro extra de presupuesto añade unas 0.625 unidades.`; },
};

export const configs: Record<string, PlotConfig> = {
  'superficie-y-niveles': superficie, 'corte-parcial': corte, 'clasificador-puntos-criticos': clasificador, 'lagrange-tangencia': lagrange,
};

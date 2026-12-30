import { Fragment } from 'react';
import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { F } from '../core/F';
import { S, nice, num, roots } from '../core/util';

// ── acercarse-sin-tocar · C(x) = 0.18(x² − 2500)/(x − 50) ───────────────────────────────
const Cm = (x: number) => 0.18 * (x * x - 2500) / (x - 50);
const acercarse: PlotConfig = {
  id: 'acercarse-sin-tocar', titulo: 'El límite como acercamiento', tema: 3,
  prueba: 'Acerca x a 50 por la izquierda o por la derecha y mira la tabla: C(x) se acerca a 18 aunque en 50 no hay valor.',
  params: [{ key: 'h', label: 'distancia a 50', min: 0.001, max: 10, step: 0.001, init: 5, fmt: (v) => String(+v.toFixed(3)) }, { key: 'lado', label: 'Lado', options: [{ v: 'izq', label: 'por la izquierda' }, { v: 'der', label: 'por la derecha' }], init: 'izq' }],
  panels: [{ title: 'C(x) = 0.18(x² − 2500)/(x − 50)', x: [35, 65], y: [14, 22], xLabel: 'x', yLabel: 'C', layers: [
    { t: 'curve', f: Cm },
    { t: 'point', at: () => [50, 18], open: true, label: () => 'sin valor en x = 50' },
    { t: 'point', at: (p) => { const x = 50 + (p.lado === 'izq' ? -1 : 1) * num(p, 'h'); return [x, Cm(x)]; }, cls: 'accent' },
    { t: 'hline', y: () => 18, cls: 'accent', label: () => 'límite 18' },
  ] }],
  extra: () => (
    <table className="mini-table mini-table--lados"><caption className="ui">Tabla de valores</caption>
      <thead><tr><th scope="colgroup" colSpan={2}>por la izquierda</th><th scope="colgroup" colSpan={2}>por la derecha</th></tr>
        <tr>{[0, 1].map((k) => <Fragment key={k}><th scope="col">x</th><th scope="col">C(x)</th></Fragment>)}</tr></thead>
      <tbody>{[10, 1, 0.1, 0.01, 0.001].map((h) => <tr key={h}>{[-h, h].map((d) => <Fragment key={d}><td>{fmt(50 + d, 3)}</td><td>{fmt(Cm(50 + d), 4)}</td></Fragment>)}</tr>)}
        <tr>{[0, 1].map((k) => <Fragment key={k}><td><strong>→ 50</strong></td><td><strong>→ 18</strong></td></Fragment>)}</tr></tbody>
    </table>
  ),
  actions: [{ label: 'Acerca ×10', run: (p, set) => set({ h: Math.max(0.001, num(p, 'h') / 10) }) }],
  lectura: (p) => { const x = 50 + (p.lado === 'izq' ? -1 : 1) * num(p, 'h'); return `En x = ${fmt(x, 3)} el coste medio vale ${fmt(Cm(x), 4)}. Por la izquierda y por la derecha C(x) se acerca a 18, aunque en x = 50 no hay valor: lím C(x) = 18.`; },
};

// ── limites-laterales ──────────────────────────────────────────────────────────────────
const LL: Record<string, { f: (x: number) => number; tex: string; a: number; x: [number, number]; y: [number, number] }> = {
  com: { f: (x) => (x < 0 ? -1 : 1), tex: 'C(x) = −1 si x < 0; 1 si x ≥ 0', a: 0, x: [-4, 4], y: [-2, 2] },
  cow: { f: (x) => (x <= 10 ? 150 + 10 * x : 200 + 8 * x), tex: 'M(x) = 150 + 10x si x ≤ 10; 200 + 8x si x > 10', a: 10, x: [0, 20], y: [100, 400] },
  hueco: { f: (x) => (x * x - 4) / (x - 2), tex: 'f(x) = (x² − 4)/(x − 2)', a: 2, x: [-1, 5], y: [-1, 8] },
};
const llF = (p: P) => LL[p.fn as string];
const lat = (p: P) => { const k = llF(p); return { L: k.f(k.a - 1e-7), R: k.f(k.a + 1e-7) }; };
const laterales: PlotConfig = {
  id: 'limites-laterales', titulo: 'Límites laterales: ¿coinciden?', tema: 3,
  prueba: 'Acerca las dos flechas al punto a: si llegan a la misma altura, el límite existe.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(LL).map(([v, k]) => ({ v, label: k.tex })), init: 'cow' }, { key: 'h', label: 'distancia a a', min: 0.01, max: 3, step: 0.01, init: 2 }],
  panels: [{ title: (p) => llF(p).tex, x: (p) => llF(p).x, y: (p) => llF(p).y, layers: [
    { t: 'curve', f: (x, p) => llF(p).f(x) },
    { t: 'point', at: (p) => [llF(p).a - num(p, 'h'), llF(p).f(llF(p).a - num(p, 'h'))], cls: 'deriv', label: () => 'izq.' },
    { t: 'point', at: (p) => [llF(p).a + num(p, 'h'), llF(p).f(llF(p).a + num(p, 'h'))], cls: 'accent', label: () => 'der.' },
    { t: 'vline', x: (p) => llF(p).a },
  ] }],
  readouts: (p) => { const { L, R } = lat(p); return [{ k: 'lím izq.', v: fmt(L) }, { k: 'lím der.', v: fmt(R) }, { k: '¿coinciden?', v: Math.abs(L - R) < 1e-4 ? 'sí: el límite existe' : 'no: el límite no existe', accent: true }]; },
  lectura: (p) => { const { L, R } = lat(p); const a = llF(p).a; return `Al acercarse a x = ${a} por la izquierda la función tiende a ${fmt(L)} y por la derecha a ${fmt(R)}. ${Math.abs(L - R) < 1e-4 ? `Coinciden: lím = ${fmt(L)}.` : 'No coinciden: el límite en ese punto no existe (hay un salto).'}`; },
};

// ── cero-entre-cero ────────────────────────────────────────────────────────────────────
const CZ: Record<string, { f: (x: number) => number; simp: (x: number) => number; tex: string; fact: string; sust: string; a: number; L: number }> = {
  a: { f: (x) => (x * x - 4) / (x - 2), simp: (x) => x + 2, tex: '(x² − 4)/(x − 2)', fact: '((x − 2)(x + 2))/(x − 2) = x + 2', sust: '(2² − 4)/(2 − 2)', a: 2, L: 4 },
  b: { f: (x) => (x * x + x - 6) / (x - 2), simp: (x) => x + 3, tex: '(x² + x − 6)/(x − 2)', fact: '((x − 2)(x + 3))/(x − 2) = x + 3', sust: '(2² + 2 − 6)/(2 − 2)', a: 2, L: 5 },
};
const ceroCero: PlotConfig = {
  id: 'cero-entre-cero', titulo: 'La forma 0/0 y el agujero', tema: 3,
  prueba: 'Pulsa «Factorizar» y mira cómo (x − 2) se cancela: la gráfica es una recta con un agujero.',
  params: [{ key: 'fn', label: 'Límite', options: Object.entries(CZ).map(([v, k]) => ({ v, label: `lím_{x→2} ${k.tex}` })), init: 'a' }, { key: 'fact', label: 'Factorizar y simplificar', bool: true, init: false }],
  panels: [{ x: [-2, 5], y: [-1, 9], layers: [
    { t: 'curve', f: (x, p) => CZ[p.fn as string].f(x) },
    { t: 'point', at: (p) => [2, CZ[p.fn as string].L], open: true, label: (p) => `(2, ${CZ[p.fn as string].L}) no pertenece` },
  ] }],
  extra: (p) => { const k = CZ[p.fn as string]; return <div className="ui"><p>Sustituir: <F s={k.sust} /> = <strong>0/0</strong> → indeterminado.</p>{p.fact && <p>Factorizar: <F s={k.fact} /> → lím = <strong>{k.L}</strong></p>}<p>Comprobación Casio: f(2.001) = {fmt(k.f(2.001), 4)}</p></div>; },
  lectura: (p) => { const k = CZ[p.fn as string]; return p.fact ? `Al factorizar, ${k.fact}: fuera de x = 2 la función es una recta, así que el límite es ${k.L}. En x = 2 hay un agujero.` : `Al sustituir x = 2 sale 0/0: no es el resultado sino una señal de que hay que simplificar. Con x = 2.001 sale ${fmt(k.f(2.001), 4)}, muy cerca de ${k.L}.`; },
};

// ── terminos-dominantes ────────────────────────────────────────────────────────────────
const TD: Record<string, { f: (x: number) => number; tex: string; L: number; why: string }> = {
  cuota: { f: (x) => (80 * x + 5) / (x + 1), tex: '(80x + 5)/(x + 1)', L: 80, why: '80x/x = 80' },
  cubo: { f: (x) => (6 * x ** 3 + x) / (2 * x ** 3 - 5 * x * x), tex: '(6x³ + x)/(2x³ − 5x²)', L: 3, why: '6x³/2x³ = 3' },
  medio: { f: (x) => (4 * x * x - 1) / (8 * x * x + 3 * x), tex: '(4x² − 1)/(8x² + 3x)', L: 0.5, why: '4x²/8x² = 1/2 (el de arriba va arriba)' },
  cero: { f: (x) => (3 * x + 2) / (x * x + 1), tex: '(3x + 2)/(x² + 1)', L: 0, why: '3x/x² = 3/x → 0' },
};
const dominantes: PlotConfig = {
  id: 'terminos-dominantes', titulo: 'Límites al infinito: mandan los jefes', tema: 3,
  prueba: 'Empuja x hacia la derecha: solo los términos dominantes importan y la curva se pega a su asíntota.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(TD).map(([v, k]) => ({ v, label: k.tex })), init: 'cuota' }, { key: 'x', label: 'x', min: 1, max: 1000, step: 1, init: 10 }],
  handles: [{ x: 'x', yOf: (p) => TD[p.fn as string].f(num(p, 'x')), label: 'x grande' }],
  panels: [{ x: [0, 1000], y: (p) => { const L = TD[p.fn as string].L; return [Math.min(0, L - 2), L === 80 ? 90 : L + 3]; }, layers: [
    { t: 'curve', f: (x, p) => TD[p.fn as string].f(x), from: () => 2 },
    { t: 'hline', y: (p) => TD[p.fn as string].L, cls: 'accent', label: (p) => `y = ${nice(TD[p.fn as string].L)}` },
  ] }],
  readouts: (p) => [{ k: 'f(x)', v: fmt(TD[p.fn as string].f(num(p, 'x')), 4) }, { k: 'límite', v: nice(TD[p.fn as string].L), accent: true }],
  lectura: (p) => { const k = TD[p.fn as string]; const x = num(p, 'x'); return `Con x = ${fmt(x)}, f(x) = ${fmt(k.f(x), 4)}. Para x muy grande solo cuentan los términos de mayor grado: ${k.why}. Asíntota horizontal y = ${nice(k.L)}.`; },
};

// ── continuidad-3-condiciones ──────────────────────────────────────────────────────────
const CT: Record<string, { f: (x: number) => number; tex: string; a: number; fa: number | null; L: number | null; tipo: string; x: [number, number]; y: [number, number] }> = {
  hueco: { f: (x) => (x + 3) / (x * x - x - 6), tex: '(x + 3)/(x² − x − 6) en a = −2', a: -2, fa: null, L: null, tipo: 'infinita (asíntota vertical)', x: [-5, 2], y: [-6, 6] },
  evit: { f: (x) => (x * x - 9) / (x - 3), tex: '(x² − 9)/(x − 3) en a = 3', a: 3, fa: null, L: 6, tipo: 'evitable (agujero)', x: [0, 6], y: [0, 10] },
  salto: { f: (x) => (x <= 1 ? 6 : x <= 5 ? 9 : 12), tex: 'Tarifa 6/9/12 € en a = 1', a: 1, fa: 6, L: null, tipo: 'de salto', x: [0, 8], y: [0, 14] },
  cont: { f: (x) => x * x - 1, tex: 'x² − 1 en a = 2', a: 2, fa: 3, L: 3, tipo: 'continua', x: [-1, 4], y: [-2, 12] },
};
const continuidad: PlotConfig = {
  id: 'continuidad-3-condiciones', titulo: '¿Continua en a? Las tres condiciones', tema: 3,
  prueba: 'Elige una función y comprueba las tres luces: f(a) existe · el límite existe · son iguales.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(CT).map(([v, k]) => ({ v, label: k.tex })), init: 'evit' }],
  panels: [{ x: (p) => CT[p.fn as string].x, y: (p) => CT[p.fn as string].y, layers: [
    { t: 'curve', f: (x, p) => CT[p.fn as string].f(x) },
    { t: 'vline', x: (p) => CT[p.fn as string].a },
    { t: 'point', at: (p) => [CT[p.fn as string].a, CT[p.fn as string].L ?? 0], open: true, when: (p) => p.fn === 'evit' },
  ] }],
  extra: (p) => { const k = CT[p.fn as string]; const c1 = k.fa !== null, c2 = k.L !== null, c3 = c1 && c2 && k.fa === k.L; const Li = ({ ok, t }: { ok: boolean; t: string }) => <li className={ok ? 'pos' : 'neg'}>{ok ? '✓' : '✕'} <F s={t} /></li>; return <ul className="ui luces"><Li ok={c1} t={`f(a) existe${c1 ? ` (= ${k.fa})` : ''}`} /><Li ok={c2} t={`lím_{x→a} f(x) existe${c2 ? ` (= ${k.L})` : ''}`} /><Li ok={c3} t="son iguales" /><li><strong>Veredicto:</strong> {k.tipo}</li></ul>; },
  lectura: (p) => { const k = CT[p.fn as string]; return `En ${k.tex}: ${k.fa === null ? 'f(a) no existe' : `f(a) = ${k.fa}`}; ${k.L === null ? 'el límite no existe' : `el límite vale ${k.L}`}. Discontinuidad: ${k.tipo}.`; },
};

// ── puntos-de-prueba · desigualdades no lineales ────────────────────────────────────────
const PP: Record<string, { f: (x: number) => number; tex: string; op: '>' | '≥' | '<' | '≤'; holes: number[]; x: [number, number]; y: [number, number] }> = {
  a: { f: (x) => x * x - 3 * x - 4, tex: 'x² − 3x − 4 > 0', op: '>', holes: [], x: [-4, 7], y: [-8, 12] },
  b: { f: (x) => x ** 3 - 4 * x, tex: 'x³ − 4x ≤ 0', op: '≤', holes: [], x: [-3.5, 3.5], y: [-10, 10] },
  c: { f: (x) => (x - 3) / (x + 2), tex: '(x − 3)/(x + 2) ≥ 0', op: '≥', holes: [-2], x: [-8, 8], y: [-5, 5] },
  d: { f: (x) => -x * x + 20 * x - 75, tex: 'B(x) = −x² + 20x − 75 > 0', op: '>', holes: [], x: [0, 20], y: [-80, 40] },
};
function signos(k: typeof PP[string]) {
  const z = roots(k.f, k.x[0], k.x[1]).filter((r) => Math.abs(k.f(r)) < 1e-6);
  const cuts = [...new Set([...z, ...k.holes])].sort((a, b) => a - b);
  const edges = [-Infinity, ...cuts, Infinity];
  const iv = edges.slice(0, -1).map((a, i) => { const b = edges[i + 1]; const t = !Number.isFinite(a) ? b - 1 : !Number.isFinite(b) ? a + 1 : (a + b) / 2; const v = k.f(t); const ok = k.op === '>' || k.op === '≥' ? v > 0 : v < 0; return { a, b, t, v, ok }; });
  const closed = (x: number) => (k.op === '≥' || k.op === '≤') && !k.holes.includes(x);
  const sol = iv.filter((i) => i.ok).map((i) => `${Number.isFinite(i.a) && closed(i.a) ? '[' : '('}${Number.isFinite(i.a) ? nice(i.a) : '−∞'}, ${Number.isFinite(i.b) ? nice(i.b) : '∞'}${Number.isFinite(i.b) && closed(i.b) ? ']' : ')'}`);
  return { cuts, iv, sol: sol.join(' ∪ ') };
}
const puntosPrueba: PlotConfig = {
  id: 'puntos-de-prueba', titulo: 'Desigualdades no lineales: puntos de prueba', tema: 3,
  prueba: 'Los ceros y discontinuidades parten la recta; en cada trozo se prueba un punto y se lee el signo.',
  params: [{ key: 'fn', label: 'Desigualdad', options: Object.entries(PP).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }],
  panels: [{ x: (p) => PP[p.fn as string].x, y: (p) => PP[p.fn as string].y, layers: [
    { t: 'area', f: (x, p) => { const k = PP[p.fn as string]; const v = k.f(x); return (k.op === '>' || k.op === '≥' ? v > 0 : v < 0) && Number.isFinite(v) ? Math.max(Math.min(v, 1e3), -1e3) : 0; }, from: (p) => PP[p.fn as string].x[0], to: (p) => PP[p.fn as string].x[1], cls: 'good' },
    { t: 'curve', f: (x, p) => PP[p.fn as string].f(x) },
    ...[0, 1, 2].map((i) => ({ t: 'point' as const, cls: 'accent' as const, at: (p: P) => [signos(PP[p.fn as string]).cuts[i], 0] as [number, number], open: true, when: (p: P) => signos(PP[p.fn as string]).cuts.length > i, label: (p: P) => nice(signos(PP[p.fn as string]).cuts[i]) })),
  ] }],
  extra: (p) => { const { iv, sol } = signos(PP[p.fn as string]); return <><table className="sign-table"><caption className="ui">Tabla de puntos de prueba</caption><thead><tr><th scope="col">intervalo</th>{iv.map((i, j) => <th key={j} scope="col">({Number.isFinite(i.a) ? nice(i.a) : '−∞'}, {Number.isFinite(i.b) ? nice(i.b) : '∞'})</th>)}</tr></thead><tbody><tr><th scope="row">prueba</th>{iv.map((i, j) => <td key={j}>x = {nice(i.t)}</td>)}</tr><tr><th scope="row">signo</th>{iv.map((i, j) => <td key={j}><S v={i.v} /></td>)}</tr><tr><th scope="row">¿cumple?</th>{iv.map((i, j) => <td key={j}>{i.ok ? '✓' : '✕'}</td>)}</tr></tbody></table><p className="ui"><strong>Solución:</strong> {sol}</p></>; },
  lectura: (p) => { const k = PP[p.fn as string]; const { cuts, sol } = signos(k); return `Para ${k.tex} los puntos de corte son ${cuts.map(nice).join(', ')}. Probando un valor en cada intervalo, la solución es ${sol}.`; },
};

// ── asintota-vertical · C(t) = 500/t ───────────────────────────────────────────────────
const asintota: PlotConfig = {
  id: 'asintota-vertical', titulo: 'Límites infinitos: el pedido urgente', tema: 3,
  prueba: 'Acerca el plazo t a 0: el coste C(t) = 500/t se dispara.',
  params: [{ key: 't', label: 'plazo t (días)', min: 0.05, max: 10, step: 0.05, init: 4 }],
  handles: [{ x: 't', yOf: (p) => 500 / num(p, 't'), label: 'Plazo t' }],
  panels: [{ x: [0, 10], y: [0, 2000], xLabel: 't', yLabel: '€', layers: [
    { t: 'curve', f: (t) => 500 / t, from: () => 0.01 }, { t: 'vline', x: () => 0, cls: 'accent' },
  ] }],
  readouts: (p) => [{ k: 'C(t)', v: `${fmt(500 / num(p, 't'))} €`, accent: true }],
  lectura: (p) => `Con un plazo de ${fmt(num(p, 't'))} días el coste es ${fmt(500 / num(p, 't'))} €. Cuando t → 0⁺, C(t) → +∞: x = 0 es una asíntota vertical (k/0).`,
};

// ── numero-e ───────────────────────────────────────────────────────────────────────────
const numeroE: PlotConfig = {
  id: 'numero-e', titulo: '(1 + 1/n)ⁿ → e', tema: 3,
  prueba: 'Aumenta n (capitalizaciones por año): el factor se estabiliza en e ≈ 2.71828.',
  params: [{ key: 'k', label: 'log₁₀ n', min: 0, max: 6, step: 0.1, init: 0, fmt: (v) => `n = ${Math.round(10 ** v).toLocaleString('es-ES')}` }],
  panels: [{ x: [0, 6], y: [1.9, 2.8], xLabel: 'log₁₀ n', layers: [
    { t: 'curve', f: (k) => (1 + 10 ** -k) ** (10 ** k) },
    { t: 'hline', y: () => Math.E, cls: 'accent', label: () => 'e' },
    { t: 'point', at: (p) => { const n = Math.round(10 ** num(p, 'k')); return [Math.log10(n), (1 + 1 / n) ** n]; }, cls: 'accent' }, // on the curve: n is a whole number
  ] }],
  readouts: (p) => { const n = Math.round(10 ** num(p, 'k')); return [{ k: '(1 + 1/n)ⁿ', v: fmt((1 + 1 / n) ** n, 6), accent: true }]; },
  lectura: (p) => { const n = Math.round(10 ** num(p, 'k')); return `Con n = ${n.toLocaleString('es-ES')} capitalizaciones, 1 € al 100 % anual se convierte en ${fmt((1 + 1 / n) ** n, 6)} €. Al crecer n el valor se acerca a e = 2.718281…: es la capitalización continua.`; },
};

export const configs: Record<string, PlotConfig> = {
  'acercarse-sin-tocar': acercarse, 'limites-laterales': laterales, 'cero-entre-cero': ceroCero, 'terminos-dominantes': dominantes,
  'continuidad-3-condiciones': continuidad, 'puntos-de-prueba': puntosPrueba, 'asintota-vertical': asintota, 'numero-e': numeroE,
};

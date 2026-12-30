import type { ReactNode } from 'react';
import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { F } from '../core/F';
import { nice, num } from '../core/util';

// ── leyes-exponentes ───────────────────────────────────────────────────────────────────
const menos = (v: number) => String(v).replace('-', '−');
const LEY: Record<string, { tex: (m: number, n: number) => string; res: (m: number, n: number) => string; regla: string; val: (a: number, m: number, n: number) => number }> = {
  prod: { tex: (m, n) => `a^{${m}} · a^{${n}}`, res: (m, n) => `a^{${m + n}}`, regla: 'Producto: se suman los exponentes', val: (a, m, n) => a ** (m + n) },
  coc: { tex: (m, n) => `a^{${m}}/a^{${n}}`, res: (m, n) => `a^{${menos(m - n)}}`, regla: 'Cociente: se restan los exponentes', val: (a, m, n) => a ** (m - n) },
  pot: { tex: (m, n) => `(a^{${m}})^{${n}}`, res: (m, n) => `a^{${m * n}}`, regla: 'Potencia de potencia: se multiplican', val: (a, m, n) => a ** (m * n) },
  neg: { tex: (_m, n) => `a^{−${n}}`, res: (_m, n) => `1/a^{${n}}`, regla: 'Exponente negativo: recíproco', val: (a, _m, n) => a ** -n },
  frac: { tex: (m, n) => `a^{${m}/${n}}`, res: (m, n) => (n === 1 ? `a^{${m}}` : `${['', '', '³', '⁴'][n - 1]}√(a^{${m}})`), regla: 'Exponente fraccionario: raíz', val: (a, m, n) => a ** (m / n) },
};
const leyes: PlotConfig = {
  id: 'leyes-exponentes', titulo: 'Potencias como bloques', tema: 1,
  prueba: 'Elige una ley y mueve m y n: los bloques muestran cuántos factores a hay.',
  params: [{ key: 'ley', label: 'Ley', options: Object.entries(LEY).map(([v, k]) => ({ v, label: k.regla })), init: 'prod' }, { key: 'm', label: 'm', min: 1, max: 5, step: 1, init: 3 }, { key: 'n', label: 'n', min: 1, max: 4, step: 1, init: 2 }],
  panels: [],
  extra: (p) => {
    const m = num(p, 'm'), n = num(p, 'n'); const k = LEY[p.ley as string];
    const blocks = (c: number, cls: string, key: string) => Array.from({ length: Math.max(0, c) }, (_, i) => <span key={`${key}${i}`} className={`lx ${cls}`}>a</span>);
    let vis: ReactNode = null;
    if (p.ley === 'prod') vis = <><span className="lx-fila">{blocks(m, 'lx--a', 'm')}</span> · <span className="lx-fila">{blocks(n, 'lx--b', 'n')}</span> = <span className="lx-fila">{blocks(m, 'lx--a', 'r')}{blocks(n, 'lx--b', 's')}</span></>;
    else if (p.ley === 'coc') vis = <><span className="lx-fila">{blocks(m, 'lx--a', 'm')}</span> / <span className="lx-fila">{blocks(n, 'lx--b', 'n')}</span> → se tachan {Math.min(m, n)} → {m >= n ? <span className="lx-fila">{blocks(m - n, 'lx--a', 'r')}</span> : <>1 / <span className="lx-fila">{blocks(n - m, 'lx--b', 'r')}</span></>}</>;
    else if (p.ley === 'pot') vis = <>{Array.from({ length: n }, (_, g) => <span key={g} className="lx-fila lx-grupo">{blocks(m, g % 2 ? 'lx--b' : 'lx--a', `g${g}`)}</span>)} → {m * n} factores</>;
    else if (p.ley === 'neg') vis = <><F s={`a^{−${n}} = 1 /`} /> <span className="lx-fila">{blocks(n, 'lx--b', 'n')}</span></>;
    else vis = <F s={`a^{${m}/${n}} es el número cuya potencia ${n}.ª es a^{${m}}`} />;
    return <div className="ui leyes"><p className="leyes__vis">{vis}</p><p><span className="chip">{k.regla}</span> <F s={k.tex(m, n)} /> = <strong><F s={k.res(m, n)} /></strong></p><p>Con a = 2: {fmt(k.val(2, m, n), 4)}</p></div>;
  },
  lectura: (p) => { const m = num(p, 'm'), n = num(p, 'n'); const k = LEY[p.ley as string]; return `${k.regla}: ${k.tex(m, n)} = ${k.res(m, n)}. Con a = 2 vale ${fmt(k.val(2, m, n), 4)}.`; },
};

// ── factorizar-area · x² + bx + c ──────────────────────────────────────────────────────
function pares(b: number, c: number) {
  const out: { m: number; n: number; ok: boolean }[] = [];
  if (c === 0) return [{ m: 0, n: b, ok: true }]; // x(x + b)
  for (let m = -Math.abs(c); m <= Math.abs(c); m++) { if (m === 0 || c % m !== 0) continue; const n = c / m; if (m <= n) out.push({ m, n, ok: m + n === b }); }
  return out;
}
const factorizar: PlotConfig = {
  id: 'factorizar-area', titulo: 'Factorizar = encontrar el rectángulo', tema: 1,
  prueba: 'Elige b y c: busca dos números que multiplicados den c y sumados den b. El rectángulo (x + m)(x + n) aparece.',
  params: [{ key: 'b', label: 'b', min: -10, max: 10, step: 1, init: 1 }, { key: 'c', label: 'c', min: -24, max: 24, step: 1, init: -6 }, { key: 'x', label: 'x (para dibujar)', min: 4, max: 10, step: 1, init: 6, hidden: true }],
  presets: [{ label: 'Ejemplo de clase: x² + x − 6', values: { b: 1, c: -6 } }, { label: 'x² − 7x + 12', values: { b: -7, c: 12 } }, { label: 'x² − 9 (diferencia de cuadrados)', values: { b: 0, c: -9 } }],
  panels: [{ title: 'Rectángulo de lados (x + m) y (x + n), con x = 6', x: [-1, 18], y: [-1, 18], equal: true, height: 300, layers: [
    { t: 'poly', pts: (p) => { const s = pares(num(p, 'b'), num(p, 'c')).find((k) => k.ok); if (!s) return [[0, 0], [6, 0], [6, 6], [0, 6]]; return [[0, 0], [6 + s.m, 0], [6 + s.m, 6 + s.n], [0, 6 + s.n]]; } },
    { t: 'poly', cls: 'muted', fill: false, pts: () => [[0, 0], [6, 0], [6, 6], [0, 6]] },
    { t: 'text', at: () => [3, 3], text: () => 'x²', anchor: 'middle' },
    { t: 'text', at: (p) => { const s = pares(num(p, 'b'), num(p, 'c')).find((k) => k.ok); return [s ? (6 + s.m) / 2 : 3, -0.7]; }, text: (p) => { const s = pares(num(p, 'b'), num(p, 'c')).find((k) => k.ok); return s ? `x ${s.m < 0 ? '−' : '+'} ${Math.abs(s.m)}` : 'no se factoriza en ℤ'; }, anchor: 'middle', cls: 'accent' },
  ] }],
  extra: (p) => { const b = num(p, 'b'), c = num(p, 'c'); const ps = pares(b, c); return <table className="mini-table"><caption className="ui">Parejas m·n = {fmt(c)}: ¿cuál suma {fmt(b)}?</caption><thead><tr><th scope="col">m</th><th scope="col">n</th><th scope="col">m + n</th></tr></thead><tbody>{ps.map((k, i) => <tr key={i} className={k.ok ? 'pos' : ''}><td>{fmt(k.m)}</td><td>{fmt(k.n)}</td><td>{fmt(k.m + k.n)}{k.ok ? ' ✓' : ''}</td></tr>)}</tbody></table>; },
  lectura: (p) => { const b = num(p, 'b'), c = num(p, 'c'); const s = pares(b, c).find((k) => k.ok); const sg = (v: number, x = '') => (v === 0 ? '' : ` ${v < 0 ? '−' : '+'} ${Math.abs(v) === 1 && x ? '' : Math.abs(v)}${x}`), pr = (v: number) => (v < 0 ? `(${fmt(v)})` : fmt(v)); const pol = `x²${sg(b, 'x')}${sg(c)}`; return !s ? `Ninguna pareja de enteros con producto ${fmt(c)} suma ${fmt(b)}: usa la fórmula cuadrática.` : c === 0 ? `Sin término independiente, x es factor común: ${pol} = x${b === 0 ? ' · x' : `(x${sg(b)})`}.` : `${pol} = (x${sg(s.m)})(x${sg(s.n)}), porque ${fmt(s.m)} · ${pr(s.n)} = ${fmt(c)} y ${fmt(s.m)} + ${pr(s.n)} = ${fmt(b)}.`; },
};

// ── desigualdad-espejo ─────────────────────────────────────────────────────────────────
const espejo: PlotConfig = {
  id: 'desigualdad-espejo', titulo: 'Por qué se da la vuelta la desigualdad', tema: 1,
  prueba: 'Coloca a < b y pulsa «× (−1)»: la recta se refleja en 0 y el orden se invierte.',
  params: [{ key: 'a', label: 'a', min: -5, max: 5, step: 0.5, init: 1 }, { key: 'b', label: 'b', min: -5, max: 5, step: 0.5, init: 3 }, { key: 'neg', label: '× (−1)', bool: true, init: false }],
  panels: [{ title: 'Recta real', x: [-6, 6], y: [-1, 1], height: 150, ejes: 'x', layers: [
    { t: 'point', at: (p) => [(p.neg ? -1 : 1) * num(p, 'a'), 0], cls: 'deriv', label: (p) => (p.neg ? '−a' : 'a') },
    { t: 'point', at: (p) => [(p.neg ? -1 : 1) * num(p, 'b'), 0], cls: 'accent', label: (p) => (p.neg ? '−b' : 'b') },
    { t: 'seg', seg: (p) => [num(p, 'a'), -0.4, -num(p, 'a'), -0.4], cls: 'muted', dash: true, arrow: true, when: (p) => !!p.neg },
  ] }],
  extra: () => <div className="ui"><p>Ejemplo: 2(x + 3) − 4 &gt; 6x − 10 → 2x + 2 &gt; 6x − 10 → −4x &gt; −12 → <strong>x &lt; 3</strong> (al dividir entre −4 se da la vuelta). Solución: (−∞, 3).</p></div>,
  lectura: (p) => { const a = num(p, 'a'), b = num(p, 'b'); const rel = (u: number, v: number) => (u < v ? '<' : u > v ? '>' : '='); return p.neg ? `Tras multiplicar por −1: −a = ${fmt(-a)} y −b = ${fmt(-b)}, así que −a ${rel(-a, -b)} −b. Multiplicar por un negativo es reflejar la recta en 0: el orden se invierte.` : `a = ${fmt(a)} y b = ${fmt(b)}: a ${rel(a, b)} b.`; },
};

// ── punto-muerto ───────────────────────────────────────────────────────────────────────
const muerto: PlotConfig = {
  id: 'punto-muerto', titulo: 'Ingreso, coste y beneficio', tema: 1,
  prueba: 'Mueve precio, coste variable y costes fijos: el punto muerto es donde se cortan las rectas.',
  params: [{ key: 'p', label: 'precio p (€)', min: 30, max: 60, step: 1, init: 40 }, { key: 'cv', label: 'coste variable (€/u)', min: 10, max: 35, step: 1, init: 28 }, { key: 'cf', label: 'costes fijos (€)', min: 2000, max: 10000, step: 500, init: 6000 }, { key: 'B', label: 'beneficio objetivo (€)', min: 0, max: 6000, step: 500, init: 3000 }],
  panels: [{ title: 'I = pq y C = CF + cv·q', x: [0, 1200], y: [0, 50000], xLabel: 'q', yLabel: '€', layers: [
    { t: 'area', f: (q, p) => num(p, 'p') * q, g: (q, p) => num(p, 'cf') + num(p, 'cv') * q, from: (p) => (num(p, 'cf') + num(p, 'B')) / (num(p, 'p') - num(p, 'cv')), to: () => 1200, cls: 'good' },
    { t: 'curve', f: (q, p) => num(p, 'p') * q, cls: 'deriv' }, { t: 'curve', f: (q, p) => num(p, 'cf') + num(p, 'cv') * q, cls: 'accent' },
    { t: 'point', at: (p) => { const q = num(p, 'cf') / (num(p, 'p') - num(p, 'cv')); return [q, num(p, 'p') * q]; }, label: (p) => `punto muerto q = ${nice(num(p, 'cf') / (num(p, 'p') - num(p, 'cv')))}` },
    { t: 'vline', x: (p) => (num(p, 'cf') + num(p, 'B')) / (num(p, 'p') - num(p, 'cv')), cls: 'good', label: (p) => `B ≥ ${num(p, 'B')}` },
  ] }],
  readouts: (p) => { const m = num(p, 'p') - num(p, 'cv'); return [{ k: 'margen', v: `${fmt(m)} €/u` }, { k: 'punto muerto', v: fmt(num(p, 'cf') / m, 1) }, { k: `q para B ≥ ${num(p, 'B')}`, v: `q ≥ ${fmt((num(p, 'cf') + num(p, 'B')) / m, 1)}`, accent: true }]; },
  lectura: (p) => { const m = num(p, 'p') - num(p, 'cv'); if (m <= 0) return 'El precio no cubre el coste variable: nunca hay beneficio.'; return `Cada unidad deja un margen de ${fmt(m)} €. Para cubrir ${fmt(num(p, 'cf'), 0)} € de costes fijos hacen falta ${fmt(num(p, 'cf') / m, 1)} unidades (punto muerto). Para ganar al menos ${num(p, 'B')} €: q ≥ ${fmt((num(p, 'cf') + num(p, 'B')) / m, 1)}.`; },
};

// ── cuadratica-discriminante ───────────────────────────────────────────────────────────
const disc: PlotConfig = {
  id: 'cuadratica-discriminante', titulo: 'Las raíces de ax² + bx + c', tema: 1,
  prueba: 'Mueve c: las raíces se juntan cuando Δ = 0 y desaparecen cuando Δ < 0.',
  params: [{ key: 'a', label: 'a', min: -3, max: 3, step: 0.5, init: 1 }, { key: 'b', label: 'b', min: -6, max: 6, step: 1, init: 1 }, { key: 'c', label: 'c', min: -10, max: 10, step: 0.5, init: -6 }],
  panels: [{ x: [-6, 6], y: [-10, 10], layers: [
    { t: 'curve', f: (x, p) => num(p, 'a') * x * x + num(p, 'b') * x + num(p, 'c') },
    ...[1, -1].map((s) => ({ t: 'point' as const, cls: 'accent' as const, at: (p: P) => { const a = num(p, 'a'), b = num(p, 'b'), c = num(p, 'c'); return [(-b + s * Math.sqrt(b * b - 4 * a * c)) / (2 * a), 0] as [number, number]; }, when: (p: P) => num(p, 'a') !== 0 && num(p, 'b') ** 2 - 4 * num(p, 'a') * num(p, 'c') >= 0 })),
  ] }],
  readouts: (p) => { const a = num(p, 'a'), b = num(p, 'b'), c = num(p, 'c'); const D = b * b - 4 * a * c; return [{ k: 'Δ = b² − 4ac', v: fmt(D), accent: true }, { k: 'raíces', v: a === 0 ? '—' : D < 0 ? 'ninguna real' : D === 0 ? nice(-b / (2 * a)) : `${nice((-b - Math.sqrt(D)) / (2 * a))}, ${nice((-b + Math.sqrt(D)) / (2 * a))}` }]; },
  lectura: (p) => { const a = num(p, 'a'), b = num(p, 'b'), c = num(p, 'c'); const D = b * b - 4 * a * c; return a === 0 ? 'Con a = 0 no es una cuadrática.' : `Δ = ${fmt(D)}: ${D > 0 ? 'dos raíces reales distintas' : D === 0 ? 'una raíz doble (la parábola toca el eje)' : 'ninguna raíz real (la parábola no corta el eje)'}.`; },
};

// ── valor-absoluto-distancia ───────────────────────────────────────────────────────────
const absol: PlotConfig = {
  id: 'valor-absoluto-distancia', titulo: '|x − a| ≤ d es un intervalo', tema: 1,
  prueba: 'Mueve la tolerancia d: el intervalo de pesos aceptables crece y se encoge alrededor de 500 g.',
  params: [{ key: 'd', label: 'tolerancia d (g)', min: 0.5, max: 10, step: 0.5, init: 4 }],
  panels: [{ title: 'Llenado: |w − 500| ≤ d', x: [485, 515], y: [-1, 1], height: 150, ejes: 'x', layers: [
    { t: 'seg', seg: (p) => [500 - num(p, 'd'), 0, 500 + num(p, 'd'), 0], cls: 'good' },
    { t: 'point', at: (p) => [500 - num(p, 'd'), 0], cls: 'good', label: (p) => fmt(500 - num(p, 'd')) },
    { t: 'point', at: (p) => [500 + num(p, 'd'), 0], cls: 'good', label: (p) => fmt(500 + num(p, 'd')) },
    { t: 'point', at: () => [500, 0], label: () => '500' },
  ] }],
  lectura: (p) => { const d = num(p, 'd'); return `|w − 500| ≤ ${fmt(d)} significa que w está a distancia ${fmt(d)} o menos de 500: w ∈ [${fmt(500 - d)}, ${fmt(500 + d)}].`; },
};

export const configs: Record<string, PlotConfig> = {
  'leyes-exponentes': leyes, 'factorizar-area': factorizar, 'desigualdad-espejo': espejo, 'punto-muerto': muerto,
  'cuadratica-discriminante': disc, 'valor-absoluto-distancia': absol,
};

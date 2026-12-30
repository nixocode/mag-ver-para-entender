import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { roots, d1, d2, sgn, S, nice, num } from '../core/util';

/** A sign and its word in a cell of a sign table: one above the other on a phone. */
const Dibujo = ({ s, t }: { s: string; t: string }) => <><span className="sign-table__s">{s}</span> {t}</>;

// ── trazado-curvas · f, f′ y f″ a la vez ──────────────────────────────────────────────
const TC: Record<string, { f: (x: number) => number; tex: string; x: [number, number]; y: [number, number]; y1: [number, number]; y2: [number, number] }> = {
  a: { f: (x) => 18 * x - (2 / 3) * x ** 3, tex: 'y = 18x − (2/3)x³', x: [-6, 6], y: [-60, 60], y1: [-60, 30], y2: [-30, 30] },
  b: { f: (x) => 2 * x ** 3 - 9 * x ** 2 + 12 * x, tex: 'y = 2x³ − 9x² + 12x', x: [-0.5, 3.2], y: [-3, 10], y1: [-3, 12], y2: [-20, 20] },
  c: { f: (x) => x * x * Math.exp(x), tex: 'y = x²eˣ', x: [-5, 1.2], y: [-0.5, 3], y1: [-1, 3], y2: [-1, 4] },
  d: { f: (x) => 6 * x ** 4 - 8 * x ** 3 + 1, tex: 'y = 6x⁴ − 8x³ + 1', x: [-0.8, 1.6], y: [-2, 4], y1: [-6, 6], y2: [-10, 30] },
};
const tcF = (p: P) => TC[p.fn as string].f;
function analisis(f: (x: number) => number, [a, b]: [number, number]) {
  const f1 = d1(f), f2 = d2(f);
  const crit = roots(f1, a, b).filter((c) => Math.abs(f1(c)) < 1e-3);
  const infl = roots(f2, a, b).filter((c) => sgn(f2(c - 1e-2)) !== sgn(f2(c + 1e-2)));
  return { f1, f2, crit, infl };
}
const trazado: PlotConfig = {
  id: 'trazado-curvas', titulo: 'f, f′ y f″ a la vez', tema: 5,
  prueba: 'Mueve el cursor vertical y lee a la vez el signo de f′ (crece o decrece) y de f″ (concavidad).',
  params: [
    { key: 'fn', label: 'Función', options: Object.entries(TC).map(([v, c]) => ({ v, label: c.tex })), init: 'a' },
    { key: 'x', label: 'cursor x', min: -6, max: 6, step: 0.01, init: 1 },
  ],
  handles: [{ x: 'x', yOf: (p) => tcF(p)(num(p, 'x')), label: 'Cursor sobre f' }],
  panels: [
    { title: (p) => `f: ${TC[p.fn as string].tex}`, x: (p) => TC[p.fn as string].x, y: (p) => TC[p.fn as string].y, height: 260, layers: [
      { t: 'curve', f: (x, p) => tcF(p)(x) },
      { t: 'vline', x: (p) => num(p, 'x') },
      { t: 'line', m: (p) => d1(tcF(p))(num(p, 'x')), at: (p) => [num(p, 'x'), tcF(p)(num(p, 'x'))], cls: 'accent' },
      ...[0, 1, 2].map((i) => ({ t: 'point' as const, at: (p: P) => { const c = analisis(tcF(p), TC[p.fn as string].x).crit[i]; return [c, tcF(p)(c)] as [number, number]; }, cls: 'tema' as const, when: (p: P) => analisis(tcF(p), TC[p.fn as string].x).crit.length > i, label: (p: P) => { const c = analisis(tcF(p), TC[p.fn as string].x).crit[i]; return `(${nice(c)}, ${nice(tcF(p)(c))})`; } })),
    ] },
    { title: 'f′ (pendiente)', x: (p) => TC[p.fn as string].x, y: (p) => TC[p.fn as string].y1, height: 180, layers: [
      { t: 'curve', f: (x, p) => d1(tcF(p))(x), cls: 'deriv' }, { t: 'vline', x: (p) => num(p, 'x') },
      { t: 'point', at: (p) => [num(p, 'x'), d1(tcF(p))(num(p, 'x'))], cls: 'accent' },
    ] },
    { title: 'f″ (concavidad)', x: (p) => TC[p.fn as string].x, y: (p) => TC[p.fn as string].y2, height: 180, layers: [
      { t: 'curve', f: (x, p) => d2(tcF(p))(x), cls: 'aux' }, { t: 'vline', x: (p) => num(p, 'x') },
      { t: 'point', at: (p) => [num(p, 'x'), d2(tcF(p))(num(p, 'x'))], cls: 'accent' },
    ] },
  ],
  readouts: (p) => { const f = tcF(p), x = num(p, 'x'); return [{ k: 'f(x)', v: fmt(f(x)) }, { k: "f′(x)", v: fmt(d1(f)(x)) }, { k: 'f″(x)', v: fmt(d2(f)(x)) }]; },
  extra: (p) => {
    const f = tcF(p); const { f1, f2, crit, infl } = analisis(f, TC[p.fn as string].x);
    const pts = [...new Set([...crit, ...infl].map((v) => Math.round(v * 1e6) / 1e6))].sort((u, v) => u - v);
    const [a, b] = TC[p.fn as string].x; const edges = [a, ...pts, b];
    const mids = edges.slice(0, -1).map((e, i) => (e + edges[i + 1]) / 2);
    return (
      <table className="sign-table"><caption className="ui">Tabla de signos (mapa de fórmulas)</caption>
        <thead><tr><th scope="col">intervalo</th>{mids.map((_, i) => <th key={i} scope="col">({i === 0 ? '−∞' : nice(edges[i])}, {i === mids.length - 1 ? '∞' : nice(edges[i + 1])})</th>)}</tr></thead>
        <tbody>
          <tr><th scope="row">f′</th>{mids.map((m, i) => <td key={i}><S v={f1(m)} /></td>)}</tr>
          <tr><th scope="row">f</th>{mids.map((m, i) => <td key={i}><Dibujo s={f1(m) > 0 ? '↗' : '↘'} t={f1(m) > 0 ? 'crece' : 'decrece'} /></td>)}</tr>
          <tr><th scope="row">f″</th>{mids.map((m, i) => <td key={i}><S v={f2(m)} /></td>)}</tr>
          <tr><th scope="row">forma</th>{mids.map((m, i) => <td key={i}><Dibujo s={f2(m) > 0 ? '∪' : '∩'} t={f2(m) > 0 ? 'arriba' : 'abajo'} /></td>)}</tr>
        </tbody>
      </table>
    );
  },
  lectura: (p) => {
    const f = tcF(p), x = num(p, 'x'); const { crit, infl } = analisis(f, TC[p.fn as string].x);
    const s1 = d1(f)(x), s2 = d2(f)(x);
    return `En x = ${fmt(x)}, f′ = ${fmt(s1)} así que f ${s1 > 0 ? 'crece' : s1 < 0 ? 'decrece' : 'tiene tangente horizontal'}, y f″ = ${fmt(s2)} así que es cóncava hacia ${s2 > 0 ? 'arriba' : 'abajo'}. Valores críticos: ${crit.map(nice).join(', ') || 'ninguno'}. Puntos de inflexión (f″ = 0 y cambio de signo): ${infl.map(nice).join(', ') || 'ninguno'}.`;
  },
};

// ── prueba-primera-vs-segunda ──────────────────────────────────────────────────────────
const PS: Record<string, { f: (x: number) => number; tex: string; x: [number, number]; y: [number, number] }> = {
  a: { f: (x) => x ** 3 - 3 * x, tex: 'f(x) = x³ − 3x', x: [-2.5, 2.5], y: [-4, 4] },
  b: { f: (x) => 6 * x ** 4 - 8 * x ** 3 + 1, tex: 'f(x) = 6x⁴ − 8x³ + 1', x: [-0.8, 1.6], y: [-2, 4] },
  c: { f: (x) => x ** 4, tex: 'f(x) = x⁴', x: [-1.5, 1.5], y: [-0.5, 3] },
};
function veredictos(f: (x: number) => number, r: [number, number]) {
  const f1 = d1(f), f2 = d2(f);
  return roots(f1, r[0], r[1]).filter((c) => Math.abs(f1(c)) < 1e-3).map((c) => {
    const l = f1(c - 0.05), rr = f1(c + 0.05);
    const primera = l < 0 && rr > 0 ? 'mínimo relativo' : l > 0 && rr < 0 ? 'máximo relativo' : 'no hay extremo';
    const v2 = f2(c); const segunda = Math.abs(v2) < 1e-3 ? 'no aplicable (f″ = 0)' : v2 < 0 ? 'máximo relativo' : 'mínimo relativo';
    return { c, l, rr, v2, primera, segunda };
  });
}
const pruebas: PlotConfig = {
  id: 'prueba-primera-vs-segunda', titulo: 'Dos pruebas, mismo veredicto (casi siempre)', tema: 5,
  prueba: 'Elige una función y compara el veredicto de la primera y la segunda derivada en cada valor crítico.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(PS).map(([v, c]) => ({ v, label: c.tex })), init: 'a' }],
  panels: [{ x: (p) => PS[p.fn as string].x, y: (p) => PS[p.fn as string].y, layers: [
    { t: 'curve', f: (x, p) => PS[p.fn as string].f(x) },
    ...[0, 1, 2].map((i) => ({ t: 'point' as const, cls: 'accent' as const, at: (p: P) => { const v = veredictos(PS[p.fn as string].f, PS[p.fn as string].x)[i]; return [v.c, PS[p.fn as string].f(v.c)] as [number, number]; }, when: (p: P) => veredictos(PS[p.fn as string].f, PS[p.fn as string].x).length > i, label: (p: P) => `x = ${nice(veredictos(PS[p.fn as string].f, PS[p.fn as string].x)[i].c)}` })),
  ] }],
  extra: (p) => {
    const v = veredictos(PS[p.fn as string].f, PS[p.fn as string].x);
    return (
      <table className="sign-table"><caption className="ui">Veredicto en cada valor crítico</caption>
        <thead><tr><th scope="col">x crítico</th><th scope="col">f′ antes → después</th><th scope="col">1.ª derivada</th><th scope="col">f″(x)</th><th scope="col">2.ª derivada</th></tr></thead>
        <tbody>{v.map((r, i) => <tr key={i}><td>{nice(r.c)}</td><td><S v={r.l} /> → <S v={r.rr} /></td><td>{r.primera}</td><td>{nice(r.v2)}</td><td className={r.segunda.startsWith('no') ? 'neg' : ''}>{r.segunda}</td></tr>)}</tbody>
      </table>
    );
  },
  lectura: (p) => {
    const v = veredictos(PS[p.fn as string].f, PS[p.fn as string].x);
    const fail = v.find((r) => r.segunda.startsWith('no'));
    return `${PS[p.fn as string].tex} tiene ${v.length} valor${v.length === 1 ? '' : 'es'} crítico${v.length === 1 ? '' : 's'}: ${v.map((r) => `x = ${nice(r.c)} (${r.primera})`).join('; ')}.` +
      (fail ? ` En x = ${nice(fail.c)} f″ = 0: la segunda derivada no decide y hay que volver a la primera, que dice «${fail.primera}».` : ' Aquí las dos pruebas coinciden.');
  },
};

// ── absolutos-intervalo ───────────────────────────────────────────────────────────────
const AB: Record<string, { f: (x: number) => number; tex: string; a: number; b: number; x: [number, number]; y: [number, number] }> = {
  a: { f: (x) => x * x - 4 * x + 5, tex: 'f(x) = x² − 4x + 5', a: 1, b: 4, x: [-1, 6], y: [-1, 12] },
  b: { f: (x) => x ** 3 - 3 * x * x - 9 * x + 5, tex: 'f(x) = x³ − 3x² − 9x + 5', a: -2, b: 4, x: [-3, 5], y: [-25, 15] },
  c: { f: (q) => q ** 3 - 9 * q * q + 24 * q + 20, tex: 'c(q) = q³ − 9q² + 24q + 20', a: 0, b: 6, x: [-0.5, 7], y: [0, 60] },
};
function candidatos(p: P) {
  const c = AB[p.fn as string]; const a = Math.min(num(p, 'a'), num(p, 'b')), b = Math.max(num(p, 'a'), num(p, 'b'));
  const crit = roots(d1(c.f), a, b).filter((x) => x > a + 1e-9 && x < b - 1e-9 && Math.abs(d1(c.f)(x)) < 1e-3);
  const cands = [a, ...crit, b].map((x) => ({ x, y: c.f(x) }));
  const max = cands.reduce((m, k) => (k.y > m.y ? k : m)); const min = cands.reduce((m, k) => (k.y < m.y ? k : m));
  return { a, b, cands, max, min };
}
const absolutos: PlotConfig = {
  id: 'absolutos-intervalo', titulo: 'Extremos absolutos en [a, b]', tema: 5,
  prueba: 'Mueve los extremos a y b del intervalo: los candidatos se encienden y el ganador se corona.',
  params: [
    { key: 'fn', label: 'Función', options: Object.entries(AB).map(([v, c]) => ({ v, label: `${c.tex} en [${c.a}, ${c.b}]` })), init: 'a' },
    { key: 'a', label: 'a', min: -3, max: 7, step: 0.1, init: 1 },
    { key: 'b', label: 'b', min: -3, max: 7, step: 0.1, init: 4 },
  ],
  presets: Object.entries(AB).map(([v, c]) => ({ label: `${c.tex.split('=')[0]}en [${c.a}, ${c.b}]`, values: { fn: v, a: c.a, b: c.b } })),
  handles: [{ x: 'a', yOf: (p) => AB[p.fn as string].f(num(p, 'a')), label: 'Extremo a' }, { x: 'b', yOf: (p) => AB[p.fn as string].f(num(p, 'b')), label: 'Extremo b' }],
  panels: [{ x: (p) => AB[p.fn as string].x, y: (p) => AB[p.fn as string].y, layers: [
    { t: 'curve', f: (x, p) => AB[p.fn as string].f(x), cls: 'muted' },
    { t: 'curve', f: (x, p) => AB[p.fn as string].f(x), from: (p) => candidatos(p).a, to: (p) => candidatos(p).b, width: 3.5 },
    ...[0, 1, 2, 3].map((i) => ({ t: 'point' as const, cls: 'tema' as const, at: (p: P) => { const k = candidatos(p).cands[i]; return [k.x, k.y] as [number, number]; }, when: (p: P) => candidatos(p).cands.length > i })),
    { t: 'point', cls: 'good', at: (p) => [candidatos(p).max.x, candidatos(p).max.y], label: (p) => `♛ máx ${nice(candidatos(p).max.y)}` },
    { t: 'point', cls: 'bad', at: (p) => [candidatos(p).min.x, candidatos(p).min.y], label: (p) => `mín ${nice(candidatos(p).min.y)}` },
  ] }],
  lectura: (p) => {
    const { a, b, cands, max, min } = candidatos(p);
    return `En [${fmt(a)}, ${fmt(b)}] los candidatos son ${cands.map((k) => `f(${nice(k.x)}) = ${nice(k.y)}`).join(', ')}. El mayor, ${nice(max.y)} en x = ${nice(max.x)}, es el máximo absoluto; el menor, ${nice(min.y)} en x = ${nice(min.x)}, el mínimo absoluto${[a, b].includes(min.x) || [a, b].includes(max.x) ? ' (¡alguno está en un extremo del intervalo!)' : ''}.`;
  },
};

// ── cerca-optima · C(x) = 2x + 28800/x ─────────────────────────────────────────────────
const C = (x: number) => 2 * x + 28800 / x;
const cerca: PlotConfig = {
  id: 'cerca-optima', titulo: 'El problema de la cerca', tema: 5,
  prueba: 'Arrastra el ancho x: el terreno mantiene 9600 m² y el coste de la cerca cambia.',
  params: [{ key: 'x', label: 'ancho x (m)', min: 40, max: 300, step: 1, init: 60 }],
  handles: [{ x: 'x', yOf: (p) => C(num(p, 'x')), panel: 1, label: 'Ancho x sobre la curva de coste' }],
  panels: [
    { title: (p) => `Terreno: x = ${fmt(num(p, 'x'))} m, y = 9600/x = ${fmt(9600 / num(p, 'x'), 1)} m`, x: [0, 320], y: [0, 280], height: 240, xLabel: 'x (m)', yLabel: 'y (m)', layers: [
      { t: 'poly', pts: (p) => { const x = num(p, 'x'), y = 9600 / x; return [[10, 10], [10 + x, 10], [10 + x, 10 + y], [10, 10 + y]]; } },
      { t: 'seg', seg: (p) => [10, 10, 10 + num(p, 'x'), 10], cls: 'accent' },
      { t: 'text', at: (p) => [10 + num(p, 'x') / 2, 18], text: () => '3 €/m (lado x, una cara)', anchor: 'middle', cls: 'accent' },
    ] },
    { title: 'Coste C(x) = 2x + 28800/x', x: [0, 320], y: [0, 2000], xLabel: 'x (m)', yLabel: '€', layers: [
      { t: 'curve', f: (x) => C(x), from: () => 20 },
      { t: 'line', m: (p) => 2 - 28800 / num(p, 'x') ** 2, at: (p) => [num(p, 'x'), C(num(p, 'x'))], cls: 'accent', dash: true },
      { t: 'point', at: () => [120, 480], cls: 'good', label: () => 'mín (120, 480)', when: (p) => Math.abs(num(p, 'x') - 120) < 3 },
    ] },
  ],
  readouts: (p) => [{ k: 'C(x)', v: `${fmt(C(num(p, 'x')))} €` }, { k: "C′(x)", v: fmt(2 - 28800 / num(p, 'x') ** 2, 3), accent: Math.abs(num(p, 'x') - 120) < 1 }],
  actions: [{ label: 'Ir al mínimo', run: (_p, _s, anim) => anim([{ x: 80 }, { x: 100 }, { x: 110 }, { x: 120 }], 350) }],
  lectura: (p) => { const x = num(p, 'x'); const m = 2 - 28800 / x ** 2; return `Con x = ${fmt(x)} m el coste es ${fmt(C(x))} €. La pendiente C′(x) = ${fmt(m, 3)}: ${Math.abs(m) < 0.05 ? 'la tangente es horizontal: este es el mínimo, x = 120 m y C = 480 €.' : m < 0 ? 'negativa, así que ensanchar todavía abarata la cerca.' : 'positiva, así que ya te has pasado del mínimo.'}`; },
};

// ── ingreso-rectangulo · p = 60 − q/5 ─────────────────────────────────────────────────
const dem = (q: number) => 60 - q / 5; const rev = (q: number) => q * dem(q);
const ingreso: PlotConfig = {
  id: 'ingreso-rectangulo', titulo: 'Ingreso = área del rectángulo bajo la demanda', tema: 5,
  prueba: 'Arrastra la esquina por la curva de demanda: el área del rectángulo es el ingreso p·q.',
  params: [{ key: 'q', label: 'q (unidades)', min: 0, max: 300, step: 1, init: 60 }],
  handles: [{ x: 'q', yOf: (p) => dem(num(p, 'q')), label: 'Esquina (q, p) sobre la demanda' }],
  panels: [
    { title: 'Demanda p = 60 − q/5', x: [0, 320], y: [0, 70], xLabel: 'q', yLabel: 'p (€)', layers: [
      { t: 'poly', pts: (p) => { const q = num(p, 'q'); return [[0, 0], [q, 0], [q, dem(q)], [0, dem(q)]]; } },
      { t: 'curve', f: dem, from: () => 0, to: () => 300 },
    ] },
    { title: 'Ingreso r(q) = 60q − q²/5', x: [0, 320], y: [0, 5000], xLabel: 'q', yLabel: '€', layers: [
      { t: 'curve', f: rev, from: () => 0, to: () => 300, cls: 'deriv' },
      { t: 'point', at: (p) => [num(p, 'q'), rev(num(p, 'q'))], cls: 'accent' },
      { t: 'point', at: () => [150, 4500], cls: 'good', label: () => 'máx (150, 4500)', when: (p) => Math.abs(num(p, 'q') - 150) < 4 },
      { t: 'point', at: () => [0, 0], label: () => 'r(0) = 0' }, { t: 'point', at: () => [300, 0], label: () => 'r(300) = 0' },
    ] },
  ],
  readouts: (p) => [{ k: 'p', v: `${fmt(dem(num(p, 'q')))} €` }, { k: 'r = p·q', v: `${fmt(rev(num(p, 'q')))} €` }],
  lectura: (p) => { const q = num(p, 'q'); return `Con q = ${fmt(q)} el precio es ${fmt(dem(q))} € y el ingreso (área del rectángulo) ${fmt(rev(q))} €. El área es máxima en q = 150, p = 30 €, r = 4500 €; en los extremos q = 0 y q = 300 el rectángulo se aplana y el ingreso es 0.`; },
};

// ── im-igual-cm · monopolista con impuesto ─────────────────────────────────────────────
const IM = (q: number) => 400 - 4 * q; const CM = (q: number, t: number) => 0.4 * q + 4 + t;
const Bn = (q: number, t: number) => 400 * q - 2 * q * q - (0.2 * q * q + 4 * q + 400) - t * q;
const qOpt = (t: number) => (396 - t) / 4.4;
const imcm: PlotConfig = {
  id: 'im-igual-cm', titulo: 'Ingreso marginal = coste marginal', tema: 5,
  prueba: 'Sube el impuesto por unidad: CM se desplaza hacia arriba y el óptimo se mueve.',
  params: [{ key: 't', label: 'impuesto t (€/u)', min: 0, max: 40, step: 1, init: 0 }, { key: 'q', label: 'q', min: 0, max: 120, step: 1, init: 60 }],
  handles: [{ x: 'q', yOf: (p) => Bn(num(p, 'q'), num(p, 't')), panel: 1, label: 'Cantidad q sobre el beneficio' }],
  panels: [
    { title: 'IM = 400 − 4q y CM = 0.4q + 4 + t', x: [0, 120], y: [0, 420], xLabel: 'q', yLabel: '€/u', layers: [
      { t: 'curve', f: IM, cls: 'deriv', label: 'IM' }, { t: 'curve', f: (q, p) => CM(q, num(p, 't')), cls: 'accent' },
      { t: 'point', at: (p) => [qOpt(num(p, 't')), IM(qOpt(num(p, 't')))], cls: 'good', label: (p) => `IM = CM en q = ${fmt(qOpt(num(p, 't')), 1)}` },
      { t: 'vline', x: (p) => num(p, 'q') },
    ] },
    { title: 'Beneficio B(q)', x: [0, 120], y: [-2000, 20000], xLabel: 'q', yLabel: '€', layers: [
      { t: 'curve', f: (q, p) => Bn(q, num(p, 't')) },
      { t: 'vline', x: (p) => qOpt(num(p, 't')), cls: 'good' },
    ] },
  ],
  readouts: (p) => { const t = num(p, 't'), q = qOpt(t); return [{ k: 'q*', v: fmt(q, 1) }, { k: 'p* = 400 − 2q*', v: `${fmt(400 - 2 * q, 1)} €` }, { k: 'B máx', v: `${fmt(Bn(q, t), 0)} €`, accent: true }]; },
  presets: [{ label: 'Sin impuesto', values: { t: 0 } }, { label: 'Impuesto de 22 €/u', values: { t: 22 } }],
  lectura: (p) => { const t = num(p, 't'), q = qOpt(t), qq = num(p, 'q'); return `Con un impuesto de ${fmt(t)} €/u, IM y CM se cortan en q = ${fmt(q, 1)} y el precio es ${fmt(400 - 2 * q, 1)} €; ahí el beneficio es máximo (${fmt(Bn(q, t), 0)} €). En q = ${fmt(qq)}, IM ${IM(qq) > CM(qq, t) ? 'supera a CM: producir una unidad más aún aumenta el beneficio' : 'es menor que CM: producir más reduce el beneficio'}.`; },
};

export const configs: Record<string, PlotConfig> = { 'trazado-curvas': trazado, 'prueba-primera-vs-segunda': pruebas, 'absolutos-intervalo': absolutos, 'cerca-optima': cerca, 'ingreso-rectangulo': ingreso, 'im-igual-cm': imcm };

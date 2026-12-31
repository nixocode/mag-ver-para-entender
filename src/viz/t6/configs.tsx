import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { nice, num } from '../core/util';
import { F } from '../core/F';

const simpson = (f: (x: number) => number, a: number, b: number, n = 400) => { const h = (b - a) / n; let s = f(a) + f(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * f(a + i * h); return (s * h) / 3; };

// ── familia-antiderivadas ──────────────────────────────────────────────────────────────
const FA: Record<string, { F: (x: number) => number; f: (x: number) => number; tex: string; Ftex: string; x: [number, number]; y: [number, number] }> = {
  a: { F: (x) => x * x, f: (x) => 2 * x, tex: 'f(x) = 2x', Ftex: 'x² + C', x: [-3, 3], y: [-6, 10] },
  b: { F: (x) => x ** 3 / 3 - x, f: (x) => x * x - 1, tex: 'f(x) = x² − 1', Ftex: 'x³/3 − x + C', x: [-3, 3], y: [-6, 8] },
  c: { F: (q) => 0.05 * q * q + 2 * q, f: (q) => 0.1 * q + 2, tex: "c′(q) = 0.1q + 2", Ftex: 'c(q) = 0.05q² + 2q + C (C = costes fijos)', x: [0, 40], y: [0, 300] },
};
const fam: PlotConfig = {
  id: 'familia-antiderivadas', titulo: 'F(x) + C: una familia de curvas', tema: 6,
  prueba: 'Mueve C: la curva sube y baja sin cambiar de forma. Arrastra el punto para fijar una condición inicial.',
  params: [
    { key: 'fn', label: 'Integrando', options: Object.entries(FA).map(([v, k]) => ({ v, label: k.tex })), init: 'a' },
    { key: 'x0', label: 'x₀', min: -3, max: 40, step: 0.1, init: 1 }, { key: 'y0', label: 'y₀', min: -6, max: 300, step: 0.1, init: 3 },
  ],
  handles: [{ x: 'x0', y: 'y0', label: 'Condición inicial (x₀, y₀)' }],
  panels: [{ title: (p) => `∫ ${FA[p.fn as string].tex.split('=')[1].trim()} dx = ${FA[p.fn as string].Ftex}`, x: (p) => FA[p.fn as string].x, y: (p) => FA[p.fn as string].y, layers: [
    ...[-6, -4, -2, 0, 2, 4, 6].map((k) => ({ t: 'curve' as const, cls: 'muted' as const, dash: true, f: (x: number, p: P) => FA[p.fn as string].F(x) + k * (p.fn === 'c' ? 30 : 1) })),
    { t: 'curve', f: (x, p) => { const k = FA[p.fn as string]; return k.F(x) + num(p, 'y0') - k.F(num(p, 'x0')); }, cls: 'accent', width: 3 },
  ] }],
  presets: [{ label: 'Coste: c′(q) = 0.1q + 2, c(0) = 100', values: { fn: 'c', x0: 0, y0: 100 } }, { label: 'y′ = 2x, y(1) = 3', values: { fn: 'a', x0: 1, y0: 3 } }],
  readouts: (p) => { const k = FA[p.fn as string]; return [{ k: 'C', v: fmt(num(p, 'y0') - k.F(num(p, 'x0'))), accent: true }]; },
  lectura: (p) => { const k = FA[p.fn as string]; const C = num(p, 'y0') - k.F(num(p, 'x0')); return `Todas las curvas ${k.Ftex} tienen la misma pendiente en cada x. La condición y(${fmt(num(p, 'x0'))}) = ${fmt(num(p, 'y0'))} selecciona una sola: C = ${fmt(C)}.`; },
};

// ── riemann · 5 − x² en [0, 2] ─────────────────────────────────────────────────────────
const rf = (x: number) => 5 - x * x;
const rsum = (n: number, m: string) => { const h = 2 / n; let s = 0; for (let i = 0; i < n; i++) { const x = m === 'izq' ? i * h : m === 'der' ? (i + 1) * h : (i + 0.5) * h; s += rf(x) * h; } return s; };
const riemann: PlotConfig = {
  id: 'riemann', titulo: 'Del rectángulo al área exacta', tema: 6,
  prueba: 'Aumenta n: la suma de rectángulos se acerca a 22/3 ≈ 7.33.',
  params: [{ key: 'n', label: 'n rectángulos', min: 1, max: 200, step: 1, init: 4 }, { key: 'm', label: 'Altura en', options: [{ v: 'izq', label: 'extremo izquierdo' }, { v: 'der', label: 'extremo derecho' }, { v: 'med', label: 'punto medio' }], init: 'der' }],
  panels: [{ title: 'f(x) = 5 − x² en [0, 2]', x: [-0.2, 2.3], y: [-0.3, 5.5], layers: [
    { t: 'rects', rects: (p) => { const n = num(p, 'n'), h = 2 / n; return Array.from({ length: n }, (_, i) => { const x = p.m === 'izq' ? i * h : p.m === 'der' ? (i + 1) * h : (i + 0.5) * h; return { x: i * h, w: h, h: rf(x) }; }); } },
    { t: 'curve', f: rf, from: () => 0, to: () => 2 },
  ] }],
  actions: [{ label: '×10', run: (p, set) => set({ n: Math.min(200, num(p, 'n') * 10) }) }],
  readouts: (p) => [{ k: 'suma', v: fmt(rsum(num(p, 'n'), p.m as string), 4) }, { k: '∫ exacta', v: '22/3 ≈ 7.3333', accent: true }],
  lectura: (p) => { const s = rsum(num(p, 'n'), p.m as string); return `Con ${num(p, 'n')} rectángulos la suma vale ${fmt(s, 4)}; la integral exacta es 22/3 ≈ 7.3333 (diferencia ${fmt(s - 22 / 3, 4)}). Al crecer n la diferencia tiende a 0.`; },
};

// ── teorema-fundamental · A(x) = ∫₀ˣ f ─────────────────────────────────────────────────
const TF: Record<string, { f: (x: number) => number; F: (x: number) => number; tex: string; a: number; x: [number, number]; y: [number, number]; yA: [number, number] }> = {
  a: { f: (x) => 2 * x, F: (x) => x * x, tex: 'f(t) = 2t', a: 0, x: [0, 3], y: [0, 7], yA: [0, 10] },
  b: { f: (x) => 5 - x * x, F: (x) => 5 * x - x ** 3 / 3, tex: 'f(t) = 5 − t²', a: 0, x: [0, 3], y: [-5, 6], yA: [-1, 8] },
};
const tfc: PlotConfig = {
  id: 'teorema-fundamental', titulo: 'A(x) = ∫ₐˣ f: integrar es lo inverso de derivar', tema: 6,
  prueba: 'Arrastra x: el área acumulada se dibuja abajo, y su pendiente en cada x es f(x).',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(TF).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }, { key: 'x', label: 'x', min: 0, max: 3, step: 0.01, init: 1.5 }],
  handles: [{ x: 'x', yOf: (p) => TF[p.fn as string].f(num(p, 'x')), label: 'Límite superior x' }],
  panels: [
    { title: (p) => TF[p.fn as string].tex, x: (p) => TF[p.fn as string].x, y: (p) => TF[p.fn as string].y, height: 240, layers: [
      { t: 'area', f: (x, p) => TF[p.fn as string].f(x), from: (p) => TF[p.fn as string].a, to: (p) => num(p, 'x'), signed: true },
      { t: 'curve', f: (x, p) => TF[p.fn as string].f(x) },
    ] },
    { title: 'A(x) = área acumulada', x: (p) => TF[p.fn as string].x, y: (p) => TF[p.fn as string].yA, height: 220, layers: [
      { t: 'curve', f: (x, p) => TF[p.fn as string].F(x) - TF[p.fn as string].F(0), cls: 'deriv' },
      { t: 'line', m: (p) => TF[p.fn as string].f(num(p, 'x')), at: (p) => [num(p, 'x'), TF[p.fn as string].F(num(p, 'x'))], cls: 'accent' },
      { t: 'point', at: (p) => [num(p, 'x'), TF[p.fn as string].F(num(p, 'x'))], cls: 'accent' },
    ] },
  ],
  readouts: (p) => { const k = TF[p.fn as string]; const x = num(p, 'x'); return [{ k: 'A(x)', v: fmt(k.F(x) - k.F(0)) }, { k: "A′(x) = f(x)", v: fmt(k.f(x)), accent: true }]; },
  lectura: (p) => { const k = TF[p.fn as string]; const x = num(p, 'x'); return `Hasta x = ${fmt(x)} el área acumulada (con signo) es A = ${fmt(k.F(x) - k.F(0))}. La pendiente de A en ese punto es ${fmt(k.f(x))}, la altura de f: A′(x) = f(x). Por eso ∫ₐᵇ f = F(b) − F(a).`; },
};

// ── area-con-signo ─────────────────────────────────────────────────────────────────────
const AS: Record<string, { f: (x: number) => number; tex: string; a: number; b: number; directa: string; real: string; x: [number, number]; y: [number, number] }> = {
  a: { f: (x) => x * x - 4, tex: 'x² − 4 en [0, 3]', a: 0, b: 3, directa: '−3', real: '23/3', x: [-0.5, 3.5], y: [-5, 6] },
  b: { f: (x) => x * x - 1, tex: 'x² − 1 en [−2, 2]', a: -2, b: 2, directa: '4/3', real: '4', x: [-2.5, 2.5], y: [-1.5, 3.5] },
  c: { f: (x) => 2 + x - x * x, tex: '2 + x − x² en [−1, 2]', a: -1, b: 2, directa: '9/2', real: '9/2', x: [-1.5, 2.5], y: [-1, 3] },
};
const areaSigno: PlotConfig = {
  id: 'area-con-signo', titulo: 'Cuidado bajo el eje x', tema: 6,
  prueba: 'Cambia entre «integral directa» y «área real»: lo que queda bajo el eje resta en la integral.',
  params: [{ key: 'fn', label: 'Caso', options: Object.entries(AS).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }, { key: 'real', label: 'Área real (trozos en valor absoluto)', bool: true, init: false }],
  panels: [{ x: (p) => AS[p.fn as string].x, y: (p) => AS[p.fn as string].y, layers: [
    { t: 'area', f: (x, p) => AS[p.fn as string].f(x), from: (p) => AS[p.fn as string].a, to: (p) => AS[p.fn as string].b, signed: true },
    { t: 'curve', f: (x, p) => AS[p.fn as string].f(x) },
  ] }],
  readouts: (p) => { const k = AS[p.fn as string]; return [{ k: '∫ directa', v: `${k.directa} ≈ ${fmt(simpson(k.f, k.a, k.b), 3)}` }, { k: 'área real', v: k.real, accent: !!p.real }]; },
  lectura: (p) => { const k = AS[p.fn as string]; return p.real ? `Área real de ${k.tex}: se parte en las raíces y se suman valores absolutos: ${k.real}.` : `La integral directa de ${k.tex} vale ${k.directa}: la parte rayada (bajo el eje) cuenta negativa. Si te piden un área, hay que partir en las raíces.`; },
};

// ── excedentes · demanda p = a − 0.5q, oferta p = 20 + 1.5q ─────────────────────────────
const eq = (a: number) => { const q = (a - 20) / 2; return { q, p: 20 + 1.5 * q }; };
const excedentes: PlotConfig = {
  id: 'excedentes', titulo: 'Excedente del consumidor y del productor', tema: 6,
  prueba: 'Mueve la demanda (a) y lee EC (arriba) y EP (abajo) en el equilibrio.',
  params: [{ key: 'a', label: 'a en p = a − 0.5q', min: 60, max: 140, step: 1, init: 100 }],
  panels: [{ title: (p) => `Demanda p = ${num(p, 'a')} − 0.5q · Oferta p = 20 + 1.5q`, x: [0, 80], y: [0, 150], xLabel: 'q', yLabel: 'p (€)', layers: [
    { t: 'area', f: (q, p) => num(p, 'a') - 0.5 * q, g: (_q, p) => eq(num(p, 'a')).p, from: () => 0, to: (p) => eq(num(p, 'a')).q, cls: 'deriv' },
    { t: 'area', f: (_q, p) => eq(num(p, 'a')).p, g: (q) => 20 + 1.5 * q, from: () => 0, to: (p) => eq(num(p, 'a')).q, cls: 'tema' },
    { t: 'curve', f: (q, p) => num(p, 'a') - 0.5 * q, label: 'D' },
    { t: 'curve', f: (q) => 20 + 1.5 * q, cls: 'accent' },
    { t: 'point', at: (p) => [eq(num(p, 'a')).q, eq(num(p, 'a')).p], label: (p) => `(${nice(eq(num(p, 'a')).q)}, ${nice(eq(num(p, 'a')).p)})` },
    { t: 'text', at: (p) => { const e = eq(num(p, 'a')); return [e.q / 5, e.p + (num(p, 'a') - e.p) / 3 - 2]; }, text: () => 'EC', when: (p) => num(p, 'a') >= 80 },
    { t: 'text', at: (p) => { const e = eq(num(p, 'a')); return [e.q / 5, e.p - (e.p - 20) / 3 - 2]; }, text: () => 'EP', when: (p) => num(p, 'a') >= 80 },
  ] }],
  readouts: (p) => { const { q, p: pe } = eq(num(p, 'a')); return [{ k: 'EC', v: fmt(0.25 * q * q) }, { k: 'EP', v: fmt(0.75 * q * q) }, { k: 'p₀q₀', v: fmt(pe * q) }]; },
  lectura: (p) => { const { q, p: pe } = eq(num(p, 'a')); return `Equilibrio en q₀ = ${nice(q)}, p₀ = ${nice(pe)} €. EC = ∫₀^{q₀} D(q) dq − p₀q₀ = ${fmt(0.25 * q * q)} € (zona superior). EP = p₀q₀ − ∫₀^{q₀} S(q) dq = ${fmt(0.75 * q * q)} € (zona inferior).`; },
};

// ── diferencial-dy-dx ──────────────────────────────────────────────────────────────────
const dyf = (x: number) => x ** 3 - 2 * x * x + 3 * x - 4; const dyp = (x: number) => 3 * x * x - 4 * x + 3;
const diferencial: PlotConfig = {
  id: 'diferencial-dy-dx', titulo: 'dy frente a Δy', tema: 6,
  prueba: 'Reduce Δx: dy (por la tangente) y Δy (por la curva) se parecen cada vez más.',
  params: [{ key: 'dx', label: 'Δx', min: 0.01, max: 1, step: 0.01, init: 0.6 }],
  panels: [{ title: 'y = x³ − 2x² + 3x − 4 en x = 1', x: [0.5, 2], y: [-3.5, 0.5], layers: [
    { t: 'curve', f: dyf }, { t: 'line', m: () => dyp(1), at: () => [1, dyf(1)], cls: 'accent', dash: true },
    { t: 'seg', seg: (p) => [1, dyf(1), 1 + num(p, 'dx'), dyf(1)], cls: 'muted' },
    { t: 'seg', seg: (p) => [1 + num(p, 'dx'), dyf(1), 1 + num(p, 'dx'), dyf(1) + dyp(1) * num(p, 'dx')], cls: 'accent' },
    { t: 'seg', seg: (p) => [1 + num(p, 'dx') + 0.02, dyf(1), 1 + num(p, 'dx') + 0.02, dyf(1 + num(p, 'dx'))], cls: 'tema' },
    { t: 'point', at: () => [1, -2] },
  ] }],
  presets: [{ label: 'Δx = 0.04 (ejemplo)', values: { dx: 0.04 } }],
  readouts: (p) => { const d = num(p, 'dx'); return [{ k: 'dy = f′(1)Δx', v: fmt(dyp(1) * d, 4), accent: true }, { k: 'Δy', v: fmt(dyf(1 + d) - dyf(1), 4) }]; },
  lectura: (p) => { const d = num(p, 'dx'); return `Con Δx = ${fmt(d)}: dy = f′(1)·Δx = 2·${fmt(d)} = ${fmt(2 * d, 4)} y el cambio real Δy = ${fmt(dyf(1 + d) - dyf(1), 4)}. Para Δx pequeño, dy ≈ Δy.`; },
};

// ── area-entre-curvas ──────────────────────────────────────────────────────────────────
const AE: Record<string, { top: (x: number) => number; bot: (x: number) => number; a: number; b: number; tex: string; val: string; x: [number, number]; y: [number, number] }> = {
  a: { top: Math.sqrt, bot: (x) => x, a: 0, b: 1, tex: '√x y x', val: '1/6', x: [-0.1, 1.3], y: [-0.1, 1.3] },
  b: { top: () => 4, bot: (x) => x * x, a: -2, b: 2, tex: 'x² y 4', val: '32/3', x: [-3, 3], y: [-1, 5] },
};
const entreCurvas: PlotConfig = {
  id: 'area-entre-curvas', titulo: 'Área entre curvas: superior − inferior', tema: 6,
  prueba: 'Barre la franja vertical: su altura es siempre curva superior − curva inferior.',
  params: [{ key: 'fn', label: 'Curvas', options: Object.entries(AE).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }, { key: 'x', label: 'franja en x', min: -2, max: 2, step: 0.01, init: 0.5 }],
  panels: [{ x: (p) => AE[p.fn as string].x, y: (p) => AE[p.fn as string].y, layers: [
    { t: 'area', f: (x, p) => AE[p.fn as string].top(x), g: (x, p) => AE[p.fn as string].bot(x), from: (p) => AE[p.fn as string].a, to: (p) => AE[p.fn as string].b },
    { t: 'curve', f: (x, p) => AE[p.fn as string].top(x) }, { t: 'curve', f: (x, p) => AE[p.fn as string].bot(x), cls: 'deriv' },
    { t: 'seg', seg: (p) => { const k = AE[p.fn as string]; const x = Math.min(k.b, Math.max(k.a, num(p, 'x'))); return [x, k.bot(x), x, k.top(x)]; }, cls: 'accent' },
  ] }],
  readouts: (p) => [{ k: 'área', v: AE[p.fn as string].val, accent: true }],
  lectura: (p) => { const k = AE[p.fn as string]; return `Entre ${k.tex}, de x = ${fmt(k.a)} a x = ${fmt(k.b)}, cada franja mide (superior − inferior)·dx. Sumándolas: área = ${k.val}.`; },
};

// ── sustitucion-patron ─────────────────────────────────────────────────────────────────
const SU: Record<string, { tex: string; opciones: { u: string; ok: boolean; por: string }[]; res: string }> = {
  a: { tex: '∫ x√(x² + 5) dx', opciones: [{ u: 'u = x² + 5', ok: true, por: 'du = 2x dx; falta un 2 (constante): se ajusta con 1/2.' }, { u: 'u = x', ok: false, por: 'No simplifica nada: la raíz sigue igual.' }, { u: 'u = √(x² + 5)', ok: false, por: 'Funciona con más trabajo; la elección limpia es lo de dentro de la raíz.' }], res: '(1/3)(x² + 5)^{3/2} + C' },
  b: { tex: '∫ 2x/(x² + 5) dx', opciones: [{ u: 'u = x² + 5', ok: true, por: 'du = 2x dx aparece exacto: ∫ du/u = Ln|u|.' }, { u: 'u = 2x', ok: false, por: 'Su derivada (2) no deja el denominador más sencillo.' }], res: 'Ln(x² + 5) + C' },
  c: { tex: '∫ x³/√(1 + x⁴) dx', opciones: [{ u: 'u = 1 + x⁴', ok: true, por: 'du = 4x³ dx; falta un 4 (constante): factor 1/4.' }, { u: 'u = x³', ok: false, por: 'Su derivada 3x² no está en el integrando.' }], res: '(1/2)√(1 + x⁴) + C' },
  d: { tex: '∫ x e^{x²} dx', opciones: [{ u: 'u = x²', ok: true, por: 'du = 2x dx; factor 1/2.' }, { u: 'u = x', ok: false, por: 'e^{x²} no tiene primitiva inmediata en x.' }], res: '(1/2)e^{x²} + C' },
  e: { tex: '∫ e^{x²} dx', opciones: [{ u: 'u = x²', ok: false, por: 'du = 2x dx pero falta una x: es una variable y no se puede «ajustar». Nunca ajustes variables.' }], res: 'No tiene primitiva elemental' },
};
const sustitucion: PlotConfig = {
  id: 'sustitucion-patron', titulo: 'Detecta u y du', tema: 6,
  prueba: 'Elige una integral y prueba cada u: ¿aparece du en el integrando, salvo una constante?',
  params: [{ key: 'fn', label: 'Integral', options: Object.entries(SU).map(([v, k]) => ({ v, label: k.tex })), init: 'a' }, { key: 'k', label: 'u elegida', min: 0, max: 2, step: 1, init: 0, hidden: true }],
  panels: [],
  extra: (p, set) => { const k = SU[p.fn as string]; const i = Math.min(num(p, 'k'), k.opciones.length - 1); const o = k.opciones[i]; return <div className="ui sust"><p className="sust__int"><F s={k.tex} /></p><div className="explorable__controls" role="group" aria-label="Elige u">{k.opciones.map((op, j) => <button key={j} type="button" className={`btn ${j === i ? 'btn--primary' : 'btn--ghost'}`} aria-pressed={j === i} onClick={() => set({ k: j })}><F s={op.u} /></button>)}</div><p className={o.ok ? 'pos' : 'neg'}>{o.ok ? '✓ Buena elección. ' : '✕ '}<F s={o.por} /></p>{o.ok && <p>Resultado: <strong><F s={k.res} /></strong></p>}</div>; },
  lectura: (p) => { const k = SU[p.fn as string]; const o = k.opciones[Math.min(num(p, 'k'), k.opciones.length - 1)]; return `${k.tex} con ${o.u}: ${o.por}`; },
};

export const configs: Record<string, PlotConfig> = {
  'familia-antiderivadas': fam, riemann, 'teorema-fundamental': tfc, 'area-con-signo': areaSigno, excedentes,
  'diferencial-dy-dx': diferencial, 'area-entre-curvas': entreCurvas, 'sustitucion-patron': sustitucion,
};

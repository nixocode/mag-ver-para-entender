import type { PlotConfig, P } from '../core/Plot';
import { fmt } from '../core/Plot';
import { num } from '../core/util';

// ── maquina-funcion ────────────────────────────────────────────────────────────────────
const MQ: Record<string, { f: (x: number) => number; tex: string; guard: (x: number) => string | null; x: [number, number]; y: [number, number] }> = {
  coste: { f: (q) => (500 + 8 * q) / q, tex: 'C(q) = (500 + 8q)/q', guard: (q) => (q === 0 ? 'q = 0 anula el denominador' : null), x: [-5, 100], y: [0, 120] },
  raiz: { f: (x) => Math.sqrt(x + 5) / (x - 1), tex: 'f(x) = √(x + 5)/(x − 1)', guard: (x) => (x < -5 ? 'x + 5 < 0: raíz de un negativo' : x === 1 ? 'x = 1 anula el denominador' : null), x: [-6, 8], y: [-6, 6] },
  igual: { f: (x) => (x * x - 4) / (x - 2), tex: 'f(x) = (x² − 4)/(x − 2)', guard: (x) => (x === 2 ? 'x = 2 anula el denominador (g(x) = x + 2 sí vale 4 ahí: f ≠ g)' : null), x: [-3, 5], y: [-2, 8] },
};
const maquina: PlotConfig = {
  id: 'maquina-funcion', titulo: 'La función como máquina', tema: 2,
  prueba: 'Mete un valor de entrada: la máquina devuelve la salida o lo rechaza explicando por qué (dominio).',
  params: [{ key: 'fn', label: 'Regla', options: Object.entries(MQ).map(([v, k]) => ({ v, label: k.tex })), init: 'coste' }, { key: 'x', label: 'entrada x', min: -8, max: 100, step: 0.5, init: 10 }],
  panels: [{ title: (p) => MQ[p.fn as string].tex, x: (p) => MQ[p.fn as string].x, y: (p) => MQ[p.fn as string].y, layers: [
    { t: 'curve', f: (x, p) => MQ[p.fn as string].f(x) },
    { t: 'point', at: (p) => [num(p, 'x'), MQ[p.fn as string].f(num(p, 'x'))], cls: 'accent', when: (p) => !MQ[p.fn as string].guard(num(p, 'x')) },
    { t: 'point', at: () => [2, 4], open: true, when: (p) => p.fn === 'igual' },
  ] }],
  extra: (p) => { const k = MQ[p.fn as string]; const x = num(p, 'x'); const g = k.guard(x); return <div className="maquina ui" aria-hidden="true"><span className="maquina__in">{fmt(x)}</span><span>→</span><span className="maquina__box">{k.tex.split('=')[0].trim()}</span><span>→</span><span className={g ? 'maquina__out neg' : 'maquina__out'}>{g ? '✕ rechazado' : fmt(k.f(x), 3)}</span></div>; },
  lectura: (p) => { const k = MQ[p.fn as string]; const x = num(p, 'x'); const g = k.guard(x); return g ? `La entrada x = ${fmt(x)} no está en el dominio: ${g}.` : `Entra x = ${fmt(x)} y sale ${fmt(k.f(x), 3)}.`; },
};

// ── funcion-a-trozos ───────────────────────────────────────────────────────────────────
const TR: Record<string, { f: (x: number) => number; saltos: number[]; tex: string; x: [number, number]; y: [number, number]; xl: string; yl: string }> = {
  envio: { f: (x) => (x < 30 ? 5 : x < 60 ? 2.5 : 0), saltos: [30, 60], tex: 'Envío: 5 € (< 30 €), 2.5 € (30–60 €), gratis (≥ 60 €)', x: [0, 90], y: [-1, 7], xl: 'compra (€)', yl: 'envío (€)' },
  parking: { f: (h) => (h <= 0 ? 0 : h <= 1 ? 3 : 3 + 2 * Math.ceil(h - 1)), saltos: [0, 1, 2, 3, 4, 5], tex: 'Parking: 3 € la 1.ª hora, 2 € cada hora o fracción', x: [0, 6], y: [0, 15], xl: 'horas', yl: '€' },
  luz: { f: (k) => (k <= 150 ? 0.12 * k : 18 + 0.18 * (k - 150)), saltos: [], tex: 'Tramos de luz: 0.12 €/kWh hasta 150, 0.18 € después', x: [0, 400], y: [0, 70], xl: 'kWh', yl: '€' },
};
const trozos: PlotConfig = {
  id: 'funcion-a-trozos', titulo: 'Tarifas por tramos', tema: 2,
  prueba: 'Arrastra x y lee el precio. Activa «¿Salta?» para ver dónde la gráfica da saltos (Tema 3).',
  params: [{ key: 'fn', label: 'Tarifa', options: Object.entries(TR).map(([v, k]) => ({ v, label: k.tex })), init: 'envio' }, { key: 'x', label: 'x', min: 0, max: 400, step: 0.5, init: 20 }, { key: 'salta', label: '¿Salta?', bool: true, init: false }],
  handles: [{ x: 'x', yOf: (p) => TR[p.fn as string].f(num(p, 'x')), label: 'Valor de x' }],
  panels: [{ title: (p) => TR[p.fn as string].tex, x: (p) => TR[p.fn as string].x, y: (p) => TR[p.fn as string].y, xLabel: 'x', layers: [
    { t: 'curve', f: (x, p) => TR[p.fn as string].f(x) },
    ...[0, 1, 2, 3, 4, 5].map((i) => ({ t: 'vline' as const, x: (p: P) => TR[p.fn as string].saltos[i], cls: 'accent' as const, when: (p: P) => !!p.salta && i < TR[p.fn as string].saltos.length })),
  ] }],
  readouts: (p) => [{ k: 'G(x)', v: `${fmt(TR[p.fn as string].f(num(p, 'x')))} €`, accent: true }],
  lectura: (p) => { const k = TR[p.fn as string]; const x = num(p, 'x'); return `Con x = ${fmt(x)} la tarifa da ${fmt(k.f(x))} €. ${p.salta ? (p.fn === 'luz' ? 'Esta tarifa no salta: los tramos empalman (continua), solo cambia la pendiente.' : 'La gráfica salta en los cambios de tramo: es discontinua ahí.') : ''}`; },
};

// ── inversa-espejo ─────────────────────────────────────────────────────────────────────
const IV: Record<string, { f: (x: number) => number; inv: (x: number) => number; tex: string; itex: string }> = {
  libras: { f: (x) => 0.86 * x, inv: (y) => y / 0.86, tex: 'f(x) = 0.86x (€ → £)', itex: 'f⁻¹(x) = x/0.86' },
  lineal: { f: (x) => 2 * x + 1, inv: (y) => (y - 1) / 2, tex: 'g(x) = 2x + 1', itex: 'g⁻¹(x) = (x − 1)/2' },
  cubo: { f: (x) => x ** 3 / 4, inv: (y) => Math.cbrt(4 * y), tex: 'h(x) = x³/4', itex: 'h⁻¹(x) = ∛(4x)' },
};
const inversa: PlotConfig = {
  id: 'inversa-espejo', titulo: 'f y f⁻¹ son simétricas respecto a y = x', tema: 2,
  prueba: 'Arrastra el punto sobre f: su reflejo (b, a) se mueve sobre f⁻¹.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(IV).map(([v, k]) => ({ v, label: k.tex })), init: 'lineal' }, { key: 'x', label: 'a', min: -4, max: 4, step: 0.05, init: 1 }],
  handles: [{ x: 'x', yOf: (p) => IV[p.fn as string].f(num(p, 'x')), label: 'Punto (a, f(a))' }],
  panels: [{ x: [-5, 5], y: [-5, 5], equal: true, layers: [
    { t: 'curve', f: (x) => x, cls: 'muted', dash: true },
    { t: 'curve', f: (x, p) => IV[p.fn as string].f(x) },
    { t: 'curve', f: (x, p) => IV[p.fn as string].inv(x), cls: 'deriv' },
    { t: 'seg', seg: (p) => { const a = num(p, 'x'), b = IV[p.fn as string].f(a); return [a, b, b, a]; }, cls: 'muted', dash: true },
    { t: 'point', at: (p) => { const a = num(p, 'x'); const b = IV[p.fn as string].f(a); return [b, a]; }, cls: 'tema', label: () => '(b, a)' },
  ] }],
  readouts: (p) => { const a = num(p, 'x'); const b = IV[p.fn as string].f(a); return [{ k: '(a, b)', v: `(${fmt(a)}, ${fmt(b)})` }, { k: 'reflejo', v: `(${fmt(b)}, ${fmt(a)})`, accent: true }]; },
  lectura: (p) => { const k = IV[p.fn as string]; const a = num(p, 'x'); const b = k.f(a); return `${k.tex} lleva ${fmt(a)} a ${fmt(b)}; la inversa ${k.itex} deshace el camino: lleva ${fmt(b)} a ${fmt(a)}. Las dos gráficas son simétricas respecto a la recta y = x.`; },
};

// ── recta-vertical ─────────────────────────────────────────────────────────────────────
const RV: Record<string, { ys: (x: number) => number[]; tex: string; esFuncion: boolean; x: [number, number] }> = {
  par: { ys: (x) => (x >= 0 ? [Math.sqrt(x / 2), -Math.sqrt(x / 2)] : []), tex: 'x = 2y²', esFuncion: false, x: [-1, 8] },
  par2: { ys: (x) => (x >= -4 ? [Math.sqrt(x + 4), -Math.sqrt(x + 4)] : []), tex: 'y² = x + 4', esFuncion: false, x: [-5, 6] },
  abs: { ys: (x) => [Math.abs(x) - 3], tex: 'y = |x| − 3', esFuncion: true, x: [-6, 6] },
  cub: { ys: (x) => [x ** 3 / 8 - x], tex: 'y = x³/8 − x', esFuncion: true, x: [-5, 5] },
};
const rectaVertical: PlotConfig = {
  id: 'recta-vertical', titulo: '¿Es función? La prueba de la recta vertical', tema: 2,
  prueba: 'Arrastra la recta vertical: si en algún sitio corta dos veces, no es función.',
  params: [{ key: 'fn', label: 'Curva', options: Object.entries(RV).map(([v, k]) => ({ v, label: k.tex })), init: 'par' }, { key: 'x', label: 'recta en x', min: -6, max: 8, step: 0.05, init: 2 }],
  handles: [{ x: 'x', yOf: () => 0, label: 'Recta vertical' }],
  panels: [{ title: (p) => RV[p.fn as string].tex, x: (p) => RV[p.fn as string].x, y: [-5, 5], layers: [
    { t: 'xcurve', g: (y, p) => (p.fn === 'par' ? 2 * y * y : p.fn === 'par2' ? y * y - 4 : NaN) },
    { t: 'curve', f: (x, p) => (RV[p.fn as string].esFuncion ? RV[p.fn as string].ys(x)[0] : NaN) },
    { t: 'vline', x: (p) => num(p, 'x'), cls: 'accent', dash: false },
    ...[0, 1].map((i) => ({ t: 'point' as const, cls: 'bad' as const, at: (p: P) => [num(p, 'x'), RV[p.fn as string].ys(num(p, 'x'))[i]] as [number, number], when: (p: P) => RV[p.fn as string].ys(num(p, 'x')).length > i })),
  ] }],
  readouts: (p) => { const n = RV[p.fn as string].ys(num(p, 'x')).filter((v, i, a) => a.findIndex((w) => Math.abs(w - v) < 1e-9) === i).length; return [{ k: 'cortes', v: String(n), accent: n > 1 }]; },
  lectura: (p) => { const k = RV[p.fn as string]; const n = k.ys(num(p, 'x')).filter((v, i, a) => a.findIndex((w) => Math.abs(w - v) < 1e-9) === i).length; return `La recta x = ${fmt(num(p, 'x'))} corta ${k.tex} ${n} ${n === 1 ? 'vez' : 'veces'}. ${k.esFuncion ? 'Cualquier vertical corta una vez como mucho: es función de x.' : 'Hay verticales que cortan dos veces: no es función de x.'}`; },
};

// ── simetrias ──────────────────────────────────────────────────────────────────────────
const SM: Record<string, { f: (x: number) => number; tex: string; par: boolean; impar: boolean }> = {
  x2: { f: (x) => x * x, tex: 'y = x²', par: true, impar: false },
  x3: { f: (x) => x ** 3, tex: 'y = x³', par: false, impar: true },
  x4: { f: (x) => x ** 4 - 5 * x * x + 4, tex: 'y = x⁴ − 5x² + 4', par: true, impar: false },
  mix: { f: (x) => x ** 3 / 3 + x * x / 2, tex: 'y = x³/3 + x²/2', par: false, impar: false },
};
const simetrias: PlotConfig = {
  id: 'simetrias', titulo: 'Simetría respecto al eje y, al eje x y al origen', tema: 2,
  prueba: 'Elige una reflexión: aparece una copia fantasma; si coincide con la original, hay simetría.',
  params: [{ key: 'fn', label: 'Función', options: Object.entries(SM).map(([v, k]) => ({ v, label: k.tex })), init: 'x4' }, { key: 'r', label: 'Reflejar respecto a', options: [{ v: 'y', label: 'eje y: (x, y) → (−x, y)' }, { v: 'x', label: 'eje x: (x, y) → (x, −y)' }, { v: 'o', label: 'origen: (x, y) → (−x, −y)' }], init: 'y' }],
  panels: [{ x: [-3, 3], y: [-5, 5], equal: false, layers: [
    { t: 'curve', f: (x, p) => SM[p.fn as string].f(x) },
    { t: 'curve', f: (x, p) => { const f = SM[p.fn as string].f; return p.r === 'y' ? f(-x) : p.r === 'x' ? -f(x) : -f(-x); }, cls: 'accent', dash: true },
  ] }],
  readouts: (p) => { const k = SM[p.fn as string]; const ok = p.r === 'y' ? k.par : p.r === 'o' ? k.impar : false; return [{ k: '¿coincide?', v: ok ? '✓ sí' : '✕ no', accent: ok }]; },
  lectura: (p) => { const k = SM[p.fn as string]; const ok = p.r === 'y' ? k.par : p.r === 'o' ? k.impar : false; const test = p.r === 'y' ? 'f(−x) = f(x)' : p.r === 'o' ? 'f(−x) = −f(x)' : 'cambiar y por −y deja la ecuación igual'; return `${k.tex}: la prueba algebraica es ${test}. ${ok ? 'Se cumple: la copia coincide.' : 'No se cumple: la copia no coincide.'}${p.r === 'x' ? ' Una función (salvo y = 0) nunca es simétrica respecto al eje x.' : ''}`; },
};

// ── composicion-orden ──────────────────────────────────────────────────────────────────
const composicion: PlotConfig = {
  id: 'composicion-orden', titulo: 'Descuento y después IVA (¿o al revés?)', tema: 2,
  prueba: 'Cambia el orden de las máquinas y el tipo de descuento: ¿sale lo mismo?',
  params: [{ key: 'x', label: 'precio x (€)', min: 10, max: 200, step: 1, init: 100 }, { key: 'tipo', label: 'Descuento', options: [{ v: 'fijo', label: '10 € fijos: d(x) = x − 10' }, { v: 'pct', label: '20 %: d(x) = 0.8x' }], init: 'fijo' }],
  panels: [],
  extra: (p) => { const x = num(p, 'x'); const d = (v: number) => (p.tipo === 'fijo' ? v - 10 : 0.8 * v); const v = (q: number) => 1.21 * q; return <div className="ui"><p>v∘d: primero descuento, luego IVA → {fmt(x)} → {fmt(d(x))} → <strong>{fmt(v(d(x)))} €</strong></p><p>d∘v: primero IVA, luego descuento → {fmt(x)} → {fmt(v(x))} → <strong>{fmt(d(v(x)))} €</strong></p></div>; },
  lectura: (p) => { const x = num(p, 'x'); const d = (v: number) => (p.tipo === 'fijo' ? v - 10 : 0.8 * v); const a = 1.21 * d(x), b = d(1.21 * x); return Math.abs(a - b) < 1e-9 ? `Con un descuento porcentual las dos composiciones dan ${fmt(a)} €: multiplicar por 0.8 y por 1.21 conmuta.` : `v(d(${fmt(x)})) = ${fmt(a)} € pero d(v(${fmt(x)})) = ${fmt(b)} €: la composición no es conmutativa (diferencia ${fmt(a - b)} €, el IVA de los 10 €).`; },
};

export const configs: Record<string, PlotConfig> = {
  'maquina-funcion': maquina, 'funcion-a-trozos': trozos, 'inversa-espejo': inversa, 'recta-vertical': rectaVertical,
  simetrias, 'composicion-orden': composicion,
};

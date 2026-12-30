import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { formula } from '@/lib/formulas';
import { F } from './F';

// Config-driven 2D explorable engine (§7 "shared engine", §6.6 conventions, §11.4 contract).
// One config = one explorable: params (sliders/toggles), panels of layers, draggable handles, presets,
// readouts and a mandatory `lectura(state)` text that doubles as the accessible description.
// Titles, readouts, `lectura` and option labels are plain text: the formulas in them are drawn (see F.tsx).

export type P = Record<string, number | boolean | string>;
type Fn = (x: number, p: P) => number;
export type Cls = 'main' | 'deriv' | 'accent' | 'aux' | 'tema' | 'muted' | 'good' | 'bad';

export type Layer =
  | { t: 'curve'; f: Fn; cls?: Cls; dash?: boolean; from?: (p: P) => number; to?: (p: P) => number; label?: string | ((p: P) => string); labelAt?: (p: P) => number; when?: (p: P) => boolean; width?: number; une?: boolean } // une: joins the jumps with a vertical line (a stock that is refilled)
  | { t: 'xcurve'; g: (y: number, p: P) => number; cls?: Cls; dash?: boolean; when?: (p: P) => boolean } // x = g(y)
  | { t: 'area'; f: Fn; g?: Fn; from: (p: P) => number; to: (p: P) => number; signed?: boolean; cls?: Cls; when?: (p: P) => boolean }
  | { t: 'rects'; rects: (p: P) => { x: number; w: number; h: number; neg?: boolean }[]; when?: (p: P) => boolean }
  | { t: 'poly'; pts: (p: P) => [number, number][]; cls?: Cls; fill?: boolean; when?: (p: P) => boolean }
  | { t: 'seg'; seg: (p: P) => [number, number, number, number]; cls?: Cls; dash?: boolean; arrow?: boolean; when?: (p: P) => boolean }
  | { t: 'line'; m: (p: P) => number; at: (p: P) => [number, number]; cls?: Cls; dash?: boolean; when?: (p: P) => boolean }
  | { t: 'vline'; x: (p: P) => number; cls?: Cls; dash?: boolean; label?: (p: P) => string; when?: (p: P) => boolean }
  | { t: 'hline'; y: (p: P) => number; cls?: Cls; dash?: boolean; label?: (p: P) => string; when?: (p: P) => boolean }
  | { t: 'point'; at: (p: P) => [number, number]; open?: boolean; label?: (p: P) => string; cls?: Cls; when?: (p: P) => boolean }
  | { t: 'text'; at: (p: P) => [number, number]; text: (p: P) => string; cls?: Cls; anchor?: 'start' | 'middle' | 'end'; when?: (p: P) => boolean }
  | { t: 'contour'; f: (x: number, y: number, p: P) => number; levels: (p: P) => number[]; cls?: Cls; when?: (p: P) => boolean };

export type Panel = {
  x: [number, number] | ((p: P) => [number, number]); y: [number, number] | ((p: P) => [number, number]);
  xLabel?: string; yLabel?: string; layers: Layer[]; height?: number; title?: string | ((p: P) => string);
  xTicks?: number[]; yTicks?: number[]; equal?: boolean;
  /** 'x': only the horizontal axis (a number line). 'no': a drawing without axes. */
  ejes?: 'x' | 'no';
};
export type Param =
  | { key: string; label: string; min: number; max: number; step: number; init: number; fmt?: (v: number) => string; hidden?: boolean }
  | { key: string; label: string; bool: true; init: boolean; hidden?: boolean }
  | { key: string; label: string; options: { v: string; label: string }[]; init: string; hidden?: boolean };
export type Handle = { x: string; y?: string; yOf?: (p: P) => number; panel?: number; label: string; cls?: Cls };

export type PlotConfig = {
  id: string; titulo: string; prueba: string; lectura: (p: P) => string;
  params: Param[]; panels: Panel[]; handles?: Handle[];
  presets?: { label: string; values: Partial<P> }[];
  readouts?: (p: P) => { k: string; v: string; accent?: boolean }[];
  extra?: (p: P, set: (patch: Partial<P>) => void) => ReactNode;
  actions?: { label: string; run: (p: P, set: (patch: Partial<P>) => void, animate: (seq: Partial<P>[], ms?: number) => void) => void }[];
  desmos?: (p: P) => string;
  tema?: number;
};

export const fmt = (v: number, d = 2) => (Number.isFinite(v) ? String(+(Math.abs(v) < 1e-9 ? 0 : v).toFixed(d)).replace('-', '−') : '—');
export const fx = (v: number, d = 2) => fmt(v, d);
const W = 560;
const PAD = { l: 44, r: 16, t: 14, b: 34 };
const resolve = <T,>(v: T | ((p: P) => T), p: P): T => (typeof v === 'function' ? (v as (p: P) => T)(p) : v);

function niceTicks(a: number, b: number, n = 6): number[] {
  const span = b - a; if (span <= 0) return [];
  const raw = span / n; const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n + 1) ?? mag * 10;
  const out: number[] = []; for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push(Math.round(v / step) * step);
  return out;
}
const tick = (v: number) => (Math.abs(v) >= 1000 ? `${+(v / 1000).toFixed(1)}k` : `${+v.toFixed(3)}`).replace('-', '−');

type Salto = { x: number; izq: number; der: number };
/** The jump of f between two close points, or null if it is continuous there: at a jump, halving the gap does not bring the two heights together. */
function salto(f: (x: number) => number, l: number, r: number): Salto | null {
  let yl = f(l), yr = f(r); const ini = Math.abs(yr - yl);
  for (let i = 0; i < 45; i++) { const m = (l + r) / 2, y = f(m); if (!Number.isFinite(y)) return { x: m, izq: yl, der: NaN }; if (Math.abs(y - yl) > Math.abs(yr - y)) { r = m; yr = y; } else { l = m; yl = y; } }
  return Math.abs(yr - yl) > ini / 4 ? { x: r, izq: yl, der: yr } : null;
}
const ancho = (t: string) => t.length * 7; // of a chart label, near enough

// Marching squares: returns line segments for f(x,y) = level.
function contourSegs(f: (x: number, y: number) => number, [x0, x1]: number[], [y0, y1]: number[], level: number, n = 60) {
  const segs: [number, number, number, number][] = [];
  const dx = (x1 - x0) / n, dy = (y1 - y0) / n;
  const v: number[][] = [];
  for (let i = 0; i <= n; i++) { v[i] = []; for (let j = 0; j <= n; j++) v[i][j] = f(x0 + i * dx, y0 + j * dy) - level; }
  const lerp = (a: number, b: number) => (Math.abs(a - b) < 1e-12 ? 0.5 : a / (a - b));
  for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
    const a = v[i][j], b = v[i + 1][j], c = v[i + 1][j + 1], d = v[i][j + 1];
    if (![a, b, c, d].every(Number.isFinite)) continue;
    const X = x0 + i * dx, Y = y0 + j * dy;
    const pts: [number, number][] = [];
    if ((a > 0) !== (b > 0)) pts.push([X + lerp(a, b) * dx, Y]);
    if ((b > 0) !== (c > 0)) pts.push([X + dx, Y + lerp(b, c) * dy]);
    if ((c > 0) !== (d > 0)) pts.push([X + dx - lerp(c, d) * dx, Y + dy]);
    if ((d > 0) !== (a > 0)) pts.push([X, Y + dy - lerp(d, a) * dy]);
    if (pts.length >= 2) segs.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
    if (pts.length === 4) segs.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]);
  }
  return segs;
}

function initial(cfg: PlotConfig, over?: Partial<P>): P {
  const p: P = {}; for (const q of cfg.params) p[q.key] = q.init; return { ...p, ...(over ?? {}) } as P;
}

export function readUrl(id: string, cfg: PlotConfig): Partial<P> {
  if (typeof window === 'undefined') return {};
  const u = new URLSearchParams(window.location.search);
  if (u.get('viz') !== id) return {};
  const out: Partial<P> = {};
  for (const q of cfg.params) { const v = u.get(q.key); if (v === null) continue; if ('bool' in q) out[q.key] = v === '1' || v === 'true'; else if ('options' in q) out[q.key] = v; else if (Number.isFinite(+v)) out[q.key] = Math.min(q.max, Math.max(q.min, +v)); }
  return out;
}

/** Optional props shared by Plot and the per-tema Host components. `reto` hides presets and action buttons (they could give the answer away), hides the title and the «Prueba tú» line (the reto's task replaces it) and folds the reading. */
export type PlotExtra = { initial?: Partial<P>; controlled?: Partial<P>; compact?: boolean; onChange?: (p: P) => void; reto?: boolean };
export default function Plot({ cfg, initial: init, controlled, compact, onChange, reto }: { cfg: PlotConfig } & PlotExtra) {
  const uid = useId().replace(/:/g, '');
  const [p, setP] = useState<P>(() => initial(cfg, init));
  const timers = useRef<number[]>([]);
  const svgRefs = useRef<(SVGSVGElement | null)[]>([]);
  const drag = useRef<{ h: Handle; panel: number } | null>(null);
  useEffect(() => { const u = readUrl(cfg.id, cfg); if (Object.keys(u).length) setP((s) => ({ ...s, ...u }) as P); }, [cfg.id]);
  useEffect(() => { if (controlled) setP((s) => ({ ...s, ...controlled }) as P); }, [JSON.stringify(controlled ?? {})]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  useEffect(() => { onChange?.(p); }, [p]);

  const set = (patch: Partial<P>) => setP((s) => {
    const n = { ...s, ...patch } as P;
    for (const q of cfg.params) if ('min' in q && typeof n[q.key] === 'number') n[q.key] = Math.round(Math.min(q.max, Math.max(q.min, n[q.key] as number)) / q.step) * q.step;
    return n;
  });
  // Pointer drags fire faster than the screen refreshes: keep only the latest position and apply it once per frame.
  const pending = useRef<Partial<P> | null>(null);
  const raf = useRef(0);
  const rect = useRef<DOMRect | null>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const setSoon = (patch: Partial<P>) => {
    pending.current = { ...(pending.current ?? {}), ...patch };
    if (!raf.current) raf.current = requestAnimationFrame(() => { raf.current = 0; const q = pending.current; pending.current = null; if (q) set(q); });
  };
  const animate = (seq: Partial<P>[], ms = 600) => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduce) { set(Object.assign({}, ...seq)); return; }
    seq.forEach((s, i) => timers.current.push(window.setTimeout(() => set(s), i * ms)));
  };
  const paramOf = (k: string) => cfg.params.find((q) => q.key === k) as Extract<Param, { min: number }> | undefined;

  const text = cfg.lectura(p);

  const renderPanel = (pn: Panel, pi: number) => {
    const H = pn.height ?? (compact ? 300 : 360);
    const [x0, x1] = resolve(pn.x, p); const [y0, y1] = resolve(pn.y, p);
    const sx = (x: number) => PAD.l + ((x - x0) / (x1 - x0)) * (W - PAD.l - PAD.r);
    const sy = (y: number) => H - PAD.b - ((y - y0) / (y1 - y0)) * (H - PAD.t - PAD.b);
    const ix = (px: number) => x0 + ((px - PAD.l) / (W - PAD.l - PAD.r)) * (x1 - x0);
    const iy = (py: number) => y0 + ((H - PAD.b - py) / (H - PAD.t - PAD.b)) * (y1 - y0);
    const clipId = `${uid}-c${pi}`;
    /** The curve as a path, cut where the function jumps, and where those jumps are. */
    const trazo = (f: (x: number) => number, a: number, b: number, une?: boolean) => {
      let d = '', pen = false, xp = a, yp = NaN; const alto = y1 - y0, n = 320, saltos: Salto[] = [];
      const va = (x: number, y: number) => { d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`; pen = true; };
      for (let i = 0; i <= n; i++) {
        const x = a + ((b - a) * i) / n, y = f(x);
        if (!Number.isFinite(y) || y > y1 + alto * 4 || y < y0 - alto * 4) { pen = false; continue; }
        const s = pen && !une && Math.abs(y - yp) > alto * 0.02 ? salto(f, xp, x) : null;
        if (s) {
          if ([s.izq, s.der].every((v) => v > y0 - alto && v < y1 + alto)) { va(s.x, s.izq); pen = false; va(s.x, s.der); saltos.push(s); } else pen = false; // else: an asymptote
        }
        va(x, y); xp = x; yp = y;
      }
      return { d, saltos };
    };
    /** The two ends at a jump: a full dot at the value of the function and an open one on the other side. */
    const extremos = (f: (x: number) => number, s: Salto, cls: Cls) => {
      const v = f(Math.round(s.x * 1e6) / 1e6), ps = [s.izq, s.der].map((y) => ({ y, abierto: !(Math.abs(y - v) < (y1 - y0) * 1e-6) }));
      if (Number.isFinite(v) && ps.every((q) => q.abierto)) ps.push({ y: v, abierto: false });
      return ps.map((q, i) => <circle key={`${s.x}-${i}`} cx={sx(s.x)} cy={sy(q.y)} r={4.5} className={`viz-point viz-point--${q.abierto ? 'open' : cls}`} />);
    };
    /** A label next to a point: on its left when it does not fit on its right. */
    const junto = (x: number, t: string) => (x + 8 + ancho(t) > W - PAD.r && x - 8 - ancho(t) > PAD.l ? { x: x - 8, textAnchor: 'end' as const } : { x: x + 8, textAnchor: 'start' as const });
    const xt = pn.ejes === 'no' ? [] : (pn.xTicks ?? niceTicks(x0, x1, 6)); const yt = pn.ejes ? [] : (pn.yTicks ?? niceTicks(y0, y1, 5));
    const axisY = y0 <= 0 && y1 >= 0 ? sy(0) : H - PAD.b; const axisX = x0 <= 0 && x1 >= 0 ? sx(0) : PAD.l;
    const on = (l: Layer) => !('when' in l) || !l.when || l.when(p);
    const title = pn.title ? resolve(pn.title, p) : undefined, textos: ReactNode[] = [], puntos: ReactNode[] = [];
    return (
      <div key={pi} className="plot__panel">
        {title && <p className="plot__ptitle ui"><F s={title} /></p>}
        <svg ref={(el) => { svgRefs.current[pi] = el; }} viewBox={`0 0 ${W} ${H}`} className="explorable__svg" role="group" aria-label={title ?? cfg.titulo} aria-describedby={`${uid}-lec`}
          onPointerMove={(e) => {
            const d = drag.current; const svg = svgRefs.current[pi]; if (!d || d.panel !== pi || !svg) return;
            const r = rect.current ?? (rect.current = svg.getBoundingClientRect()); const px = ((e.clientX - r.left) / r.width) * W; const py = ((e.clientY - r.top) / r.height) * H;
            const patch: Partial<P> = { [d.h.x]: ix(px) }; if (d.h.y) patch[d.h.y] = iy(py); setSoon(patch);
          }}
          onPointerUp={() => { drag.current = null; rect.current = null; }} onPointerCancel={() => { drag.current = null; rect.current = null; }}>
          <defs>
            <clipPath id={clipId}><rect x={PAD.l} y={PAD.t} width={W - PAD.l - PAD.r} height={H - PAD.t - PAD.b} /></clipPath>
            <pattern id={`${uid}-hatch`} width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" className="viz-hatch-bg" /><line x1="0" y1="0" x2="0" y2="8" className="viz-hatch" /></pattern>
            <marker id={`${uid}-arr`} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" className="viz-arrowhead" /></marker>
          </defs>
          {xt.map((v) => <line key={`gx${v}`} x1={sx(v)} x2={sx(v)} y1={PAD.t} y2={H - PAD.b} className="viz-grid" />)}
          {yt.map((v) => <line key={`gy${v}`} x1={PAD.l} x2={W - PAD.r} y1={sy(v)} y2={sy(v)} className="viz-grid" />)}
          {pn.ejes !== 'no' && <line x1={PAD.l} x2={W - PAD.r} y1={axisY} y2={axisY} className="viz-axis" />}
          {!pn.ejes && <line x1={axisX} x2={axisX} y1={PAD.t} y2={H - PAD.b} className="viz-axis" />}
          <g clipPath={`url(#${clipId})`}>
            {pn.layers.filter(on).map((l, li) => {
              const k = `${pi}-${li}`;
              switch (l.t) {
                case 'curve': { const a = l.from ? l.from(p) : x0; const b = l.to ? l.to(p) : x1; const f = (x: number) => l.f(x, p), { d, saltos } = trazo(f, a, b, l.une); if (saltos.length) puntos.push(<g key={k} className="viz-salto">{saltos.map((s) => extremos(f, s, l.cls ?? 'main'))}</g>); return <path key={k} d={d} className={`viz-curve viz-${l.cls ?? 'main'}${l.dash ? ' viz-dash' : ''}`} style={l.width ? { strokeWidth: l.width } : undefined} />; }
                case 'xcurve': { let d = ''; let pen = false; for (let i = 0; i <= 300; i++) { const y = y0 + ((y1 - y0) * i) / 300; const x = l.g(y, p); if (!Number.isFinite(x)) { pen = false; continue; } d += `${pen ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`; pen = true; } return <path key={k} d={d} className={`viz-curve viz-${l.cls ?? 'main'}${l.dash ? ' viz-dash' : ''}`} />; }
                case 'area': {
                  const a = l.from(p), b = l.to(p); const n = 200; const top: string[] = []; const bot: string[] = [];
                  const els: ReactNode[] = [];
                  if (l.signed) {
                    // split into same-sign pieces so negative parts get the hatch
                    let start = a; let sign = Math.sign(l.f(a + 1e-9, p) - (l.g ? l.g(a + 1e-9, p) : 0));
                    const pieces: [number, number, number][] = [];
                    for (let i = 1; i <= n; i++) { const x = a + ((b - a) * i) / n; const s = Math.sign(l.f(x, p) - (l.g ? l.g(x, p) : 0)); if (s !== sign && s !== 0) { pieces.push([start, x, sign]); start = x; sign = s; } }
                    pieces.push([start, b, sign]);
                    pieces.forEach(([pa, pb, s], i) => {
                      const tp: string[] = []; const bp: string[] = [];
                      for (let j = 0; j <= 60; j++) { const x = pa + ((pb - pa) * j) / 60; tp.push(`${sx(x).toFixed(1)},${sy(l.f(x, p)).toFixed(1)}`); bp.push(`${sx(x).toFixed(1)},${sy(l.g ? l.g(x, p) : 0).toFixed(1)}`); }
                      els.push(<polygon key={`${k}-${i}`} points={[...tp, ...bp.reverse()].join(' ')} className={s < 0 ? 'viz-area-neg' : `viz-area viz-area--${l.cls ?? 'tema'}`} fill={s < 0 ? `url(#${uid}-hatch)` : undefined} />);
                    });
                    return <g key={k}>{els}</g>;
                  }
                  for (let i = 0; i <= n; i++) { const x = a + ((b - a) * i) / n; top.push(`${sx(x).toFixed(1)},${sy(l.f(x, p)).toFixed(1)}`); bot.push(`${sx(x).toFixed(1)},${sy(l.g ? l.g(x, p) : 0).toFixed(1)}`); }
                  return <polygon key={k} points={[...top, ...bot.reverse()].join(' ')} className={`viz-area viz-area--${l.cls ?? 'tema'}`} />;
                }
                case 'rects': return <g key={k}>{l.rects(p).map((r, i) => { const yA = sy(Math.max(0, r.h)), yB = sy(Math.min(0, r.h)); return <rect key={i} x={sx(r.x)} y={yA} width={Math.max(0, sx(r.x + r.w) - sx(r.x))} height={Math.max(0, yB - yA)} className={r.neg || r.h < 0 ? 'viz-rect viz-rect--neg' : 'viz-rect'} fill={r.neg || r.h < 0 ? `url(#${uid}-hatch)` : undefined} />; })}</g>;
                case 'poly': return <polygon key={k} points={l.pts(p).map(([x, y]) => `${sx(x)},${sy(y)}`).join(' ')} className={`viz-poly viz-${l.cls ?? 'tema'}${l.fill === false ? ' viz-poly--nofill' : ''}`} />;
                case 'seg': { const [a, b, c, d] = l.seg(p); return <line key={k} x1={sx(a)} y1={sy(b)} x2={sx(c)} y2={sy(d)} className={`viz-seg viz-${l.cls ?? 'aux'}${l.dash ? ' viz-dash' : ''}`} markerEnd={l.arrow ? `url(#${uid}-arr)` : undefined} />; }
                case 'line': { const m = l.m(p); const [ax, ay] = l.at(p); return <line key={k} x1={sx(x0)} y1={sy(ay + m * (x0 - ax))} x2={sx(x1)} y2={sy(ay + m * (x1 - ax))} className={`viz-seg viz-${l.cls ?? 'accent'}${l.dash ? ' viz-dash' : ''}`} />; }
                case 'vline': { const x = l.x(p); if (l.label) textos.push(<text key={k} x={sx(x) + 4} y={PAD.t + 12} className="viz-label">{l.label(p)}</text>); return <line key={k} x1={sx(x)} x2={sx(x)} y1={PAD.t} y2={H - PAD.b} className={`viz-seg viz-${l.cls ?? 'muted'}${l.dash !== false ? ' viz-dash' : ''}`} />; }
                case 'hline': { const y = l.y(p); if (l.label) textos.push(<text key={k} x={W - PAD.r - 4} y={sy(y) - 5} className="viz-label" textAnchor="end">{l.label(p)}</text>); return <line key={k} x1={PAD.l} x2={W - PAD.r} y1={sy(y)} y2={sy(y)} className={`viz-seg viz-${l.cls ?? 'muted'}${l.dash !== false ? ' viz-dash' : ''}`} />; }
                case 'point': { const [x, y] = l.at(p); if (l.label) textos.push(<text key={k} {...junto(sx(x), l.label(p))} y={sy(y) - 8} className="viz-label viz-label--strong">{l.label(p)}</text>); puntos.push(<circle key={k} cx={sx(x)} cy={sy(y)} r={5} className={l.open ? 'viz-point viz-point--open' : `viz-point viz-point--${l.cls ?? 'main'}`} />); return null; }
                case 'text': { const [x, y] = l.at(p), m = l.anchor === 'middle' ? ancho(l.text(p)) / 2 : 0; textos.push(<text key={k} x={Math.min(W - PAD.r - m, Math.max(PAD.l + m, sx(x)))} y={sy(y)} className={`viz-label viz-label--strong viz-${l.cls ?? 'main'}-text`} textAnchor={l.anchor ?? 'start'}>{l.text(p)}</text>); return null; }
                case 'contour': return <g key={k}>{l.levels(p).map((lv, i) => <path key={i} className={`viz-contour viz-${l.cls ?? 'tema'}`} d={contourSegs((x, y) => l.f(x, y, p), [x0, x1], [y0, y1], lv).map(([a, b, c, d]) => `M${sx(a).toFixed(1)},${sy(b).toFixed(1)}L${sx(c).toFixed(1)},${sy(d).toFixed(1)}`).join('')} />)}</g>;
              }
            })}
          </g>
          {/* Lines, the paper outline of the letters, dots, letters: no line crosses a letter and no outline hides a dot */}
          <use href={`#${uid}-t${pi}`} className="viz-halo" />
          <g clipPath={`url(#${clipId})`}>{puntos}</g>
          <g id={`${uid}-t${pi}`}>
            <g clipPath={`url(#${clipId})`}>{textos}</g>
            {xt.filter((v) => pn.ejes || Math.abs(v) > 1e-9 || !(x0 <= 0 && x1 >= 0 && y0 <= 0 && y1 >= 0)).map((v) => <text key={`lx${v}`} x={sx(v)} y={Math.min(H - 6, axisY + 15)} className="viz-label" textAnchor="middle">{tick(v)}</text>)}
            {yt.filter((v) => Math.abs(v) > 1e-9).map((v) => <text key={`ly${v}`} x={Math.max(PAD.l, axisX) - 5} y={sy(v) + 4} className="viz-label" textAnchor="end">{tick(v)}</text>)}
            {pn.xLabel && <text x={W - PAD.r} y={Math.min(H - 6, axisY - 6)} className="viz-label viz-label--axis" textAnchor="end">{pn.xLabel}</text>}
            {pn.yLabel && <text x={axisX + 6} y={PAD.t + 10} className="viz-label viz-label--axis">{pn.yLabel}</text>}
          </g>
          {(cfg.handles ?? []).filter((h) => (h.panel ?? 0) === pi).map((h, hi) => {
            const q = paramOf(h.x); const hx = p[h.x] as number; const hy = h.y ? (p[h.y] as number) : h.yOf ? h.yOf(p) : 0;
            const qy = h.y ? paramOf(h.y) : undefined;
            const onKey = (e: React.KeyboardEvent) => {
              if (!q) return; const big = e.shiftKey ? 10 : 1; let patch: Partial<P> | null = null;
              if (e.key === 'ArrowRight') patch = { [h.x]: hx + q.step * big };
              else if (e.key === 'ArrowLeft') patch = { [h.x]: hx - q.step * big };
              else if (e.key === 'ArrowUp') patch = qy ? { [h.y!]: hy + qy.step * big } : { [h.x]: hx + q.step * big };
              else if (e.key === 'ArrowDown') patch = qy ? { [h.y!]: hy - qy.step * big } : { [h.x]: hx - q.step * big };
              else if (e.key === 'Home') patch = { [h.x]: q.min }; else if (e.key === 'End') patch = { [h.x]: q.max };
              if (patch) { e.preventDefault(); set(patch); }
            };
            return (
              <g key={`h${hi}`} role="slider" tabIndex={0} aria-label={h.label} aria-valuemin={q?.min} aria-valuemax={q?.max} aria-valuenow={hx}
                aria-valuetext={`${h.label}: ${fmt(hx)}${h.y ? `, ${fmt(hy)}` : ''}`} className="viz-handle" onKeyDown={onKey}
                onPointerDown={(e) => { e.preventDefault(); drag.current = { h, panel: pi }; rect.current = svgRefs.current[pi]?.getBoundingClientRect() ?? null; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); }}>
                <circle cx={sx(hx)} cy={sy(hy)} r={22} className="viz-handle__hit" />
                <circle cx={sx(hx)} cy={sy(hy)} r={8} className={`viz-handle__dot viz-handle__dot--${h.cls ?? 'accent'}`} />
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  const reads = cfg.readouts?.(p) ?? [];
  return (
    <figure className="explorable" aria-labelledby={`${uid}-cap`} data-viz={cfg.id}>
      <figcaption id={`${uid}-cap`} className={reto ? 'sr-only' : 'explorable__title'}>{cfg.titulo}</figcaption>
      {!reto && <p className="explorable__prueba"><span className="explorable__prueba-l">Prueba tú</span> {cfg.prueba}</p>}
      <div className={`plot__panels${cfg.panels.length > 1 ? ' plot__panels--multi' : ''}`}>{cfg.panels.map(renderPanel)}</div>
      {reads.length > 0 && <div className="explorable__readout readout" aria-hidden="true">{reads.map((r, i) => <span key={i} className={r.accent ? 'readout--accent' : ''}><F s={`${r.k} = ${r.v}`} /></span>)}</div>}
      {cfg.extra && <div className="plot__extra">{cfg.extra(p, set)}</div>}
      <div className="explorable__controls">
        {cfg.params.filter((q) => !q.hidden).map((q) => {
          if ('bool' in q) return <label key={q.key} className="ui explorable__check"><input type="checkbox" checked={!!p[q.key]} onChange={(e) => set({ [q.key]: e.target.checked })} /> {q.label}</label>;
          // A <select> only shows plain text: when there are fractions or exponents, the options are laid out instead
          if ('options' in q && q.options.some((o) => /mt-(fr|p|raiz)/.test(formula(o.label)))) return <fieldset key={q.key} className="ui explorable__ops"><legend>{q.label}</legend>{q.options.map((o) => <label key={o.v}><input type="radio" name={`${uid}-${q.key}`} checked={p[q.key] === o.v} onChange={() => set({ [q.key]: o.v })} /><F s={o.label} /></label>)}</fieldset>;
          if ('options' in q) return <label key={q.key} className="ui explorable__num">{q.label} <select className="input input--sm" value={String(p[q.key])} onChange={(e) => set({ [q.key]: e.target.value })}>{q.options.map((o) => <option key={o.v} value={o.v}>{o.label}</option>)}</select></label>;
          return (
            <label key={q.key} className="ui explorable__slider">
              <span>{q.label} = <strong className="readout">{q.fmt ? q.fmt(p[q.key] as number) : fmt(p[q.key] as number)}</strong></span>
              <input type="range" min={q.min} max={q.max} step={q.step} value={p[q.key] as number} onChange={(e) => set({ [q.key]: +e.target.value })} />
            </label>
          );
        })}
      </div>
      {!reto && ((cfg.presets?.length ?? 0) > 0 || (cfg.actions?.length ?? 0) > 0) && (
        <div className="explorable__controls">
          {cfg.actions?.map((a, i) => <button key={`a${i}`} type="button" className="btn btn--primary" onClick={() => a.run(p, set, animate)}>{a.label}</button>)}
          {cfg.presets?.map((pr, i) => <button key={`p${i}`} type="button" className="btn btn--ghost" onClick={() => set(pr.values)}>{pr.label}</button>)}
        </div>
      )}
      <div className="explorable__controls">
        <button type="button" className="btn btn--ghost" onClick={() => { timers.current.forEach(clearTimeout); setP(initial(cfg, init)); }}>Reiniciar</button>
        {cfg.desmos && <a className="btn btn--ghost" href={cfg.desmos(p)} target="_blank" rel="noopener">Abrir en Desmos<span className="sr-only"> (pestaña nueva)</span></a>}
      </div>
      {reto
        ? <details className="lectura lectura--plegada"><summary className="lectura__h">Lectura del gráfico</summary><p><F s={text} /></p></details>
        : <div className="lectura" id={`${uid}-lec`} aria-live="polite">
            <p className="lectura__h">Lectura del gráfico</p>
            <p><F s={text} /></p>
          </div>}
    </figure>
  );
}

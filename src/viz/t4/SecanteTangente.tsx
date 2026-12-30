import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';

// secante-tangente (§7 T4·1, P0; also the home hero). f(x) = x², P = (1, 1).
// The handle Q is keyboard-draggable (←/→ fine step 0.01, Shift+← / Shift+→ coarse 0.25), pointer-draggable,
// and also controlled by a number input. State is deep-linkable (?viz=secante-tangente&x=1.2) and can be
// driven by a Scrolly (`controlled`). `lectura(state)` produces the accessible "Lectura del gráfico".

export type State = { q: number; showTangent: boolean };
const P = 1;
const f = (x: number) => x * x;
const CLASS_X = [2.5, 2, 1.5, 1.25, 1.1, 1.01]; // Q walks towards P
const MIN = -0.5, MAX = 2.6;

export const slope = (q: number) => (Math.abs(q - P) < 1e-9 ? 2 * P : (f(q) - f(P)) / (q - P));
const fmt = (v: number, d = 3) => v.toFixed(d).replace('-', '−');

export function lectura(s: State): string {
  const m = slope(s.q);
  const dist = Math.abs(s.q - P);
  if (dist < 1e-6) return 'Q coincide con P. La pendiente de la secante ya no se puede calcular con dos puntos: su límite, 2, es la pendiente de la tangente y = 2x − 1, la derivada f′(1) = 2.';
  const lado = s.q > P ? 'a la derecha' : 'a la izquierda';
  let t = `Q está en x = ${fmt(s.q, 2)}, ${lado} de P = (1, 1). La secante PQ tiene pendiente ${fmt(m)}.`;
  t += dist < 0.05 ? ' Q está muy cerca de P: la secante casi coincide con la tangente y su pendiente se acerca a 2.' : ' Acerca Q a P para ver cómo la pendiente se aproxima a 2.';
  if (s.showTangent) t += ' En rojo, la tangente en P: y = 2x − 1.';
  return t;
}
export const prueba = 'Arrastra Q hacia P (o usa las flechas del teclado) y observa la pendiente.';
export const desmos = () => 'https://www.desmos.com/calculator?lang=es';

export function readUrlState(search: string): Partial<State> {
  const u = new URLSearchParams(search);
  if (u.get('viz') !== 'secante-tangente') return {};
  const x = Number(u.get('x'));
  return Number.isFinite(x) && x >= MIN && x <= MAX ? { q: x } : {};
}

type Props = { initial?: Partial<State>; controlled?: Partial<State>; onChange?: (s: State) => void; compact?: boolean; titulo?: string };

export default function SecanteTangente({ initial, controlled, onChange, compact = false, titulo = 'De la secante a la tangente' }: Props) {
  const id = useId();
  const [s, setS] = useState<State>({ q: 2.5, showTangent: false, ...initial });
  const [log, setLog] = useState<number[]>([]);
  const [animating, setAnimating] = useState(false);
  const svgRef = useRef<SVGSVGElement>(null);
  const dragging = useRef(false);
  const timers = useRef<number[]>([]);

  // Deep link on mount.
  useEffect(() => { const u = readUrlState(window.location.search); if (Object.keys(u).length) setS((p) => ({ ...p, ...u })); }, []);
  // Scroll-driven control.
  useEffect(() => { if (controlled) setS((p) => ({ ...p, ...controlled })); }, [controlled?.q, controlled?.showTangent]);
  useEffect(() => { onChange?.(s); }, [s.q, s.showTangent]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const setQ = useCallback((q: number) => setS((p) => ({ ...p, q: Math.round(Math.max(MIN, Math.min(MAX, q)) * 1000) / 1000 })), []);
  const record = () => setLog((l) => (l[l.length - 1] === s.q || Math.abs(s.q - P) < 1e-9 ? l : [...l, s.q].slice(-8)));

  // Geometry
  const W = 520, Hh = compact ? 320 : 400, pad = 36;
  const X0 = -0.6, X1 = 2.8, Y0 = -1.2, Y1 = 7;
  const sx = (x: number) => pad + ((x - X0) / (X1 - X0)) * (W - 2 * pad);
  const sy = (y: number) => Hh - pad - ((y - Y0) / (Y1 - Y0)) * (Hh - 2 * pad);
  const invX = (px: number) => X0 + ((px - pad) / (W - 2 * pad)) * (X1 - X0);
  const curve = useMemo(() => { const pts: string[] = []; for (let i = 0; i <= 120; i++) { const x = X0 + (i / 120) * (X1 - X0); const y = f(x); if (y <= Y1 + 1) pts.push(`${sx(x).toFixed(1)},${sy(y).toFixed(1)}`); } return pts.join(' '); }, [Hh]);
  const lineThrough = (m: number, x0: number, y0: number) => ({ x1: sx(X0), y1: sy(y0 + m * (X0 - x0)), x2: sx(X1), y2: sy(y0 + m * (X1 - x0)) });
  const m = slope(s.q);
  const near = Math.abs(s.q - P) < 1e-6;
  const sec = lineThrough(m, P, f(P));
  const tan = lineThrough(2, P, 1);

  // One state update per frame while dragging, with the box measured once per drag.
  const raf = useRef(0), nextQ = useRef<number | null>(null), box = useRef<DOMRect | null>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  const onPointer = (e: React.PointerEvent) => {
    if (!dragging.current || !svgRef.current) return;
    const r = box.current ?? (box.current = svgRef.current.getBoundingClientRect());
    nextQ.current = invX(((e.clientX - r.left) / r.width) * W);
    if (!raf.current) raf.current = requestAnimationFrame(() => { raf.current = 0; if (nextQ.current !== null) setQ(nextQ.current); nextQ.current = null; });
  };
  const onKey = (e: React.KeyboardEvent) => {
    const step = e.shiftKey ? 0.25 : 0.01;
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); setQ(s.q + step); }
    else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); setQ(s.q - step); }
    else if (e.key === 'Home') { e.preventDefault(); setQ(MIN); }
    else if (e.key === 'End') { e.preventDefault(); setQ(MAX); }
    else if (e.key === 'Enter') record();
  };
  const acerca = () => {
    timers.current.forEach(clearTimeout); timers.current = [];
    const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    setAnimating(true); setLog([]);
    CLASS_X.forEach((x, i) => timers.current.push(window.setTimeout(() => { setQ(x); setLog((l) => [...l, x]); }, reduce ? 0 : i * 650)));
    timers.current.push(window.setTimeout(() => { setS((p) => ({ ...p, showTangent: true })); setAnimating(false); }, reduce ? 0 : CLASS_X.length * 650));
  };
  const reset = () => { timers.current.forEach(clearTimeout); setAnimating(false); setLog([]); setS({ q: 2.5, showTangent: false, ...initial }); };

  const text = lectura(s);
  return (
    <figure className="explorable" aria-labelledby={`${id}-cap`} data-viz="secante-tangente">
      <figcaption id={`${id}-cap`} className="explorable__title">{titulo}</figcaption>
      <p className="explorable__prueba"><span className="explorable__prueba-l">Prueba tú</span> {prueba}</p>
      <div className="explorable__canvas">
        <svg ref={svgRef} viewBox={`0 0 ${W} ${Hh}`} role="group" aria-labelledby={`${id}-cap`} aria-describedby={`${id}-lec`} className="explorable__svg"
          onPointerMove={onPointer} onPointerUp={() => { dragging.current = false; box.current = null; record(); }} onPointerCancel={() => { dragging.current = false; box.current = null; }}>
          {/* grid */}
          {[0, 1, 2].map((x) => <line key={`gx${x}`} x1={sx(x)} x2={sx(x)} y1={sy(Y0)} y2={sy(Y1)} className="viz-grid" />)}
          {[0, 2, 4, 6].map((y) => <line key={`gy${y}`} x1={sx(X0)} x2={sx(X1)} y1={sy(y)} y2={sy(y)} className="viz-grid" />)}
          <line x1={sx(X0)} x2={sx(X1)} y1={sy(0)} y2={sy(0)} className="viz-axis" />
          <line x1={sx(0)} x2={sx(0)} y1={sy(Y0)} y2={sy(Y1)} className="viz-axis" />
          <defs><clipPath id={`${id}-clip`}><rect x={pad} y={pad / 2} width={W - 2 * pad} height={Hh - 1.5 * pad} /></clipPath></defs>
          <g clipPath={`url(#${id}-clip)`}>
            {log.map((x, i) => { const l = lineThrough(slope(x), P, 1); return <line key={i} {...l} className="viz-secant viz-secant--ghost" />; })}
            <polyline points={curve} className="viz-curve" />
            {!near && <line {...sec} className="viz-secant" />}
            {(s.showTangent || near) && <line {...tan} className="viz-tangent" />}
          </g>
          <g className="viz-halo">
            {[1, 2].map((x) => <text key={`lx${x}`} x={sx(x)} y={sy(0) + 16} className="viz-label" textAnchor="middle">{x}</text>)}
            {[2, 4, 6].map((y) => <text key={`ly${y}`} x={sx(0) - 8} y={sy(y) + 4} className="viz-label" textAnchor="end">{y}</text>)}
            <text x={sx(X1) - 4} y={sy(0) - 6} className="viz-label" textAnchor="end">x</text>
            <text x={sx(0) + 6} y={sy(Y1) + 12} className="viz-label">y</text>
          </g>
          {/* P */}
          <circle cx={sx(P)} cy={sy(1)} r={5} className="viz-point" />
          <text x={sx(P) - 10} y={sy(1) - 10} className="viz-label viz-label--strong viz-halo" textAnchor="end">P=(1,1)</text>
          {/* Q handle: 44px hit area */}
          <g role="slider" tabIndex={0} aria-label="Punto Q sobre la curva" aria-valuemin={MIN} aria-valuemax={MAX} aria-valuenow={s.q}
            aria-valuetext={`x de Q = ${fmt(s.q, 2)}, pendiente de la secante ${fmt(m)}`} aria-describedby={`${id}-keys`}
            className="viz-handle" onKeyDown={onKey}
            onPointerDown={(e) => { e.preventDefault(); dragging.current = true; box.current = null; (e.currentTarget as Element).setPointerCapture?.(e.pointerId); }}>
            <circle cx={sx(s.q)} cy={sy(f(s.q))} r={22} className="viz-handle__hit" />
            <circle cx={sx(s.q)} cy={sy(f(s.q))} r={8} className="viz-handle__dot" />
            <text x={sx(s.q) + 12} y={sy(f(s.q)) - 10} className="viz-label viz-label--strong viz-halo">Q</text>
          </g>
        </svg>
        <div className="explorable__readout readout" aria-hidden="true">
          <span>x<sub>Q</sub> = {fmt(s.q, 2)}</span>
          <span>m<sub>PQ</sub> = {near ? '—' : fmt(m)}</span>
          {(s.showTangent || near) && <span className="readout--accent">m<sub>tan</sub> = 2</span>}
        </div>
      </div>
      <div className="explorable__controls">
        <label className="ui explorable__num">x de Q <input type="number" step={0.01} min={MIN} max={MAX} value={s.q} onChange={(e) => setQ(Number(e.target.value))} onBlur={record} /></label>
        <button type="button" className="btn btn--primary" onClick={acerca} disabled={animating}>Acerca Q paso a paso</button>
        <label className="ui explorable__check"><input type="checkbox" checked={s.showTangent} onChange={(e) => setS((p) => ({ ...p, showTangent: e.target.checked }))} /> Mostrar tangente</label>
        <button type="button" className="btn btn--ghost" onClick={reset}>Reiniciar</button>
        <a className="btn btn--ghost" href={desmos()} target="_blank" rel="noopener">Abrir en Desmos<span className="sr-only"> (pestaña nueva)</span></a>
      </div>
      {log.length > 0 && (
        <table className="explorable__table">
          <caption className="ui">Tabla de secantes (como en el ejemplo de clase)</caption>
          <thead><tr><th scope="col">x<sub>Q</sub></th><th scope="col">m<sub>PQ</sub> = (x² − 1)/(x − 1)</th></tr></thead>
          <tbody>{log.map((x, i) => <tr key={i}><td>{fmt(x, 2)}</td><td>{fmt(slope(x), 2)}</td></tr>)}</tbody>
        </table>
      )}
      <div className="lectura" id={`${id}-lec`} aria-live="polite">
        <p className="lectura__h">Lectura del gráfico</p>
        <p>{text}</p>
      </div>
      <p className="sr-only" id={`${id}-keys`}>Flechas: mover Q 0,01. Mayúsculas más flechas: mover 0,25. Intro: anotar la secante en la tabla.</p>
    </figure>
  );
}

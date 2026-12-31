import { useState } from 'react';
import { F } from '@/viz/core/F';
import { Grafico, Partida } from './ui';
import { rondaExtremo, type ExtRound, type Tipo } from './gen';

const NOMBRE: Record<Tipo, string> = { max: 'Máximo', min: 'Mínimo', ninguno: 'Ni máximo ni mínimo', silla: 'Punto silla' };

/** Level curves of f(x, y) on [−2, 2]² by marching squares, coloured by height. */
function Niveles({ f }: { f: (x: number, y: number) => number }) {
  const N = 28, L = 2, W = 300;
  const s = (v: number) => ((v + L) / (2 * L)) * W;
  const vals: number[][] = Array.from({ length: N + 1 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => f(-L + (2 * L * i) / N, -L + (2 * L * j) / N)));
  const all = vals.flat(); const lo = Math.min(...all), hi = Math.max(...all);
  const niveles = [-6, -4, -2.5, -1.2, -0.4, 0.4, 1.2, 2.5, 4, 6].filter((v) => v > lo && v < hi);
  const segs: [number, number, number, number][] = [];
  const h = (2 * L) / N;
  for (const c of niveles) for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
    const x0 = -L + i * h, y0 = -L + j * h;
    const corners: [number, number, number][] = [[x0, y0, vals[i][j]], [x0 + h, y0, vals[i + 1][j]], [x0 + h, y0 + h, vals[i + 1][j + 1]], [x0, y0 + h, vals[i][j + 1]]];
    const pts: [number, number][] = [];
    for (let k = 0; k < 4; k++) { const [ax, ay, av] = corners[k], [bx, by, bv] = corners[(k + 1) % 4]; if ((av - c) * (bv - c) < 0) { const t = (c - av) / (bv - av); pts.push([ax + t * (bx - ax), ay + t * (by - ay)]); } }
    if (pts.length >= 2) segs.push([pts[0][0], pts[0][1], pts[1][0], pts[1][1]]);
    if (pts.length === 4) segs.push([pts[2][0], pts[2][1], pts[3][0], pts[3][1]]);
  }
  const col = (v: number) => (v >= 0 ? `color-mix(in srgb, var(--accent) ${Math.round(8 + 50 * (v / Math.max(hi, 1e-9)))}%, var(--paper))` : `color-mix(in srgb, var(--t6) ${Math.round(8 + 50 * (v / Math.min(lo, -1e-9)))}%, var(--paper))`);
  return (
    <svg className="jg-graf jg-niveles" viewBox={`0 0 ${W} ${W}`} role="img" aria-label="Mapa de curvas de nivel alrededor de (0, 0); rojo = alto, azul = bajo">
      {vals.slice(0, N).map((row, i) => row.slice(0, N).map((v, j) => <rect key={`${i}-${j}`} x={s(-L + i * h)} y={W - s(-L + (j + 1) * h)} width={W / N + 0.5} height={W / N + 0.5} fill={col(v)} />))}
      {segs.map(([a, b, c, d], k) => <line key={k} x1={s(a)} y1={W - s(b)} x2={s(c)} y2={W - s(d)} className="jg-nivel" />)}
      <circle cx={s(0)} cy={W - s(0)} r={6} className="jg-punto" />
    </svg>
  );
}

function Ronda({ r, fin, hecho }: { r: ExtRound; fin: (p: number) => void; hecho: boolean }) {
  const [elegida, setElegida] = useState<Tipo | null>(null);
  const opciones: Tipo[] = r.dim === 1 ? ['max', 'min', 'ninguno'] : ['max', 'min', 'silla'];
  const elegir = (t: Tipo) => { if (hecho) return; setElegida(t); fin(t === r.tipo ? 100 : 0); };
  const expl = r.dim === 1
    ? (r.tipo === 'ninguno' ? `f′(${r.c}) = 0 pero f′ no cambia de signo: la curva sigue en la misma dirección (punto de inflexión).` : `f′ cambia de ${r.tipo === 'min' ? '− a +' : '+ a −'} en x = ${r.c}: ${r.tipo === 'min' ? 'mínimo' : 'máximo'} relativo.`)
    : `D = f_xx·f_yy − (f_xy)² = ${r.D}${r.D < 0 ? ' < 0: punto silla.' : ` > 0 y f_xx = ${2 * r.A} ${r.A > 0 ? '> 0: mínimo.' : '< 0: máximo.'}`}`;
  return (
    <div className="jg-ronda">
      <p className="jg-q">{r.dim === 1 ? <>¿Qué hay en el punto marcado de <strong>{r.tex}</strong>?</> : <>Mapa de niveles de <strong>{r.tex}</strong> (rojo = alto, azul = bajo). ¿Qué es el punto (0, 0)?</>}</p>
      {r.dim === 1
        ? <Grafico x={[r.c - 2.5, r.c + 2.5]} y={[r.f(r.c) - 4, r.f(r.c) + 4]} W={420} H={240} label={`Gráfica de ${r.tex} cerca de x = ${r.c}`} curvas={[{ f: r.f }]}>{(e) => <circle cx={e.sx(r.c)} cy={e.sy(r.f(r.c))} r={6} className="jg-punto" />}</Grafico>
        : <Niveles f={r.f} />}
      <div className="jg-opciones" role="group" aria-label="Opciones">
        {opciones.map((t) => <button key={t} type="button" className={`btn jg-btn ${hecho ? (t === r.tipo ? 'jg-op--ok' : t === elegida ? 'jg-op--ko' : '') : ''}`} onClick={() => elegir(t)}>{NOMBRE[t]}</button>)}
      </div>
      {hecho && <p className="jg-expl">{elegida === r.tipo ? 'Correcto. ' : `Era: ${NOMBRE[r.tipo].toLowerCase()}. `}<F s={expl.replace(/-(?=\d)/g, '−')} /></p>}
    </div>
  );
}

export default function JuegoExtremo() {
  return <Partida id="extremo" nueva={() => rondaExtremo(Math.random)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

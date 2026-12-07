import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { Fn } from './gen';

const KEY = 'mag:v1:juegos';
export function mejor(id: string): number { try { return Number(JSON.parse(localStorage.getItem(KEY) ?? '{}')[id] ?? 0); } catch { return 0; } }
function guardarMejor(id: string, v: number) { try { const all = JSON.parse(localStorage.getItem(KEY) ?? '{}'); if ((all[id] ?? 0) < v) { all[id] = v; localStorage.setItem(KEY, JSON.stringify(all)); } } catch { /* storage blocked */ } }

export type Escala = { sx: (x: number) => number; sy: (y: number) => number; W: number; H: number };

/** A small plot: axes, light grid, curves (broken at jumps), and anything else drawn by `children(scale)`. */
export function Grafico({ x, y, W = 360, H = 240, curvas = [], children, label, ejes = true, rejilla = 1 }: {
  x: [number, number]; y: [number, number]; W?: number; H?: number; label: string; ejes?: boolean; rejilla?: number;
  curvas?: { f: Fn; cls?: string; from?: number; to?: number }[]; children?: (e: Escala) => ReactNode;
}) {
  const pad = 22;
  const sx = (v: number) => pad + ((v - x[0]) / (x[1] - x[0])) * (W - 2 * pad);
  const sy = (v: number) => H - pad - ((v - y[0]) / (y[1] - y[0])) * (H - 2 * pad);
  const path = (f: Fn, a: number, b: number) => {
    let d = '', pen = false; const n = 240;
    for (let i = 0; i <= n; i++) {
      const xv = a + ((b - a) * i) / n, v = f(xv);
      if (!Number.isFinite(v) || v < y[0] - (y[1] - y[0]) || v > y[1] + (y[1] - y[0])) { pen = false; continue; }
      d += `${pen ? 'L' : 'M'}${sx(xv).toFixed(1)} ${sy(Math.max(y[0] - 1, Math.min(y[1] + 1, v))).toFixed(1)}`; pen = true;
    }
    return d;
  };
  const gx: number[] = [], gy: number[] = [];
  for (let v = Math.ceil(x[0] / rejilla) * rejilla; v <= x[1]; v += rejilla) gx.push(v);
  for (let v = Math.ceil(y[0] / rejilla) * rejilla; v <= y[1]; v += rejilla) gy.push(v);
  const e = { sx, sy, W, H };
  return (
    <svg className="jg-graf" viewBox={`0 0 ${W} ${H}`} role="img" aria-label={label}>
      <defs><clipPath id={`clip-${W}-${H}`}><rect x={pad} y={pad} width={W - 2 * pad} height={H - 2 * pad} /></clipPath></defs>
      {gx.map((v) => <line key={`gx${v}`} x1={sx(v)} x2={sx(v)} y1={pad} y2={H - pad} className="jg-grid" />)}
      {gy.map((v) => <line key={`gy${v}`} y1={sy(v)} y2={sy(v)} x1={pad} x2={W - pad} className="jg-grid" />)}
      {ejes && x[0] <= 0 && x[1] >= 0 && <line x1={sx(0)} x2={sx(0)} y1={pad} y2={H - pad} className="jg-eje" />}
      {ejes && y[0] <= 0 && y[1] >= 0 && <line y1={sy(0)} y2={sy(0)} x1={pad} x2={W - pad} className="jg-eje" />}
      <g clipPath={`url(#clip-${W}-${H})`}>
        {children?.(e)}
        {curvas.map((c, i) => <path key={i} d={path(c.f, c.from ?? x[0], c.to ?? x[1])} className={`jg-curva ${c.cls ?? ''}`} />)}
      </g>
    </svg>
  );
}

/** Rounds, score, streak and best score. `render` draws one round and calls `fin(puntos)` once it is answered. */
export function Partida<R>({ id, rondas = 10, nueva, render, maxPorRonda = 100 }: {
  id: string; rondas?: number; maxPorRonda?: number; nueva: () => R;
  render: (r: R, fin: (puntos: number) => void, hecho: boolean) => ReactNode;
}) {
  const [i, setI] = useState(0);
  const [ronda, setRonda] = useState<R | null>(null);
  const [puntos, setPuntos] = useState(0);
  const [racha, setRacha] = useState(0);
  const [hecho, setHecho] = useState(false);
  const [record, setRecord] = useState(0);
  const [ultimo, setUltimo] = useState<number | null>(null);
  const [serial, setSerial] = useState(0);
  const sigRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { setRonda(nueva()); setRecord(mejor(id)); }, []);
  const terminado = i >= rondas;
  useEffect(() => { if (terminado) { guardarMejor(id, puntos); setRecord(Math.max(mejor(id), puntos)); } }, [terminado]);
  useEffect(() => { if (hecho) sigRef.current?.focus({ preventScroll: true }); }, [hecho]);
  const fin = (p: number) => { if (hecho) return; setHecho(true); setUltimo(p); setPuntos((s) => s + p); setRacha((s) => (p >= maxPorRonda * 0.7 ? s + 1 : 0)); };
  const siguiente = () => { setI((v) => v + 1); setHecho(false); setUltimo(null); setRonda(nueva()); setSerial((v) => v + 1); };
  const otra = () => { setI(0); setPuntos(0); setRacha(0); setHecho(false); setUltimo(null); setRonda(nueva()); setSerial((v) => v + 1); };
  const total = rondas * maxPorRonda;
  if (!ronda) return <p className="ui">Cargando…</p>;
  return (
    <div className="jg">
      <div className="jg-marcador ui" aria-live="polite">
        <span>Ronda <strong>{Math.min(i + 1, rondas)}</strong> de {rondas}</span>
        <span>Puntos <strong>{puntos}</strong></span>
        {racha >= 2 && <span className="jg-racha">Racha ×{racha}</span>}
        <span className="jg-record">Récord {record}</span>
      </div>
      <div className="jg-barra" aria-hidden="true"><span style={{ transform: `scaleX(${Math.min(i + (hecho ? 1 : 0), rondas) / rondas})` }} /></div>
      {terminado ? (
        <div className="jg-final">
          <p className="jg-final__n">{puntos} <small>/ {total}</small></p>
          <p>{puntos >= total * 0.9 ? 'Excelente: lo dominas.' : puntos >= total * 0.6 ? 'Bien. Repite para subir el récord.' : 'Repasa la lección y vuelve a intentarlo.'}</p>
          <button type="button" className="btn btn--primary" onClick={otra}>Jugar otra vez</button>
        </div>
      ) : (
        <>
          <div key={serial}>{render(ronda, fin, hecho)}</div>
          {hecho && (
            <div className="jg-sig">
              <span className={`jg-res ${ultimo !== null && ultimo >= maxPorRonda * 0.7 ? 'jg-res--ok' : 'jg-res--ko'}`}>+{ultimo}</span>
              <button ref={sigRef} type="button" className="btn btn--primary" onClick={siguiente}>{i + 1 < rondas ? 'Siguiente ronda →' : 'Ver resultado'}</button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function useRng() { return useMemo(() => Math.random, []); }

import { useState } from 'react';
import { Grafico, Partida } from './ui';
import { rondaArea, puntosArea, type AreaRound } from './gen';

const f2 = (v: number) => String(+v.toFixed(2));

function Ronda({ r, fin, hecho }: { r: AreaRound; fin: (p: number) => void; hecho: boolean }) {
  const max = Math.ceil((r.b - r.a) * r.ymax);
  const [g, setG] = useState(Math.round(max / 2));
  const xr: [number, number] = [r.a - 1, r.b + 1];
  const area = (e: { sx: (x: number) => number; sy: (y: number) => number }) => {
    let d = `M${e.sx(r.a)} ${e.sy(0)}`; for (let i = 0; i <= 80; i++) { const x = r.a + ((r.b - r.a) * i) / 80; d += `L${e.sx(x)} ${e.sy(r.f(x))}`; } return d + `L${e.sx(r.b)} ${e.sy(0)}Z`;
  };
  const err = Math.abs(g - r.exacta) / r.exacta;
  return (
    <div className="jg-ronda">
      <p className="jg-q">Estima el área bajo <strong>{r.tex}</strong> entre x = {r.a} y x = {r.b}. Cada cuadrito mide 1.</p>
      <Grafico x={xr} y={[-0.5, r.ymax]} W={420} H={260} label={`Área bajo ${r.tex} entre ${r.a} y ${r.b}`} curvas={[{ f: r.f }]}>
        {(e) => <path d={area(e)} className="jg-area" />}
      </Grafico>
      <label className="jg-slider ui">Tu estimación: <strong>{g}</strong>
        <input type="range" min={0} max={max} step={0.5} value={g} disabled={hecho} onChange={(ev) => setG(+ev.target.value)} />
      </label>
      {!hecho && <button type="button" className="btn btn--primary" onClick={() => fin(puntosArea(g, r.exacta))}>Comprobar</button>}
      {hecho && <p className="jg-expl">Área exacta: ∫ f(x) dx de {r.a} a {r.b} = <strong>{f2(r.exacta)}</strong>. Te has desviado un {Math.round(err * 100)} %.{err < 0.05 ? ' Muy buena estimación.' : ' Pista: cuenta los cuadritos enteros y suma medio por cada trozo cortado.'}</p>}
    </div>
  );
}

export default function JuegoArea() {
  return <Partida id="area" nueva={() => rondaArea(Math.random)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

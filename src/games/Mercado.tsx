import { useState } from 'react';
import { Grafico, Partida } from './ui';
import { rondaMercado, qDemanda, qOferta, puntosMercado, type MercadoRound } from './gen';

const f1 = (v: number) => String(+v.toFixed(1));

const k = (v: number) => (v === 1 ? '' : String(v));

function Ronda({ r, fin, hecho }: { r: MercadoRound; fin: (p: number) => void; hecho: boolean }) {
  const [p, setP] = useState(Math.round(r.a / 2));
  const qd = qDemanda(r, p), qs = qOferta(r, p), gap = qd - qs;
  const qmax = Math.ceil(r.a / r.b / 10) * 10;
  return (
    <div className="jg-ronda">
      <p className="jg-q">{r.evento} Demanda (negra) <strong>p = {r.a} − {k(r.b)}q</strong>; oferta (roja) <strong>p = {r.c} + {k(r.d)}q{r.t ? ` + ${r.t}` : ''}</strong>. Mueve el precio hasta que el mercado se vacíe.</p>
      <Grafico x={[0, qmax]} y={[0, r.a + 10]} W={420} H={260} rejilla={10} label="Demanda y oferta" curvas={[{ f: (q) => r.a - r.b * q }, { f: (q) => r.c + r.t + r.d * q, cls: 'jg-curva--d' }]}>
        {(e) => (
          <>
            <line x1={e.sx(0)} x2={e.sx(qmax)} y1={e.sy(p)} y2={e.sy(p)} className="jg-precio" />
            <circle cx={e.sx(qd)} cy={e.sy(p)} r={5} className="jg-lleno" />
            <circle cx={e.sx(qs)} cy={e.sy(p)} r={5} className="jg-lleno jg-lleno--d" />
            {hecho && <circle cx={e.sx(r.qEq)} cy={e.sy(r.pEq)} r={7} className="jg-punto" />}
          </>
        )}
      </Grafico>
      <p className="jg-lectura ui">Con p = {p} €: se demandan <strong>{f1(qd)}</strong> y se ofrecen <strong>{f1(qs)}</strong> unidades. {Math.abs(gap) < 0.5 ? 'El mercado se vacía.' : gap > 0 ? `Exceso de demanda de ${f1(gap)}: el precio tiende a subir.` : `Exceso de oferta de ${f1(-gap)}: el precio tiende a bajar.`}</p>
      <label className="jg-slider ui">Precio p (€) = <strong>{p}</strong>
        <input type="range" min={0} max={r.a} step={1} value={p} disabled={hecho} onChange={(ev) => setP(+ev.target.value)} />
      </label>
      {!hecho && <button type="button" className="btn btn--primary" onClick={() => fin(puntosMercado(p, r))}>Fijar precio</button>}
      {hecho && <p className="jg-expl">Equilibrio: {r.a} − {r.b}q = {r.c + r.t} + {r.d}q ⇒ q* = {f1(r.qEq)}, p* = {f1(r.pEq)} €.</p>}
    </div>
  );
}

export default function JuegoMercado() {
  return <Partida id="mercado" nueva={() => rondaMercado(Math.random)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

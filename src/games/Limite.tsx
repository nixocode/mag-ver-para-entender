import { useState } from 'react';
import { Grafico, Partida } from './ui';
import { rondaLimite, fmtN, type LimRound } from './gen';

const EXPL: Record<string, string> = {
  continua: 'La gráfica no se rompe en a: el límite es el valor de la función.',
  agujero: 'Hay un agujero: el límite mira a qué altura se acerca la curva, no el valor f(a).',
  salto: 'Por cada lado la curva llega a una altura distinta: los laterales no coinciden.',
  asintota: 'Cerca de a la curva se dispara: el límite es ±∞ según el lado.',
};

function Ronda({ r, fin, hecho }: { r: LimRound; fin: (p: number) => void; hecho: boolean }) {
  const [elegida, setElegida] = useState<string | null>(null);
  const a = r.a, xr: [number, number] = [a - 3, a + 3];
  const L = r.izq(a - 1e-9), R = r.der(a + 1e-9);
  const yr: [number, number] = r.tipo === 'asintota' ? [-6, 6] : [Math.min(L, R, r.fa ?? L, -1) - 2, Math.max(L, R, r.fa ?? L, 1) + 2];
  const sub = r.lado === 'izq' ? '⁻' : r.lado === 'der' ? '⁺' : '';
  const elegir = (o: string) => { if (hecho) return; setElegida(o); fin(o === r.respuesta ? 100 : 0); };
  return (
    <div className="jg-ronda">
      <p className="jg-q">Mira la gráfica de f. ¿Cuánto vale <strong>lím<sub>x→{fmtN(a)}{sub}</sub> f(x)</strong>?</p>
      <Grafico x={xr} y={[Math.floor(yr[0]), Math.ceil(yr[1])]} W={420} H={260} label={`Gráfica de f alrededor de x = ${fmtN(a)}`}
        curvas={[{ f: r.izq, to: a - 0.02 }, { f: r.der, from: a + 0.02 }]}>
        {(e) => (
          <>
            {r.tipo === 'asintota' && <line x1={e.sx(a)} x2={e.sx(a)} y1={0} y2={e.H} className="jg-asin" />}
            {r.tipo !== 'asintota' && r.tipo !== 'continua' && <circle cx={e.sx(a)} cy={e.sy(L)} r={5} className="jg-hueco" />}
            {r.tipo === 'salto' && <circle cx={e.sx(a)} cy={e.sy(R)} r={5} className="jg-hueco" />}
            {r.fa !== null && <circle cx={e.sx(a)} cy={e.sy(r.fa)} r={5} className="jg-lleno" />}
          </>
        )}
      </Grafico>
      <div className="jg-opciones" role="group" aria-label="Opciones">
        {r.opciones.map((o) => <button key={o} type="button" className={`btn jg-btn ${hecho ? (o === r.respuesta ? 'jg-op--ok' : o === elegida ? 'jg-op--ko' : '') : ''}`} onClick={() => elegir(o)}>{o}</button>)}
      </div>
      {hecho && <p className="jg-expl">{elegida === r.respuesta ? 'Correcto. ' : `Era ${r.respuesta}. `}{EXPL[r.tipo]}</p>}
    </div>
  );
}

export default function JuegoLimite() {
  return <Partida id="limite" nueva={() => rondaLimite(Math.random)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

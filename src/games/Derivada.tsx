import { useState } from 'react';
import { Grafico, Partida } from './ui';
import { rondaDerivada, type DerivRound, type Fn } from './gen';

const rango = (f: Fn, [a, b]: [number, number]): [number, number] => { let m = 0.5; for (let i = 0; i <= 80; i++) m = Math.max(m, Math.abs(f(a + ((b - a) * i) / 80))); const t = Math.ceil(m * 1.15); return [-t, t]; };
const EXPL: Record<string, string> = {
  opuesta: 'Esta es −f′: tiene el signo al revés. Donde f crece, f′ tiene que ser positiva.',
  segunda: 'Esta es f″: mide la concavidad, no la pendiente.',
  desplazada: 'Esta está desplazada: sus ceros no coinciden con los máximos y mínimos de f.',
};

function Ronda({ r, fin, hecho }: { r: DerivRound; fin: (p: number) => void; hecho: boolean }) {
  const [elegida, setElegida] = useState<number | null>(null);
  const yf = rango(r.f, r.x);
  const elegir = (k: number) => { if (hecho) return; setElegida(k); fin(r.opciones[k].correcta ? 100 : 0); };
  return (
    <div className="jg-ronda">
      <p className="jg-q">¿Cuál de las tres gráficas es la derivada de <strong>{r.tex}</strong>?</p>
      <Grafico x={r.x} y={yf} W={420} H={220} label={`Gráfica de ${r.tex}`} rejilla={Math.max(1, Math.round(yf[1] / 4))} curvas={[{ f: r.f }]} />
      <div className="jg-opciones jg-opciones--graf" role="group" aria-label="Opciones">
        {r.opciones.map((o, k) => {
          const est = hecho ? (o.correcta ? 'ok' : k === elegida ? 'ko' : '') : '';
          return (
            <button key={k} type="button" className={`jg-op ${est ? `jg-op--${est}` : ''}`} onClick={() => elegir(k)} disabled={hecho && !o.correcta && k !== elegida} aria-label={`Opción ${'ABC'[k]}`}>
              <span className="jg-op__l">{'ABC'[k]}</span>
              <Grafico x={r.x} y={rango(o.g, r.x)} W={200} H={130} label={`Opción ${'ABC'[k]}`} rejilla={100} curvas={[{ f: o.g, cls: 'jg-curva--d' }]} />
            </button>
          );
        })}
      </div>
      {hecho && elegida !== null && (
        <p className="jg-expl">{r.opciones[elegida].correcta ? 'Correcto: f′ es positiva donde f crece, negativa donde decrece y vale 0 en sus máximos y mínimos.' : EXPL[r.opciones[elegida].tipo]}</p>
      )}
    </div>
  );
}

export default function JuegoDerivada() {
  return <Partida id="derivada" nueva={() => rondaDerivada(Math.random)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

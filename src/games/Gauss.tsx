import { useRef, useState } from 'react';
import { Casilla } from '@/components/respuesta/Casilla';
import { Teclado } from '@/components/respuesta/Teclado';
import { Partida } from './ui';
import { rondaGauss, intercambia, escala, suma, esIdentidad, Q, type GaussRound, type Mat } from './gen';

type Op = 'suma' | 'escala' | 'cambio';

function Ronda({ r, fin, hecho }: { r: GaussRound; fin: (p: number) => void; hecho: boolean }) {
  const n = r.M.length;
  const [hist, setHist] = useState<Mat[]>([r.M]);
  const [op, setOp] = useState<Op>('suma');
  const [i, setI] = useState(1);
  const [j, setJ] = useState(0);
  const [k, setK] = useState('');
  const caja = useRef<HTMLFormElement>(null);
  const [error, setError] = useState('');
  const [log, setLog] = useState<string[]>([]);
  const M = hist[hist.length - 1];
  const jugadas = hist.length - 1;
  const F = (x: number) => `F${x + 1}`;
  const aplicar = () => {
    setError('');
    try {
      let N: Mat, txt: string;
      if (op === 'cambio') { if (i === j) throw new Error('Elige dos filas distintas.'); N = intercambia(M, i, j); txt = `${F(i)} ↔ ${F(j)}`; }
      else {
        const q = Q.parse(k); if (!q) throw new Error('Escribe k como entero, decimal o fracción (por ejemplo −2 o 1/3).');
        if (op === 'escala') { if (q.isZero()) throw new Error('k no puede ser 0.'); N = escala(M, i, q); txt = `${F(i)} ← ${q}·${F(i)}`; }
        else { if (i === j) throw new Error('Elige dos filas distintas.'); N = suma(M, i, j, q); txt = `${F(i)} ← ${F(i)} ${q.n < 0 ? '−' : '+'} ${new Q(Math.abs(q.n), q.d)}·${F(j)}`; }
      }
      setHist([...hist, N]); setLog([...log, txt]);
      if (esIdentidad(N)) { const m = hist.length; fin(m <= r.par ? 100 : m <= r.par + 3 ? 70 : 40); }
    } catch (e) { setError((e as Error).message); }
  };
  const deshacer = () => { if (hist.length > 1 && !hecho) { setHist(hist.slice(0, -1)); setLog(log.slice(0, -1)); } };
  const rows = Array.from({ length: n }, (_, x) => x);
  return (
    <div className="jg-ronda">
      <p className="jg-q">Convierte la parte izquierda en la identidad con operaciones de fila. Par: <strong>{r.par} jugadas</strong>.</p>
      <table className="jg-mat" aria-label="Matriz ampliada">
        <tbody>{M.map((row, x) => (
          <tr key={x}><th scope="row">{F(x)}</th>{row.map((v, y) => <td key={y} className={y === n ? 'jg-mat__b' : (x === y ? (v.eq(1) ? 'jg-mat__ok' : '') : (v.isZero() ? 'jg-mat__ok' : ''))}>{v.toString()}</td>)}</tr>
        ))}</tbody>
      </table>
      {!hecho && (
        <form className="jg-gauss ui" ref={caja} onSubmit={(e) => { e.preventDefault(); aplicar(); }}>
          <label>Operación <select value={op} onChange={(e) => setOp(e.target.value as Op)}>
            <option value="suma">Fi ← Fi + k·Fj</option><option value="escala">Fi ← k·Fi</option><option value="cambio">Fi ↔ Fj</option>
          </select></label>
          <label>i <select value={i} onChange={(e) => setI(+e.target.value)}>{rows.map((x) => <option key={x} value={x}>{F(x)}</option>)}</select></label>
          {op !== 'escala' && <label>j <select value={j} onChange={(e) => setJ(+e.target.value)}>{rows.map((x) => <option key={x} value={x}>{F(x)}</option>)}</select></label>}
          {op !== 'cambio' && <span>k <Casilla v={k} set={setK} label="k" /></span>}
          <button type="submit" className="btn btn--primary">Aplicar</button>
          <button type="button" className="btn btn--ghost" onClick={deshacer} disabled={jugadas === 0}>Deshacer</button>
          <button type="button" className="btn btn--ghost" onClick={() => fin(0)}>Me rindo</button>
          <Teclado raiz={caja} fijo enviar="Aplicar" />
        </form>
      )}
      {error && <p className="jg-error" role="alert">{error}</p>}
      <p className="jg-lectura ui">Jugadas: <strong>{jugadas}</strong>{log.length > 0 && <> · {log.join(' · ')}</>}</p>
      {hecho && <p className="jg-expl">Solución: {r.sol.map((v, x) => `${['x', 'y', 'z'][x]} = ${String(v).replace('-', '−')}`).join(', ')}. {jugadas <= r.par && esIdentidad(M) ? 'Dentro del par: ★★★' : esIdentidad(M) ? (jugadas <= r.par + 3 ? '★★' : '★') : 'Pista: primero haz ceros debajo de la diagonal, luego unos en la diagonal y por último ceros encima.'}</p>}
    </div>
  );
}

export default function JuegoGauss() {
  return <Partida id="gauss" rondas={5} nueva={() => rondaGauss(Math.random, Math.random() < 0.6 ? 2 : 3)} render={(r, fin, hecho) => <Ronda r={r} fin={fin} hecho={hecho} />} />;
}

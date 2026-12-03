import { useState } from 'react';
import { fmt } from '../core/Plot';

// gauss-jordan · reducción de filas paso a paso (§7 T8.5). Exact arithmetic with fractions avoided by
// choosing presets with integer pivots; values are shown rounded to 3 decimals.
type M = number[][];
const PRESETS: Record<string, { label: string; m: M; vars: string[] }> = {
  a: { label: 'x + y + z = 6 · 2x − y + z = 3 · x + 2y − z = 2', m: [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]], vars: ['x', 'y', 'z'] },
  b: { label: 'Cosmética: x + y + z = 55 · 2x + y + z = 70 · x + 2y + 3z = 110', m: [[1, 1, 1, 55], [2, 1, 1, 70], [1, 2, 3, 110]], vars: ['x', 'y', 'z'] },
};
const sub = ['₁', '₂', '₃'];
const clean = (v: number) => (Math.abs(v - Math.round(v)) < 1e-9 ? Math.round(v) : v);
const kTxt = (k: number) => { const r = clean(k); return Number.isInteger(r) ? String(r).replace('-', '−') : fmt(r, 3); };

function nextStep(m: M): { op: string; apply: (m: M) => M } | null {
  const n = m.length;
  for (let c = 0; c < n; c++) {
    // pivot row c, column c
    if (Math.abs(m[c][c]) < 1e-12) {
      const r = m.findIndex((row, i) => i > c && Math.abs(row[c]) > 1e-12); if (r < 0) return null;
      return { op: `F${sub[c]} ↔ F${sub[r]}`, apply: (x) => { const y = x.map((row) => [...row]); [y[c], y[r]] = [y[r], y[c]]; return y; } };
    }
    if (Math.abs(m[c][c] - 1) > 1e-12) { const k = 1 / m[c][c]; return { op: `F${sub[c]} ← ${kTxt(k)}·F${sub[c]}`, apply: (x) => x.map((row, i) => (i === c ? row.map((v) => clean(v * k)) : [...row])) }; }
    for (let r = 0; r < n; r++) {
      if (r === c || Math.abs(m[r][c]) < 1e-12) continue;
      const k = -m[r][c];
      return { op: `F${sub[r]} ← F${sub[r]} ${k < 0 ? '−' : '+'} ${Math.abs(k) === 1 ? '' : kTxt(Math.abs(k))}F${sub[c]}`, apply: (x) => x.map((row, i) => (i === r ? row.map((v, j) => clean(v + k * x[c][j])) : [...row])) };
    }
  }
  return null;
}

export default function GaussJordan() {
  const [pre, setPre] = useState('a');
  const [hist, setHist] = useState<{ op: string; m: M }[]>([{ op: 'Matriz ampliada', m: PRESETS.a.m }]);
  const cur = hist[hist.length - 1].m; const step = nextStep(cur); const vars = PRESETS[pre].vars;
  const done = !step;
  const lectura = done ? `Forma escalonada reducida: ${vars.map((v, i) => `${v} = ${kTxt(cur[i][3])}`).join(', ')}. Sistema compatible determinado.` : `Siguiente operación sugerida: ${step.op}. Llevas ${hist.length - 1} operaciones.`;
  return (
    <figure className="explorable" data-viz="gauss-jordan" aria-labelledby="gj-cap">
      <figcaption id="gj-cap" className="explorable__title">Reducción de filas paso a paso (Gauss-Jordan)</figcaption>
      <p className="explorable__prueba"><span className="explorable__prueba-l">Prueba tú</span> Pulsa «Siguiente operación» y anota en papel cada paso con su notación Fᵢ ← Fᵢ + k·Fⱼ.</p>
      <div className="explorable__controls">
        <label className="ui explorable__num">Sistema <select className="input input--sm" value={pre} onChange={(e) => { setPre(e.target.value); setHist([{ op: 'Matriz ampliada', m: PRESETS[e.target.value].m }]); }}>{Object.entries(PRESETS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</select></label>
      </div>
      <table className="matriz" aria-label="Matriz ampliada actual">
        <tbody>{cur.map((row, i) => <tr key={i}>{row.map((v, j) => <td key={j} className={`${j === 3 ? 'matriz__b' : ''}${j === i ? ' matriz__piv' : ''}`}>{kTxt(v)}</td>)}</tr>)}</tbody>
      </table>
      <div className="explorable__controls">
        <button type="button" className="btn btn--primary" disabled={done} onClick={() => step && setHist((h) => [...h, { op: step.op, m: step.apply(cur) }])}>Siguiente operación</button>
        <button type="button" className="btn btn--ghost" disabled={hist.length < 2} onClick={() => setHist((h) => h.slice(0, -1))}>Deshacer</button>
        <button type="button" className="btn btn--ghost" onClick={() => setHist([{ op: 'Matriz ampliada', m: PRESETS[pre].m }])}>Reiniciar</button>
      </div>
      <ol className="gj-hist ui" aria-label="Historial de operaciones">{hist.slice(1).map((h, i) => <li key={i}><code>{h.op}</code></li>)}</ol>
      <div className="lectura" aria-live="polite"><p className="lectura__h">Lectura</p><p>{lectura}</p></div>
    </figure>
  );
}

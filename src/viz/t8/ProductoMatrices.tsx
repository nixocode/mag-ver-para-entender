import { useState } from 'react';
import { F } from '../core/F';

// producto-matrices · fila × columna (§7 T8.2)
const A = [[2, 1, 0], [1, 3, 2]]; // 2×3
const B = [[1, 4], [0, 2], [5, 1]]; // 3×2
const BA = B.map((r) => A[0].map((_, j) => r.reduce((s, v, k) => s + v * A[k][j], 0)));

export default function ProductoMatrices() {
  const [cell, setCell] = useState<[number, number]>([0, 0]);
  const [i, j] = cell;
  const terms = A[i].map((v, k) => [v, B[k][j]] as const);
  const AB = A.map((r) => B[0].map((_, c) => r.reduce((s, v, k) => s + v * B[k][c], 0)));
  return (
    <figure className="explorable" data-viz="producto-matrices" aria-labelledby="pm-cap">
      <figcaption id="pm-cap" className="explorable__title">Fila × columna</figcaption>
      <p className="explorable__prueba"><span className="explorable__prueba-l">Prueba tú</span> Elige una casilla de AB: se iluminan su fila de A y su columna de B.</p>
      <div className="pm">
        <table className="matriz" aria-label="Matriz A (2×3)"><caption className="ui">A (2×<strong>3</strong>)</caption><tbody>{A.map((r, a) => <tr key={a}>{r.map((v, b) => <td key={b} className={a === i ? 'matriz__on' : ''}>{v}</td>)}</tr>)}</tbody></table>
        <span aria-hidden="true">·</span>
        <table className="matriz" aria-label="Matriz B (3×2)"><caption className="ui">B (<strong>3</strong>×2)</caption><tbody>{B.map((r, a) => <tr key={a}>{r.map((v, b) => <td key={b} className={b === j ? 'matriz__on' : ''}>{v}</td>)}</tr>)}</tbody></table>
        <span aria-hidden="true">=</span>
        <table className="matriz" aria-label="Producto AB (2×2)"><caption className="ui">AB (2×2)</caption><tbody>{AB.map((r, a) => <tr key={a}>{r.map((v, b) => <td key={b}><button type="button" className={`matriz__btn${a === i && b === j ? ' matriz__piv' : ''}`} aria-pressed={a === i && b === j} aria-label={`Casilla fila ${a + 1}, columna ${b + 1}: ${v}`} onClick={() => setCell([a, b])}>{v}</button></td>)}</tr>)}</tbody></table>
      </div>
      <p className="readout"><F s={`(AB)_{${i + 1}${j + 1}}`} /> = {terms.map(([u, w]) => `${u}·${w}`).join(' + ')} = <strong>{AB[i][j]}</strong></p>
      <p className="ui">Dimensiones: (2×<strong>3</strong>)(<strong>3</strong>×2) = 2×2 ✓. En cambio BA es 3×3: <F s={`BA = [[${BA.map((r) => r.join(', ')).join('], [')}]]`} />. Por eso AB ≠ BA.</p>
      <div className="lectura" aria-live="polite"><p className="lectura__h">Lectura</p><p>La casilla ({i + 1}, {j + 1}) de AB es la fila {i + 1} de A por la columna {j + 1} de B: {terms.map(([u, w]) => `${u}·${w}`).join(' + ')} = {AB[i][j]}. Solo se puede multiplicar si las columnas de A coinciden con las filas de B.</p></div>
    </figure>
  );
}

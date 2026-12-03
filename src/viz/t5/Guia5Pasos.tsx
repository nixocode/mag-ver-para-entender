import { useState, type ReactElement } from 'react';

// guia-5-pasos · the teacher's 5-step guide as a stepper (§3.3, §7 T5.4). Also used on /metodo.
type Problema = { label: string; pasos: [string, string, string, string, string]; dibujo: (k: number) => ReactElement };
const rect = (w: number, h: number, labels: [string, string], río = false) => (k: number) => (
  <svg viewBox="0 0 260 150" className="guia__svg" role="img" aria-label={`Diagrama: rectángulo de lados ${labels[0]} y ${labels[1]}${río ? ' junto a un río' : ''}`}>
    {río && <rect x="10" y="10" width="240" height="14" className="viz-area viz-area--deriv" />}
    <rect x={130 - w / 2} y={río ? 24 : 75 - h / 2} width={w} height={h} className="viz-poly viz-tema" />
    <text x="130" y={(río ? 24 : 75 - h / 2) + h + 16} textAnchor="middle" className="viz-label viz-label--strong">{labels[0]}</text>
    <text x={130 + w / 2 + 6} y={(río ? 24 : 75 - h / 2) + h / 2} className="viz-label viz-label--strong">{labels[1]}</text>
    {k >= 3 && <text x="130" y={(río ? 24 : 75 - h / 2) + h / 2 + 4} textAnchor="middle" className="viz-label viz-accent-text">óptimo</text>}
  </svg>
);
const PROBLEMAS: Record<string, Problema> = {
  cerca: {
    label: 'Cerca de un terreno de 9600 m² (C = 2x + 3y)',
    pasos: [
      'Rectángulo de lados x (frente) e y (fondo); área xy = 9600 m².',
      'Coste de la cerca: C = 2x + 3y (supón 2 €/m en el lado x y 3 €/m en total por los lados y).',
      'De xy = 9600 → y = 9600/x. Entonces C(x) = 2x + 28 800/x, con x > 0.',
      "C′(x) = 2 − 28 800/x² = 0 → x² = 14 400 → x = 120. C″(x) = 57 600/x³ > 0: mínimo. Único extremo en (0, ∞) ⟹ absoluto.",
      'Dimensiones 120 m × 80 m; coste mínimo C(120) = 240 + 240 = 480 €.',
    ],
    dibujo: rect(150, 100, ['x = 120', 'y = 80']),
  },
  rio: {
    label: 'Corral junto al río con 600 m de valla (el río no se valla)',
    pasos: [
      'Rectángulo pegado al río: dos lados x perpendiculares al río y un lado y paralelo.',
      'Maximizar el área A = xy.',
      'Valla: 2x + y = 600 → y = 600 − 2x. A(x) = 600x − 2x², con 0 ≤ x ≤ 300.',
      "A′(x) = 600 − 4x = 0 → x = 150. A″ = −4 < 0: máximo. Extremos: A(0) = A(300) = 0.",
      'Lados de 150 m y 300 m; área máxima 45 000 m².',
    ],
    dibujo: rect(200, 100, ['y = 300', 'x = 150'], true),
  },
  dos: {
    label: 'Dos corrales iguales con 300 m de valla',
    pasos: [
      'Rectángulo dividido en dos por una valla interior: 2 lados x y 3 lados y.',
      'Maximizar el área total A = xy.',
      'Valla: 2x + 3y = 300 → y = 100 − 2x/3. A(x) = 100x − 2x²/3, con 0 ≤ x ≤ 150.',
      "A′(x) = 100 − 4x/3 = 0 → x = 75. A″ = −4/3 < 0: máximo. Extremos: A(0) = A(150) = 0.",
      'x = 75 m, y = 50 m; área máxima 3750 m² (1875 m² cada corral).',
    ],
    dibujo: rect(180, 110, ['x = 75', 'y = 50']),
  },
};
const NOMBRES = ['Paso 1 · Dibuje un diagrama', 'Paso 2 · Formule la función a optimizar', 'Paso 3 · Redúzcala a una variable y señale el dominio', 'Paso 4 · Valores críticos y clasificación (sin olvidar los extremos)', 'Paso 5 · Responda la pregunta'];

export default function Guia5Pasos() {
  const [pr, setPr] = useState('cerca');
  const [k, setK] = useState(0);
  const P = PROBLEMAS[pr];
  return (
    <figure className="explorable guia" data-viz="guia-5-pasos" aria-labelledby="g5-cap">
      <figcaption id="g5-cap" className="explorable__title">La guía de 5 pasos</figcaption>
      <p className="explorable__prueba"><span className="explorable__prueba-l">Prueba tú</span> Resuelve cada paso en papel antes de pulsar «Siguiente paso».</p>
      <div className="explorable__controls"><label className="ui explorable__num">Problema <select className="input input--sm" value={pr} onChange={(e) => { setPr(e.target.value); setK(0); }}>{Object.entries(PROBLEMAS).map(([v, p]) => <option key={v} value={v}>{p.label}</option>)}</select></label></div>
      {P.dibujo(k)}
      <ol className="guia__pasos">
        {NOMBRES.map((n, i) => (
          <li key={i} className={i === k ? 'is-current' : i < k ? 'is-done' : 'is-hidden'} aria-current={i === k ? 'step' : undefined}>
            <strong>{n}</strong>{i <= k && <p>{P.pasos[i]}</p>}
          </li>
        ))}
      </ol>
      <div className="explorable__controls">
        <button type="button" className="btn btn--ghost" disabled={k === 0} onClick={() => setK(k - 1)}>← Anterior</button>
        <button type="button" className="btn btn--primary" disabled={k === 4} onClick={() => setK(k + 1)}>Siguiente paso →</button>
        <button type="button" className="btn btn--ghost" onClick={() => setK(4)}>Mostrar todo</button>
      </div>
      <div className="lectura" aria-live="polite"><p className="lectura__h">Lectura</p><p>{NOMBRES[k]}: {P.pasos[k]}</p></div>
    </figure>
  );
}

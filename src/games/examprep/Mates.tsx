import type { ReactNode } from 'react';

/** Draws the small maths markup of the Exam prep texts as real elements (no HTML strings):
    [[a//b]] fraction · ^{…} _{…} · **bold** · √(…) · §k = 1;5§ sum · ‖1,2;3,4‖ matrix (det ‖…‖ with straight bars). */
export function Mates({ s }: { s: string }) {
  const ls = s.split('\n');
  return <>{ls.length === 1 ? nodos(s) : ls.map((l, i) => <span key={i} className="mt-linea">{nodos(l)}</span>)}</>;
}

function cierre(s: string, i: number, abre: string, cierra: string): number { // index of the matching close, from just after the open
  for (let d = 1, j = i; j < s.length; j++) { if (s.startsWith(cierra, j)) { if (--d === 0) return j; } else if (s.startsWith(abre, j)) d++; }
  return s.length;
}

function nodos(s: string): ReactNode[] {
  const out: ReactNode[] = []; let t = '', i = 0, k = 0;
  const push = (nodo: ReactNode) => { if (t) { out.push(t); t = ''; } out.push(nodo); };
  while (i < s.length) {
    if (s.startsWith('[[', i)) {
      const j = cierre(s, i + 2, '[[', ']]'), [a, b] = s.slice(i + 2, j).split('//');
      push(<span key={k++} className="mt-fr"><span>{nodos(a)}</span><span className="sr-only"> / </span><span>{nodos(b)}</span></span>); i = j + 2;
    } else if (s.startsWith('^{', i) || s.startsWith('_{', i)) {
      const j = cierre(s, i + 2, '{', '}'), c = nodos(s.slice(i + 2, j));
      push(s[i] === '^' ? <sup key={k++}>{c}</sup> : <sub key={k++}>{c}</sub>); i = j + 1;
    } else if (s.startsWith('**', i)) {
      const j = s.indexOf('**', i + 2); push(<strong key={k++}>{nodos(s.slice(i + 2, j))}</strong>); i = j + 2;
    } else if (s.startsWith('√(', i)) {
      const j = cierre(s, i + 2, '(', ')'); push(<span key={k++} className="mt-raiz">√<span>{nodos(s.slice(i + 2, j))}</span></span>); i = j + 1;
    } else if (s[i] === '§') {
      const j = s.indexOf('§', i + 1), [de, a] = s.slice(i + 1, j).split(';');
      push(<span key={k++} className="mt-suma"><span aria-hidden="true">{a}</span><span className="mt-suma__s"><span aria-hidden="true">Σ</span><span className="sr-only">{`suma desde ${de} hasta ${a} de `}</span></span><span aria-hidden="true">{de}</span></span>); i = j + 1;
    } else if (s[i] === '‖' || s.startsWith('det ‖', i)) {
      const det = s[i] !== '‖', ini = i + (det ? 5 : 1), j = s.indexOf('‖', ini), filas = s.slice(ini, j).split(';').map((f) => f.split(','));
      push(<span key={k++} className={`mt-mat${det ? ' mt-mat--det' : ''}`} role="img" aria-label={`${det ? 'determinante' : 'matriz'}: ${filas.map((f) => f.join(', ')).join('; ')}`} style={{ gridTemplateColumns: `repeat(${filas[0].length}, auto)` }}>{filas.flat().map((v, q) => <span key={q}>{v}</span>)}</span>); i = j + 1;
    } else t += s[i++];
  }
  if (t) out.push(t);
  return out;
}

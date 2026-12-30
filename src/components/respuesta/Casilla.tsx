import { limpia } from './numeros';
import { Cara, noFoco } from './Teclado';

type Props = { v: string; set: (v: string) => void; label: string; signo?: boolean; inf?: boolean; fijo?: boolean; bien?: boolean | null };
/** A number box. With `signo` the +/− is a button of its own, because the box sits in the middle of a sum. */
export function Casilla({ v, set, label, signo = false, inf = false, fijo = false, bien = null }: Props) {
  const visto = signo ? v.replace('−', '') : v, neg = v.startsWith('−');
  return (
    <span className={`cas${signo ? ' cas--signo' : ''}${bien === null ? '' : bien ? ' cas--ok' : ' cas--ko'}`}>
      {signo && <button type="button" className="cas__s" disabled={fijo} onMouseDown={noFoco} onClick={() => set(neg ? v.slice(1) : `−${v}`)}><Cara cara={neg ? '−' : '+'} nombre={`Signo de ${label}: ${neg ? 'menos' : 'más'}. Cambiar`} /></button>}
      <input data-pad={inf ? 'inf' : 'num'} className="cas__i" inputMode="none" autoComplete="off" autoCorrect="off" spellCheck={false} aria-label={label} aria-invalid={bien === false || undefined} readOnly={fijo} value={visto}
        style={{ width: `calc(${Math.max(2, visto.length)}ch + 0.8em)` }} onChange={(e) => set(limpia(e.target.value, v, visto, inf))} />
    </span>
  );
}

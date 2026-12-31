import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { Parte } from '@/data/partes';
import { Mates } from '@/games/examprep/Mates';
import { valoresDe } from '@/games/examprep/huecos';
import { Casilla } from './Casilla';
import { vacia } from './numeros';
import { Respuesta, type RespuestaRef } from './Respuesta';
import { Cara, noFoco } from './Teclado';

/** Markup as text for a label: "f_{x} =" is read "fx". */
const plano = (s: string) => { let t = s.replace(/§(.+?);(.+?)§/g, 'suma desde $1 hasta $2 de').replace(/lím_/g, 'lím _'); while (/[\^_]\{[^{}]*\}/.test(t)) t = t.replace(/[\^_]\{([^{}]*)\}/g, '$1'); return t.replace(/\s*[:=≈]?\s*$/, ''); };
/** A name for each box: what is printed before it, its place in a matrix, or its number when nothing else tells it apart. */
export function nombres(antes: string, r: string): string[] {
  const trozos = r.split(/⟦[^⟧]*⟧/).slice(0, -1), n = trozos.length, propios = trozos.map((t) => plano(/([^\s,;(]+(?:\([^()]*\))?) =\s*$/.exec(t)?.[1] ?? '')), ancho = r.startsWith('‖') ? trozos.slice(1).findIndex((t) => t.includes(';')) + 1 : 0;
  return propios.map((p, k) => [plano(antes), ancho ? `fila ${Math.floor(k / ancho) + 1}, columna ${(k % ancho) + 1}` : p, !ancho && n > 1 && (!p || propios.filter((q) => q === p).length > 1) ? `casilla ${k + 1} de ${n}` : ''].filter(Boolean).join(', ') || 'Resultado');
}

export type PartesRef = { foco: () => void };
type Props = {
  partes: readonly Parte[]; label: string; descrito?: string; primitiva?: boolean; fijo?: boolean;
  /** Marks of each line, box by box; null while it is not marked. */
  bien?: (boolean[] | null)[];
  /** What is written in each line, which lines are finished, and the line that has just changed. */
  set: (raws: string[], hechas: boolean[], i: number) => void; ref?: Ref<PartesRef>;
};
/** Everything an exercise asks for, a line for each thing, with only the numbers left to write. */
export function Partes({ partes, label, descrito, primitiva, fijo = false, bien, set, ref }: Props) {
  const caja = useRef<HTMLDivElement>(null), otras = useRef<(RespuestaRef | null)[]>([]), escrito = useRef({ raws: partes.map(() => ''), hechas: partes.map(() => false) });
  const [v, setV] = useState<string[][]>(() => partes.map(([, r]) => (typeof r === 'string' ? valoresDe(r).map(() => '') : [])));
  const pon = (i: number, raw: string, hecha: boolean) => { const cambia = <T,>(a: T[], x: T) => a.map((y, k) => (k === i ? x : y)), e = escrito.current; escrito.current = { raws: cambia(e.raws, raw), hechas: cambia(e.hechas, hecha) }; set(escrito.current.raws, escrito.current.hechas, i); };
  const casilla = (i: number, k: number, x: string) => { const w = v.map((f, a) => (a === i ? f.map((y, b) => (b === k ? x : y)) : f)); setV(w); pon(i, w[i].join('|'), !w[i].some(vacia)); };
  const foco = () => { const i = escrito.current.hechas.indexOf(false); if (i < 0) return; if (otras.current[i]) otras.current[i]!.foco(); else [...caja.current!.children[i].querySelectorAll('input')].find((x) => vacia(x.value))?.focus(); };
  useImperativeHandle(ref, () => ({ foco }), []);
  const conInf = partes.some(([, r]) => typeof r === 'string' && /⟦−?∞⟧/.test(r)); // ∞ is offered for every limit of the exercise, so it gives nothing away
  return (
    <div className="partes" ref={caja} role="group" aria-label={label} aria-describedby={descrito}>
      {partes.map(([antes, r], i) => {
        const b = bien?.[i] ?? null, bueno = b?.every(Boolean), limite = conInf && typeof r === 'string' && /^⟦[^⟧]*⟧$/.test(r), ns = typeof r === 'string' ? nombres(antes, r) : [];
        return (
          <div key={i} className={`parte${antes ? '' : ' parte--sola'}`}>
            {antes && <span className="parte__a"><Mates s={antes} /></span>}
            <div className="parte__r">
              {typeof r === 'string' ? <span className="parte__l">
                <Mates s={r} hueco={(k, signo) => <Casilla v={v[i][k]} set={(x) => casilla(i, k, x)} label={ns[k]} signo={signo} inf={limite} fijo={fijo} bien={b ? b[k] : null} />} />
                {limite && !fijo && ['−∞', '∞'].map((x) => <button key={x} type="button" className="itv__inf" onMouseDown={noFoco} onClick={() => { casilla(i, 0, x); foco(); }}><Cara cara={x.replace(/^∞/, '+∞')} nombre={`${ns[0]}: ${x === '∞' ? 'más' : 'menos'} infinito`} /></button>)}
              </span> : <Respuesta ref={(x) => { otras.current[i] = x; }} r={r} label={plano(antes) || label} primitiva={primitiva} fijo={fijo} bien={b ? b[0] : null} set={(raw, hecha) => pon(i, raw, hecha)} />}
              {b && <span className={`parte__m parte__m--${bueno ? 'ok' : 'ko'}`}><Cara cara={bueno ? '✓' : '✗'} nombre={bueno ? 'Bien' : 'Mal'} /></span>}
            </div>
          </div>
        );
      })}
    </div>
  );
}

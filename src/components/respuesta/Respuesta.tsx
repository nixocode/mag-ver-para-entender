import { useEffect, useId, useImperativeHandle, useRef, useState, type Ref } from 'react';
import type { OtraT } from '@/data/partes';
import { mathHtml } from '@/lib/math';
import { vacia } from './numeros';
import { Editor, type EditorRef } from './Editor';
import { Intervalo, textoDe, tramoVacio, type Tramo } from './Intervalo';
import './respuesta.css';

/** `foco`: goes to the first thing still missing. */
export type RespuestaRef = { foco: () => void };
type Props = {
  r: OtraT; label: string; primitiva?: boolean; fijo?: boolean; bien?: boolean | null;
  /** The answer as text, the way src/lib/check.ts reads it, and whether it is finished. */
  set: (raw: string, completa: boolean) => void; ref?: Ref<RespuestaRef>;
};

/** An answer that is not a line of numbers: a formula, an interval or one of several options. */
export function Respuesta({ r, label, primitiva, fijo = false, bien = null, set, ref }: Props) {
  const uid = useId(), caja = useRef<HTMLDivElement>(null), ed = useRef<EditorRef>(null);
  const [txt, setTxt] = useState(false), [v, setV] = useState(''), [ts, setTs] = useState<Tramo[]>([tramoVacio]);
  useImperativeHandle(ref, () => ({ foco: () => { if (ed.current && !txt) ed.current.foco(); else [...(caja.current?.querySelectorAll('input') ?? [])].find((x, _, a) => (x.type === 'radio' ? x === a[0] : vacia(x.value)))?.focus(); } }), [txt]);
  const primera = useRef(true);
  useEffect(() => { if (primera.current) primera.current = false; else caja.current?.querySelector<HTMLElement>('input, [role="textbox"]')?.focus(); }, [txt]);
  const pon = (raw: string) => { setV(raw); set(raw, raw.trim() !== ''); };
  if (r.tipo === 'opcion') return (
    <div className="rsp__ops" ref={caja} role="radiogroup" aria-label={label}>
      {r.opciones.map((o, j) => <label key={j} className={`rsp__op${bien !== null && v === String(j) ? (bien ? ' rsp__op--ok' : ' rsp__op--ko') : ''}`}><input type="radio" name={`${uid}-op`} value={j} disabled={fijo} checked={v === String(j)} onChange={() => pon(String(j))} /> <span dangerouslySetInnerHTML={{ __html: mathHtml(o) }} /></label>)}
    </div>
  );
  return (
    <div className="rsp" ref={caja} role="group" aria-label={label}>
      {r.tipo === 'intervalo' ? <Intervalo ts={ts} set={(x) => { setTs(x); const s = textoDe(x); set(s, s !== ''); }} fijo={fijo} bien={bien} />
        : txt ? <input className="input" autoComplete="off" autoCapitalize="off" spellCheck={false} aria-label={label} aria-invalid={bien === false || undefined} disabled={fijo} placeholder="p. ej. 3x^2 - 2x + 1" value={v} onChange={(e) => pon(e.target.value)} />
        : <Editor ref={ed} set={set} vars={r.variables} primitiva={primitiva} label={label} fijo={fijo} bien={bien} />}
      {r.tipo === 'expresion' && !fijo && <button type="button" className="rsp__txt" onClick={() => { setTxt(!txt); pon(''); }}>{txt ? 'Usar los botones' : 'Escribir como texto'}</button>}
    </div>
  );
}

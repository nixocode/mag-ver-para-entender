import { useRef } from 'react';
import { flushSync } from 'react-dom';
import { Casilla } from './Casilla';
import { vacia } from './numeros';
import { Cara, noFoco } from './Teclado';

export type Tramo = { ai: boolean; a: string; b: string; bi: boolean };
export const tramoVacio: Tramo = { ai: false, a: '', b: '', bi: false };
/** "(−∞, 3] ∪ (5, +∞)" from the pieces; empty while a box is missing. */
export const textoDe = (ts: Tramo[]): string => (ts.some((t) => vacia(t.a) || vacia(t.b)) ? '' : ts.map((t) => `${t.ai && !t.a.includes('∞') ? '[' : '('}${t.a}, ${t.b.replace(/^∞/, '+∞')}${t.bi && !t.b.includes('∞') ? ']' : ')'}`).join(' ∪ '));

/** An interval without typing symbols: tap a bracket to open or close it; ∞ is a button. */
export function Intervalo({ ts, set, fijo = false, bien = null }: { ts: Tramo[]; set: (t: Tramo[]) => void; fijo?: boolean; bien?: boolean | null }) {
  const caja = useRef<HTMLDivElement>(null);
  const con = (i: number, p: Partial<Tramo>) => ts.map((t, k) => (k === i ? { ...t, ...p } : t)), cambia = (i: number, p: Partial<Tramo>) => set(con(i, p));
  /** Changes the interval and goes to the first empty box, all before the tap ends: a moment later the focus would leave a box that is being filled in. */
  const pasa = (x: Tramo[]) => { flushSync(() => set(x)); [...(caja.current?.querySelectorAll('input') ?? [])].find((c) => vacia(c.value))?.focus(); };
  const corchete = (i: number, izq: boolean) => {
    const t = ts[i], inf = (izq ? t.a : t.b).includes('∞'), cerrado = !inf && (izq ? t.ai : t.bi);
    return <button type="button" className="itv__c" disabled={fijo || inf} onMouseDown={noFoco} onClick={() => cambia(i, izq ? { ai: !t.ai } : { bi: !t.bi })}><Cara cara={izq ? (cerrado ? '[' : '(') : cerrado ? ']' : ')'} nombre={`${izq ? 'Izquierda' : 'Derecha'}: ${cerrado ? 'cerrado, incluye el extremo' : 'abierto, no lo incluye'}. Cambiar`} /></button>;
  };
  const infinito = (i: number, izq: boolean) => <button type="button" className="itv__inf" disabled={fijo} onMouseDown={noFoco} onClick={() => pasa(con(i, izq ? { a: '−∞' } : { b: '∞' }))}><Cara cara={izq ? '−∞' : '+∞'} nombre={izq ? 'Menos infinito' : 'Más infinito'} /></button>;
  const de = (i: number) => (ts.length > 1 ? ` del tramo ${i + 1}` : '');
  return (
    <div className="itv" ref={caja} role="group" aria-label="Intervalo">
      {ts.map((t, i) => (
        <span key={i} className="itv__t">
          {i > 0 && <span className="itv__u"><span aria-hidden="true">∪</span><span className="sr-only">unión</span></span>}
          {infinito(i, true)}{corchete(i, true)}
          <Casilla v={t.a} set={(a) => cambia(i, { a })} label={`Extremo izquierdo${de(i)}`} inf fijo={fijo} bien={bien} />
          <span aria-hidden="true">,</span>
          <Casilla v={t.b} set={(b) => cambia(i, { b })} label={`Extremo derecho${de(i)}`} inf fijo={fijo} bien={bien} />
          {corchete(i, false)}{infinito(i, false)}
        </span>
      ))}
      {!fijo && <span className="itv__mas">
        {ts.length < 3 && <button type="button" className="btn btn--ghost" onClick={() => pasa([...ts, tramoVacio])}>∪ Añadir tramo</button>}
        {ts.length > 1 && <button type="button" className="btn btn--ghost" onClick={() => set(ts.slice(0, -1))}>Quitar tramo</button>}
      </span>}
    </div>
  );
}

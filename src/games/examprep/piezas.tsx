import { useEffect, useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { Casilla } from '@/components/respuesta/Casilla';
import { vacia } from '@/components/respuesta/numeros';
import { Mates } from './Mates';

/** Ticked squares for the score of the game. */
export function Celdas({ hechas, total, label }: { hechas: boolean[]; total: number; label: string }) {
  return <div className="ep-celdas" role="img" aria-label={label}>{Array.from({ length: total }, (_, k) => { const a = hechas[k]; return <span key={k} className={`ep-celda${a === undefined ? (k === hechas.length ? ' ep-celda--ya' : '') : a ? ' ep-celda--ok' : ' ep-celda--ko'}`}>{a === undefined ? '' : a ? '✓' : '✗'}</span>; })}</div>;
}
/** The scrolling part of the game window. Goes back to the top when `clave` changes and takes the focus unless a box has it. */
export function Cuerpo({ clave, children }: { clave: string | number; children: ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { r.current?.scrollTo({ top: 0 }); if (!r.current?.contains(document.activeElement) || document.activeElement === r.current) r.current?.focus({ preventScroll: true }); }, [clave]);
  return <div className="ep-d__c" ref={r} tabIndex={-1}>{children}</div>;
}
export const Pie = ({ children }: { children: ReactNode }) => <div className="ep-d__pie">{children}</div>;
/** Main button that takes the focus as soon as it appears, so Enter goes on. */
export function Sigue({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  const r = useRef<HTMLButtonElement>(null);
  useEffect(() => { r.current?.focus({ preventScroll: true }); }, []);
  return <button ref={r} type="button" className="btn btn--primary ep-sig" onClick={onClick}>{children}</button>;
}
/** Verdict and explanation; scrolls itself into view. */
export function Aviso({ ok, titulo, children }: { ok: boolean; titulo: ReactNode; children?: ReactNode }) {
  const r = useRef<HTMLDivElement>(null);
  useEffect(() => { r.current?.scrollIntoView({ block: 'nearest' }); }, []);
  return <div ref={r} className={`ep-fb ${ok ? 'ep-fb--ok' : 'ep-fb--ko'}`}><p className="ep-fb__v">{titulo}</p>{children}</div>;
}
export function Fin({ n, total, nuevo, otra, children }: { n: ReactNode; total?: number; nuevo: boolean; otra: { txt: string; fn: () => void; primero?: boolean }[]; children?: ReactNode }) {
  return (
    <>
      <Cuerpo clave="fin"><div className="ep-fin" role="group" aria-label="Resultado"><p className="ep-fin__n">{n}{total ? <small>/{total}</small> : null}</p>{nuevo && <p className="ep-fin__r ui">Nuevo récord</p>}{children}</div></Cuerpo>
      <Pie><div className="ep-fin__b">{otra.map((o, k) => <button key={o.txt} type="button" className={`btn${k === 0 ? ' btn--primary' : ''}`} onClick={o.fn}>{o.txt}</button>)}</div></Pie>
    </>
  );
}

/** State of the number boxes of one text. Mount it again (key) for another text. */
export function useCasillas(n: number, raiz: RefObject<HTMLElement | null>, inf = false) {
  const [v, setV] = useState<string[]>(() => Array(n).fill('')), [visto, setVisto] = useState(v); // `visto`: the numbers of the last check
  const foco = (i: number) => raiz.current?.querySelectorAll<HTMLInputElement>('input[data-pad]:not([readonly])')[i]?.focus();
  useEffect(() => { foco(0); }, []);
  /** Submit handler: goes to the first empty box, or gives the values when all are filled. */
  const envia = (fn: (v: string[]) => void) => (e: FormEvent) => { e.preventDefault(); const k = v.findIndex(vacia); if (k >= 0) foco(k); else { setVisto(v); fn(v); } };
  /** `bien`: the marks of the last check. A box that is being corrected loses its own. */
  const hueco = (fijo: boolean, bien?: boolean[]) => (i: number, signo: boolean) => <Casilla v={v[i] ?? ''} set={(x) => setV((a) => a.map((y, k) => (k === i ? x : y)))} label={`Casilla ${i + 1} de ${n}`} signo={signo} inf={inf} fijo={fijo} bien={bien && (fijo || v[i] === visto[i]) ? bien[i] : null} />;
  return { v, setV, foco, envia, hueco };
}
export const Texto = ({ s, texto }: { s: string; texto?: boolean }) => <p className={`ep-q__e${texto ? ' ep-q__e--texto' : ''}`}><Mates s={s} /></p>;

import { useEffect, useRef, useState, type MouseEvent, type ReactNode, type RefObject } from 'react';
import './respuesta.css';

const CAMPO = '[data-pad]:not([readonly]):not([disabled]):not([aria-disabled="true"])';
const campos = (r: HTMLElement | null) => [...(r?.querySelectorAll<HTMLElement>(CAMPO) ?? [])];
const pon = typeof HTMLInputElement === 'undefined' ? undefined : Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
/** Writes in an input the way a key press would, so React sees it. `null` deletes. */
function escribe(el: HTMLInputElement, c: string | null) {
  const v = el.value; let a = el.selectionStart ?? v.length; const b = el.selectionEnd ?? v.length;
  if (c === null && a === b) a = Math.max(0, a - 1);
  pon?.call(el, v.slice(0, a) + (c ?? '') + v.slice(b)); el.setSelectionRange(a + (c?.length ?? 0), a + (c?.length ?? 0));
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
/** A key: what is seen on it, and its name for a screen reader ("x²" is read "Al cuadrado"). */
export const Cara = ({ cara, nombre }: { cara: ReactNode; nombre?: string }) => (nombre ? <><span aria-hidden="true">{cara}</span><span className="sr-only">{nombre}</span></> : <>{cara}</>);
/** On mousedown: the answer keeps the focus while a key is tapped. */
export const noFoco = (e: MouseEvent) => e.preventDefault();

type Tecla = { k: string; cara?: ReactNode; label?: string; ancho?: number; f?: boolean };
const cifras = (s: string): Tecla[] => [...s].map((k) => ({ k }));
const BORRA: Tecla = { k: 'borra', cara: '⌫', label: 'Borrar', f: true };
const numeros = (inf: boolean, enviar: boolean): Tecla[] => [
  ...cifras('789'), { k: '−', label: 'Menos' }, { k: '/', label: 'Entre' }, BORRA,
  ...cifras('456'), { k: ',', label: 'Coma' }, ...(inf ? [{ k: '∞', label: 'Infinito' }] : []), { k: 'dcha', cara: '→', label: 'Casilla siguiente', f: true, ancho: inf ? 1 : 2 },
  ...cifras('1230').map((t) => (t.k === '0' && !enviar ? { ...t, ancho: 3 } : t)),
];
const expresion = (vars: string[], prim: boolean, enviar: boolean): Tecla[] => {
  const frac: Tecla = { k: 'frac', cara: <span className="ed__fr ed__fr--k"><span>a</span><span>b</span></span>, label: 'Fracción', ancho: vars.length ? 1 : 2 }, raiz: Tecla = { k: 'raiz', cara: '√', label: 'Raíz cuadrada', ancho: vars.length ? 1 : 2 };
  return [
    ...vars.map((k) => ({ k, cara: <i>{k}</i>, ancho: vars.length === 1 ? 2 : 1 })), { k: 'pot', cara: <>x<sup>n</sup></>, label: 'Elevado a' }, { k: 'cuad', cara: <>x<sup>2</sup></>, label: 'Al cuadrado' }, frac, raiz,
    { k: 'exp', cara: <>e<sup>x</sup></>, label: 'e elevado a' }, { k: 'ln', cara: prim ? 'ln|x|' : 'ln', label: 'Logaritmo neperiano' }, { k: '(', label: 'Abre paréntesis' }, { k: ')', label: 'Cierra paréntesis' }, ...(prim ? [{ k: 'masC', cara: '+ C', label: 'Más C' }] : []), { ...BORRA, ancho: prim ? 1 : 2 },
    ...cifras('789'), { k: '+', label: 'Más' }, { k: 'izda', cara: '←', label: 'Cursor a la izquierda', f: true }, { k: 'dcha', cara: '→', label: 'Cursor a la derecha', f: true },
    ...cifras('456'), { k: '−', label: 'Menos' }, { k: '·', label: 'Por' }, { k: ',', label: 'Coma' }, ...cifras('1230').map((t) => (t.k === '0' && !enviar ? { ...t, ancho: 3 } : t)),
  ];
};

type Campo = { tipo: string; vars: string; prim: boolean };
/** The keypad for the answers inside `raiz`; its keys follow the field that is being filled in. Shown on touch screens only:
    a computer has the digits on its keyboard, so there it is just the submit button (and ∞, which no keyboard has).
    `fijo`: stuck to the bottom of the screen while a field has the focus. */
export function Teclado({ raiz, enviar, fijo = false, inf = false }: { raiz: RefObject<HTMLElement | null>; enviar?: string; fijo?: boolean; inf?: boolean }) {
  const ultimo = useRef<HTMLElement | null>(null), yo = useRef<HTMLDivElement>(null);
  const [c, setC] = useState<Campo | null>(fijo ? null : { tipo: inf ? 'inf' : 'num', vars: '', prim: false });
  useEffect(() => {
    const r = raiz.current; if (!r) return;
    const mira = (x: EventTarget | null) => { const el = (x as HTMLElement | null)?.closest?.<HTMLElement>(CAMPO); if (!el || !r.contains(el)) return; ultimo.current = el; const d = el.dataset; setC((x) => (x && x.tipo === (d.pad || 'num') && x.vars === (d.vars ?? '') && x.prim === ('prim' in d) ? x : { tipo: d.pad || 'num', vars: d.vars ?? '', prim: 'prim' in d })); };
    const entra = (e: FocusEvent) => mira(e.target), ya = setTimeout(() => mira(document.activeElement)); // a field tapped while the page was loading
    const sale = () => setTimeout(() => { if (fijo && !r.contains(document.activeElement)) setC(null); }, 200);
    r.addEventListener('focusin', entra); r.addEventListener('focusout', sale);
    return () => { clearTimeout(ya); r.removeEventListener('focusin', entra); r.removeEventListener('focusout', sale); };
  }, [raiz, fijo]);
  const asoma = () => { // a field that is, or grows, under the fixed pad scrolls above it
    if (!fijo || !yo.current || !ultimo.current) return;
    const p = yo.current.getBoundingClientRect(), b = ultimo.current.getBoundingClientRect(); if (p.height && b.bottom > p.top - 16) scrollBy({ top: b.bottom - p.top + 28, behavior: 'instant' }); // the page scrolls smoothly, and the next tap would cut that short
  };
  useEffect(() => { if (c) asoma(); }, [c]);
  const donde = () => { const cs = campos(raiz.current), a = document.activeElement as HTMLElement; return cs.includes(a) ? a : cs.includes(ultimo.current!) ? ultimo.current! : cs.find((x) => !(x as HTMLInputElement).value) ?? cs[0]; };
  const pulsa = (k: string) => {
    const el = donde(); if (!el) return; if (document.activeElement !== el) el.focus({ preventScroll: true });
    if (el.dataset.pad === 'expr') el.dispatchEvent(new CustomEvent('tecla', { detail: k }));
    else if (k === 'dcha') { const cs = campos(raiz.current), sig = cs[(cs.indexOf(el) + 1) % cs.length]; sig.focus({ preventScroll: true }); sig.scrollIntoView({ block: 'nearest', behavior: 'instant' }); } else escribe(el as HTMLInputElement, k === 'borra' ? null : k);
    requestAnimationFrame(asoma);
  };
  if (!c) return null;
  const ts = c.tipo === 'expr' ? expresion([...c.vars], c.prim, !!enviar) : numeros(c.tipo === 'inf', !!enviar);
  return (
    <div ref={yo} className={`tec${fijo ? ' tec--fijo' : ''}`} role="group" aria-label="Teclado">
      {ts.map((t) => <button key={t.k} type="button" className={`tec__k${t.f ? ' tec__k--f' : ''}${t.k === '∞' ? ' tec__k--inf' : ''}`} style={t.ancho && t.ancho > 1 ? { gridColumn: `span ${t.ancho}` } : undefined} onMouseDown={noFoco} onClick={() => pulsa(t.k)}><Cara cara={t.cara ?? t.k} nombre={t.label} /></button>)}
      {enviar && <button type="submit" className="btn btn--primary tec__e">{enviar}</button>}
    </div>
  );
}

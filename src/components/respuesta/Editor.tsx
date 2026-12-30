import { useEffect, useImperativeHandle, useRef, useState, type KeyboardEvent, type MouseEvent, type ReactNode, type Ref } from 'react';
import { completa, lista, primerHueco, pulsa, texto, VACIO, type Estado, type Nodo, type Ruta } from './formula';
import { Cara, noFoco } from './Teclado';
import { SignoRaiz } from '@/lib/SignoRaiz';
import '@/lib/formulas.css';

export type EditorRef = { foco: () => void };
type Props = { set: (raw: string, completa: boolean) => void; vars: string[]; primitiva?: boolean; label: string; descrito?: string; fijo?: boolean; bien?: boolean | null; ref?: Ref<EditorRef> };
const TECLAS: Record<string, string> = { Backspace: 'borra', ArrowLeft: 'izda', ArrowRight: 'dcha', ArrowUp: 'arriba', ArrowDown: 'abajo', Home: 'ini', End: 'fin' };
const igual = (a: Ruta, b: Ruta) => a.length === b.length && a.every(([k, h], j) => k === b[j][0] && h === b[j][1]);

function Lista({ ns, ruta, e, ln }: { ns: Nodo[]; ruta: Ruta; e: Estado | null; ln: [string, string] }): ReactNode {
  const aqui = e && igual(ruta, e.ruta), cur = <span key="cur" className="ed__cur" aria-hidden="true" />;
  const hijo = (j: number, h: 'a' | 'b', d: Nodo[]) => <Lista ns={d} ruta={[...ruta, [j, h]]} e={e} ln={ln} />;
  return (
    <span className={`ed__l${ns.length ? '' : ' ed__l--v'}`} data-ruta={JSON.stringify(ruta)}>
      {ns.flatMap((n, j) => {
        const p = ns[j - 1], binario = n.t === 'c' && /[+−·]/.test(n.c) && j > 0 && !(p.t === 'c' && /[+−·(]/.test(p.c));
        const nodo = n.t === 'c' ? <span key={j} data-i="" className={binario ? 'ed__op' : /[a-zA-Z]/.test(n.c) ? 'ed__v' : undefined}>{n.c}</span>
          : n.t === 'fr' ? <span key={j} data-i="" className="ed__fr"><span>{hijo(j, 'a', n.a)}</span><span>{hijo(j, 'b', n.b)}</span></span>
          : n.t === 'ex' ? <sup key={j} data-i="" className="ed__ex">{hijo(j, 'a', n.a)}</sup>
          : n.t === 'ra' ? <span key={j} data-i="" className="ed__ra mt-raiz"><SignoRaiz /><span>{hijo(j, 'a', n.a)}</span></span>
          : <span key={j} data-i="">{ln[0]}{hijo(j, 'a', n.a)}{ln[1]}</span>;
        return aqui && e.i === j ? [cur, nodo] : [nodo];
      })}
      {aqui && e.i === ns.length && cur}
    </span>
  );
}

/** Writes an expression with buttons for powers, fractions, roots and logarithms. A real keyboard works too (^ / and "sqrt"). */
export function Editor({ set, vars, primitiva = false, label, descrito, fijo = false, bien = null, ref }: Props) {
  const [e, setE] = useState<Estado>(VACIO), [activo, setActivo] = useState(false), caja = useRef<HTMLDivElement>(null), ultimo = useRef<Estado>(VACIO);
  const da = (k: string) => { if (fijo) return; const x = pulsa(ultimo.current, k); if (x.raiz !== ultimo.current.raiz) set(texto(x.raiz), completa(x.raiz)); ultimo.current = x; setE(x); };
  const daRef = useRef(da); daRef.current = da;
  useEffect(() => { const c = caja.current!, f = (ev: Event) => daRef.current((ev as CustomEvent<string>).detail); c.addEventListener('tecla', f); return () => c.removeEventListener('tecla', f); }, []);
  useImperativeHandle(ref, () => ({ foco: () => { const h = primerHueco(ultimo.current.raiz); if (h) { ultimo.current = { ...ultimo.current, ruta: h, i: 0 }; setE(ultimo.current); } caja.current?.focus(); } }), []);
  const tecla = (ev: KeyboardEvent) => {
    if (ev.ctrlKey || ev.metaKey || ev.altKey || fijo) return;
    if (ev.key === 'Enter') { ev.preventDefault(); caja.current?.closest('form')?.requestSubmit(); return; }
    const k = TECLAS[ev.key] ?? (ev.key.length === 1 && ev.key !== ' ' ? ev.key : null); if (k) { ev.preventDefault(); da(k); }
  };
  const clic = (ev: MouseEvent) => { // the cursor goes to the nearest gap of the list that was clicked
    if (fijo) return;
    const l = (ev.target as HTMLElement).closest<HTMLElement>('[data-ruta]') ?? caja.current!.querySelector<HTMLElement>('[data-ruta]')!, ruta = JSON.parse(l.dataset.ruta!) as Ruta;
    const i = [...l.children].filter((c) => c.hasAttribute('data-i')).filter((c) => { const b = c.getBoundingClientRect(); return b.left + b.width / 2 < ev.clientX; }).length;
    ultimo.current = { raiz: ultimo.current.raiz, ruta, i: Math.min(i, lista(ultimo.current.raiz, ruta).length) }; setE(ultimo.current);
  };
  const B = (k: string, cara: ReactNode, nombre: string) => <button key={k} type="button" className="ed__k" title={nombre} onMouseDown={noFoco} onClick={() => { caja.current?.focus(); da(k); }}><Cara cara={cara} nombre={nombre} /></button>;
  return (
    <div className="ed">
      <div ref={caja} className={`ed__c${bien === null ? '' : bien ? ' ed__c--ok' : ' ed__c--ko'}`} role="textbox" tabIndex={0} aria-label={label} aria-describedby={descrito} aria-disabled={fijo || undefined} data-pad="expr" data-vars={vars.join('')} data-prim={primitiva ? '' : undefined}
        onKeyDown={tecla} onClick={clic} onFocus={() => setActivo(true)} onBlur={() => setActivo(false)} onPaste={(ev) => { ev.preventDefault(); [...ev.clipboardData.getData('text').replace(/\s/g, '')].forEach(da); }}>
        <Lista ns={e.raiz} ruta={[]} e={activo && !fijo ? e : null} ln={primitiva ? ['ln|', '|'] : ['ln(', ')']} />
      </div>
      <span className="sr-only" aria-live="polite">{activo ? texto(e.raiz) : ''}</span>
      {!fijo && <div className="ed__b" role="group" aria-label="Símbolos">
        {B('cuad', <>x<sup>2</sup></>, 'Al cuadrado')}{B('pot', <>x<sup>n</sup></>, 'Elevado a')}{B('frac', <span className="ed__fr ed__fr--k"><span>a</span><span>b</span></span>, 'Fracción')}{B('raiz', '√', 'Raíz cuadrada')}{B('exp', <>e<sup>x</sup></>, 'e elevado a')}{B('ln', primitiva ? 'ln|x|' : 'ln', 'Logaritmo neperiano')}{primitiva && B('masC', '+ C', 'Más C')}{B('borra', '⌫', 'Borrar')}
      </div>}
    </div>
  );
}

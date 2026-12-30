import { useRef, useState, type FormEvent } from 'react';
import type { Parte } from '@/data/partes';
import type { Diag, Juicio } from '@/lib/check';
import { Partes, type PartesRef } from './Partes';
import { Teclado } from './Teclado';

/** Nothing wrong so far, even if there are lines left to fill in. */
export const sinFallos = (v: Juicio) => v.bien.every((b) => !b || b.every(Boolean));

type Props = {
  partes: readonly Parte[]; diags?: Diag[]; primitiva?: boolean; principal?: number;
  /** Runs after each check. */
  alCorregir?: (v: Juicio) => void;
  /** Said after the verdict. */
  coletilla?: (v: Juicio) => string;
};
/** What was worked out on paper goes in the boxes, a line at a time or all together, and gets checked here. */
export function Comprueba({ partes, diags, primitiva, principal, alCorregir, coletilla }: Props) {
  const form = useRef<HTMLFormElement>(null), campo = useRef<PartesRef>(null);
  const [resp, setResp] = useState<{ raws: string[]; hechas: boolean[] }>({ raws: [], hechas: [] }), [ver, setVer] = useState<Juicio | null>(null), [falta, setFalta] = useState(false);
  const corrige = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!resp.hechas.some(Boolean)) { setVer(null); setFalta(true); campo.current?.foco(); return; } // nothing to check yet
    setFalta(false);
    const { juzga } = await import('@/lib/check'); // mathjs loads on the first check, not with the page
    const v = juzga(partes, resp.raws, resp.hechas, diags, { primitiva, principal });
    setVer(v); alCorregir?.(v);
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) (document.activeElement as HTMLElement | null)?.blur(); // closes the keypad, which would cover the verdict
    if (!v.ok && sinFallos(v)) campo.current?.foco(); // right so far: on to the next line
  };
  return (
    <form className="cmp" ref={form} onSubmit={corrige} onFocus={() => { void import('@/lib/check'); }} noValidate>
      <div className="cmp__r">
        <Partes ref={campo} partes={partes} label="Tu resultado" primitiva={primitiva} bien={ver?.bien} set={(raws, hechas, i) => { setResp({ raws, hechas }); setFalta(false); setVer((x) => (!x || x.ok ? null : { ...x, bien: x.bien.map((b, k) => (k === i ? null : b)) })); }} />
        <button type="submit" className="btn btn--primary">Comprobar</button>
      </div>
      <p aria-live="polite" className={`feedback ${ver ? (sinFallos(ver) ? 'is-ok' : 'is-bad') : ''}`}>
        {falta && 'Falta algo por rellenar.'}
        {ver && <>{ver.ok ? `✓ ¡Correcto!${ver.aviso ? ` ${ver.aviso}` : ''}` : `${sinFallos(ver) ? '✓' : '✕'} ${ver.mensaje}`}{coletilla?.(ver)}</>}
      </p>
      <Teclado raiz={form} fijo enviar="Comprobar" />
    </form>
  );
}

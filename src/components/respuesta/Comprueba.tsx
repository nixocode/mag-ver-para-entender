import { useRef, useState, type FormEvent } from 'react';
import type { Parte } from '@/data/partes';
import type { Diag, Juicio } from '@/lib/check';
import { Partes, type PartesRef } from './Partes';
import { Teclado } from './Teclado';

/** Nothing wrong so far, even if there are lines left to fill in. */
export const sinFallos = (v: Pick<Juicio, 'bien'>) => v.bien.every((b) => !b || b.every(Boolean));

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
  const [resp, setResp] = useState<{ raws: string[]; hechas: boolean[] }>({ raws: [], hechas: [] }), [ver, setVer] = useState<Juicio | null>(null), [falta, setFalta] = useState(false), ahora = useRef(resp);
  const mal = ver && !ver.ok && (ver.sabido || !sinFallos(ver));
  /** A line that changes loses its mark, and the verdict goes when it no longer says anything true. The explanation of a mistake stays while it is being corrected. */
  const cambia = (raws: string[], hechas: boolean[], i: number) => {
    ahora.current = { raws, hechas }; setResp(ahora.current); setFalta(false);
    setVer((x) => { if (!x || x.ok) return null; const bien = x.bien.map((b, k) => (k === i ? null : b)); return { ...x, bien, mensaje: x.bien[i] && !x.sabido && sinFallos({ bien }) ? '' : x.mensaje }; });
  };
  const corrige = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!resp.hechas.some(Boolean)) { setVer(null); setFalta(true); campo.current?.foco(); return; } // nothing to check yet
    setFalta(false);
    const { juzga } = await import('@/lib/check'); // mathjs loads on the first check, not with the page
    const { raws, hechas } = ahora.current, v = juzga(partes, raws, hechas, diags, { primitiva, principal }); // what is written now: on a slow connection it may have changed since the button was pressed
    setVer(v); alCorregir?.(v);
    if (ahora.current !== resp) return; // still writing: the focus stays where it is
    if (!matchMedia('(hover: hover) and (pointer: fine)').matches) (document.activeElement as HTMLElement | null)?.blur(); // closes the keypad, which would cover the verdict
    if (!v.ok && sinFallos(v)) campo.current?.foco(); // right so far: on to the next line
  };
  return (
    <form className="cmp" ref={form} onSubmit={corrige} onFocus={() => { void import('@/lib/check'); }} noValidate>
      <div className="cmp__r">
        <Partes ref={campo} partes={partes} label="Tu resultado" primitiva={primitiva} bien={ver?.bien} set={cambia} />
        <button type="submit" className="btn btn--primary">Comprobar</button>
      </div>
      <p aria-live="polite" className={`feedback ${mal ? 'is-bad' : ver && (ver.ok || ver.mensaje) ? 'is-ok' : ''}`}>
        {falta && 'Falta algo por rellenar.'}
        {ver && (ver.ok || ver.mensaje) && <>{ver.ok ? `✓ ¡Correcto!${ver.aviso ? ` ${ver.aviso}` : ''}` : `${mal ? '✕' : '✓'} ${ver.mensaje}`}{coletilla?.(ver)}</>}
      </p>
      <Teclado raiz={form} fijo enviar="Comprobar" />
    </form>
  );
}

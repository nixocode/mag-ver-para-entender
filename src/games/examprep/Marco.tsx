import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { dominada, marca, type Modo } from './catalogo';
import { mejores } from './progreso';

/** What to play after this: the next way of playing, or the next exercise, that is not mastered yet. */
export type Tras = { txt: string; fn: () => void } | undefined;
type Props = { id: string; titulo: string; ventana?: string; resumen: string; nivel?: 2 | 3 | 4; modos: Modo[]; children: (modo: string, otra: () => void, tras: Tras) => ReactNode };
/** A game: its card on the page and the window where it is played (full screen on phones). `ventana`: title of the window when the card's is not enough by itself.
    `#jugar-<id>` opens it, in the first way of playing that is not mastered yet. */
export default function Marco({ id, titulo, ventana = titulo, resumen, nivel = 3, modos, children }: Props) {
  const H = `h${nivel}` as 'h2' | 'h3' | 'h4', uid = useId(), d = useRef<HTMLDialogElement>(null);
  const [modo, setModo] = useState<string | null>(null), [vez, setVez] = useState(0), [m, setM] = useState<Record<string, number>>({});
  const cierra = useCallback(() => { d.current?.close(); }, []);
  useEffect(() => {
    const lee = () => setM(mejores()), hash = () => { if (location.hash === `#jugar-${id}`) setModo((modos.find((x) => x.clave && !dominada([x], mejores())) ?? modos[0]).id); };
    lee(); hash(); addEventListener('examprep', lee); addEventListener('hashchange', hash);
    return () => { removeEventListener('examprep', lee); removeEventListener('hashchange', hash); };
  }, [id]);
  useLayoutEffect(() => { if (modo !== null && !d.current?.open) d.current?.showModal(); }, [modo]); // before the game's own effects, which choose where the focus goes
  const lista = modos.length > 2, i = modos.findIndex((x) => x.id === modo), actual = modos[i];
  const pend = [...modos.slice(i + 1), ...modos.slice(0, i)].find((x) => x.clave && x.id !== 'elegir' && !dominada([x], m)); // choosing is easier than writing: it is never the next step
  const tras: Tras = pend && { txt: pend.id === 'escribir' ? 'Ahora, escribiendo' : `Siguiente: ${pend.txt}`, fn: () => setModo(pend.id) };
  return (
    <div className="ep-j" data-juego={id} id={`jugar-${id}`}>
      <H className="ep-j__t">{titulo}</H>
      <p className="ep-j__r">{resumen}</p>
      <div className={`ep-j__pie${lista ? ' ep-j__pie--lista' : ''}`}>
        {modos.map((x) => {
          const v = x.clave ? m[x.clave] : undefined, ok = x.clave !== '' && dominada([x], m);
          return <button key={x.id} type="button" className={`btn ep-j__b${ok ? ' ep-j__b--ok' : ''}`} onClick={() => setModo(x.id)}><span>{x.txt}</span><span className="sr-only">{lista ? '' : `: ${ventana}`}</span>{v !== undefined && <span className="ep-j__m"><span className="sr-only">. Récord </span>{marca(x, v)}{ok ? ' ✓' : ''}</span>}</button>;
        })}
      </div>
      <dialog ref={d} className="ep-d" aria-labelledby={`${uid}-t`} onClose={() => { setModo(null); if (location.hash === `#jugar-${id}`) history.replaceState(null, '', location.pathname + location.search); }}>
        {modo !== null && (
          <>
            <div className="ep-d__cab"><h2 id={`${uid}-t`}>{lista ? actual?.txt : ventana}</h2><button type="button" className="btn btn--ghost" onClick={cierra}>Salir</button></div>
            <Juega key={`${modo}-${vez}`}>{children(modo, () => setVez((x) => x + 1), tras)}</Juega>
          </>
        )}
      </dialog>
    </div>
  );
}
const Juega = ({ children }: { children: ReactNode }) => <>{children}</>;

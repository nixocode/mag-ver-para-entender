import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { mathHtml } from '@/lib/math';

export type Paso = { expr: string; why?: string };

/** Step-by-step resolution in the teacher's monospace format. "Siguiente paso" / "Mostrar todo"; ←/→ on the list. */
export default function StepReveal({ pasos, inicial = 1, titulo = 'Resolución paso a paso' }: { pasos: Paso[]; inicial?: number; titulo?: string }) {
  const [n, setN] = useState(Math.min(inicial, pasos.length));
  const [open, setOpen] = useState<Record<number, boolean>>({});
  const id = useId();
  const live = useRef<HTMLParagraphElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // Tell the surrounding worked example how far the reader has got (it keeps the result covered until the last step).
  useEffect(() => { root.current?.dispatchEvent(new CustomEvent('pasos', { bubbles: true, detail: { n, total: pasos.length } })); }, [n, pasos.length]);
  const go = useCallback((v: number) => setN(Math.max(1, Math.min(pasos.length, v))), [pasos.length]);
  const onKey = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(n + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(n - 1); }
  };
  return (
    <div className="step-reveal" ref={root}>
      <p className="step-reveal__h" id={`${id}-h`}>{titulo} <span className="step-reveal__count">· paso {n} de {pasos.length}</span></p>
      <div className="step-reveal__progress" aria-hidden="true"><span style={{ transform: `scaleX(${n / pasos.length})` }} /></div>
      <ol className="step-reveal__list" tabIndex={0} aria-labelledby={`${id}-h`} aria-describedby={`${id}-k`} onKeyDown={onKey}>
        {pasos.map((p, i) => (
          <li key={i} hidden={i >= n} className="step-reveal__step">
            <span className="step-reveal__n" aria-hidden="true">{i + 1}.</span>
            <div>
              <span className="step-reveal__expr" dangerouslySetInnerHTML={{ __html: mathHtml(p.expr) }} />
              {p.why && (
                <>
                  <button type="button" className="step-reveal__why-btn" aria-expanded={!!open[i]} onClick={() => setOpen((o) => ({ ...o, [i]: !o[i] }))}>¿Por qué?</button>
                  {open[i] && <p className="step-reveal__why" dangerouslySetInnerHTML={{ __html: mathHtml(p.why) }} />}
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="step-reveal__controls">
        <button type="button" className="btn" onClick={() => go(n + 1)} disabled={n >= pasos.length}>Siguiente paso</button>
        <button type="button" className="btn btn--ghost" onClick={() => go(pasos.length)} disabled={n >= pasos.length}>Mostrar todo</button>
        {n > 1 && <button type="button" className="btn btn--ghost" onClick={() => go(1)}>Reiniciar</button>}
      </div>
      <p className="sr-only" id={`${id}-k`}>Usa las flechas izquierda y derecha para avanzar o retroceder pasos.</p>
      <p className="sr-only" aria-live="polite" ref={live}>Paso {n} de {pasos.length}</p>
    </div>
  );
}

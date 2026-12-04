import { useCallback, useEffect, useRef, useState, type ComponentType } from 'react';
import type { P, PlotExtra } from './Plot';
import { retos, RETOS_KEY } from '@/config/retos';

type HostT = ComponentType<{ id: string } & PlotExtra>;

export function leerRetos(): string[] {
  try { const v = JSON.parse(localStorage.getItem(RETOS_KEY) ?? '[]'); return Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []; } catch { return []; }
}
function guardar(id: string) {
  try { const s = new Set(leerRetos()); if (s.has(id)) return; s.add(id); localStorage.setItem(RETOS_KEY, JSON.stringify([...s])); } catch { /* storage blocked */ }
  window.dispatchEvent(new CustomEvent('reto', { detail: id }));
}

/** A visual challenge: the explorable plus a live check, a hint and a "show me" button. */
export default function Reto({ id, Host }: { id: string; Host: HostT }) {
  const r = retos.find((x) => x.id === id);
  const [ok, setOk] = useState(false);
  const [antes, setAntes] = useState(false);
  const [sol, setSol] = useState<Partial<P> | undefined>(undefined);
  const visto = useRef(false);
  const mirado = useRef(false); // solved with "Ver la solución": not saved as done
  useEffect(() => setAntes(leerRetos().includes(id)), [id]);
  const onChange = useCallback((p: P) => {
    if (!r) return;
    const v = r.ok(p);
    setOk(v);
    if (v && !visto.current && !mirado.current) { visto.current = true; guardar(id); }
  }, [id]);
  if (!r) return <p className="ui">Reto «{id}» no encontrado.</p>;
  return (
    <div className="reto" data-ok={ok || undefined}>
      <p className="reto__tarea"><span className="reto__tag">Reto</span>{r.tarea}</p>
      <Host id={r.viz} initial={r.initial} onChange={onChange} controlled={sol} reto />
      <div className="reto__estado" role="status">
        <span className="reto__icon" aria-hidden="true">{ok ? '✓' : ''}</span>
        <span>{ok ? <><strong>¡Conseguido!</strong> {r.logro}</> : <>Aún no. Mueve el gráfico hasta cumplir el reto{antes ? ' (ya lo conseguiste otra vez)' : ''}.</>}</span>
      </div>
      <div className="reto__acciones">
        <details className="reto__pista"><summary>Pista</summary><p>{r.pista}</p></details>
        {!ok && <button type="button" className="btn btn--ghost" onClick={() => { mirado.current = true; setSol({ ...r.sol, _n: Date.now() }); }}>Ver la solución</button>}
      </div>
    </div>
  );
}

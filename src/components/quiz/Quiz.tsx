import { useEffect, useMemo, useRef, useState } from 'react';
import type { RespuestaT } from '@/content/schemas';
import type { comprobar as Comprobar } from '@/lib/check';
import { mathHtml } from '@/lib/math';
import { link } from '@/lib/link';

export type QuizQ = {
  id: string; tema: number; enunciado: string; respuesta: RespuestaT; diagnosticos: { valor: number | string; mensaje: string }[];
  resultado: string; leccionHref: string; leccionTitulo: string; primitiva?: boolean; examen?: boolean;
};
type Props = { preguntas: QuizQ[]; modo: 'examen' | 'auto'; minutos?: number; n?: number; formularioHref?: string };
const H = (s: string) => ({ __html: mathHtml(s) });
const pad = (n: number) => String(n).padStart(2, '0');

/** Draw n questions: one per tema first (preferring exam-flagged ones), then fill at random. */
function sortear(pool: QuizQ[], n: number): QuizQ[] {
  const rnd = <T,>(a: T[]) => a.map((v) => [Math.random(), v] as const).sort((x, y) => x[0] - y[0]).map((x) => x[1]);
  const out: QuizQ[] = [];
  const temas = [...new Set(pool.map((q) => q.tema))].sort();
  for (const t of temas) {
    const de = rnd(pool.filter((q) => q.tema === t));
    const pick = de.find((q) => q.examen) ?? de[0];
    if (pick && out.length < n) out.push(pick);
  }
  for (const q of rnd(pool)) { if (out.length >= n) break; if (!out.includes(q)) out.push(q); }
  return out.sort((a, b) => a.tema - b.tema);
}

function placeholder(r: RespuestaT) {
  return r.tipo === 'numero' ? `número${r.unidades ? ` (${r.unidades})` : ''}` : r.tipo === 'expresion' ? 'expresión, p. ej. 3x^2 - 1' : r.tipo === 'intervalo' ? 'p. ej. (-inf,3] U (5,inf)' : r.tipo === 'conjunto' ? 'valores separados por ;' : r.tipo === 'matriz' ? 'una fila por línea: 1 2' : '';
}

export default function Quiz({ preguntas, modo, minutos, n, formularioHref }: Props) {
  const [fase, setFase] = useState<'inicio' | 'en-curso' | 'fin'>(modo === 'auto' ? 'en-curso' : 'inicio');
  const [qs, setQs] = useState<QuizQ[]>(modo === 'auto' ? preguntas.slice(0, n ?? 8) : []);
  const [resp, setResp] = useState<Record<string, string>>({});
  const [restante, setRestante] = useState((minutos ?? 0) * 60);
  const [pausa, setPausa] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (fase !== 'en-curso' || !minutos || pausa) return;
    const id = setInterval(() => setRestante((s) => { if (s <= 1) { clearInterval(id); setFase('fin'); return 0; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [fase, minutos, pausa]);

  const empezar = () => { setQs(sortear(preguntas, n ?? 10)); setResp({}); setRestante((minutos ?? 0) * 60); setPausa(false); setFase('en-curso'); };
  const terminar = () => { setFase('fin'); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };

  // The answer checker (mathjs) is heavy: load it only once a quiz is running, and grade only at the end,
  // so typing never re-parses every answer.
  const [check, setCheck] = useState<typeof Comprobar | null>(null);
  useEffect(() => { if (fase !== 'inicio' && !check) import('@/lib/check').then((m) => setCheck(() => m.comprobar)); }, [fase, check]);
  const corr = useMemo(() => qs.map((q) => {
    if (fase !== 'fin') return { ok: false, mensaje: '' };
    const raw = resp[q.id] ?? '';
    if (!raw.trim()) return { ok: false, mensaje: 'Sin responder.' };
    if (!check) return { ok: false, mensaje: 'Corrigiendo…' };
    return check(raw, q.respuesta, q.diagnosticos, { primitiva: q.primitiva });
  }), [qs, resp, fase, check]);
  const aciertos = corr.filter((c) => c.ok).length;

  if (fase === 'inicio') return (
    <div className="quiz quiz--inicio">
      <p>{n ?? 10} preguntas de todos los temas{minutos ? `, ${minutos} minutos` : ''}. Sin pistas, con el formulario a mano, como en el examen. La corrección llega al final.</p>
      <button className="btn btn--primary" onClick={empezar}>Empezar simulacro</button>
    </div>
  );

  const temas = [...new Set(qs.map((q) => q.tema))].sort();
  return (
    <div className="quiz" ref={top}>
      {fase === 'en-curso' && minutos ? (
        <div className="quiz__bar ui" role="timer" aria-live="off">
          <span className={restante < 300 ? 'quiz__time quiz__time--low' : 'quiz__time'}>{pad(Math.floor(restante / 60))}:{pad(restante % 60)}</span>
          <button className="btn btn--ghost" onClick={() => setPausa((v) => !v)} aria-pressed={pausa}>{pausa ? 'Reanudar' : 'Pausar'}</button>
          {formularioHref && <a className="btn btn--ghost" href={link(formularioHref)} target="_blank" rel="noopener">Formulario<span className="sr-only"> (pestaña nueva)</span></a>}
          <span className="quiz__count">{Object.values(resp).filter((v) => v.trim()).length}/{qs.length} respondidas</span>
        </div>
      ) : null}
      {fase === 'fin' && (
        <section className="quiz__score" aria-live="polite">
          <p className="quiz__big">{aciertos}/{qs.length}</p>
          <p>{modo === 'examen' ? 'Resultado del simulacro.' : 'Resultado de la autoevaluación.'} {aciertos === qs.length ? '¡Todo correcto!' : 'Revisa abajo cada fallo: el diagnóstico, la solución y la lección.'}</p>
          {modo === 'examen' && <table className="quiz__tabla"><caption className="sr-only">Aciertos por tema</caption><thead><tr><th>Tema</th><th>Aciertos</th></tr></thead><tbody>{temas.map((t) => { const idx = qs.map((q, i) => [q, i] as const).filter(([q]) => q.tema === t); return <tr key={t}><td>Tema {t}</td><td>{idx.filter(([, i]) => corr[i].ok).length}/{idx.length}</td></tr>; })}</tbody></table>}
          {modo === 'auto' && aciertos < qs.length && <p><strong>Repasa:</strong> {[...new Map(qs.filter((_, i) => !corr[i].ok).map((q) => [q.leccionHref, q.leccionTitulo])).entries()].map(([h, t], i) => <span key={h}>{i ? ', ' : ''}<a href={link(h)}>{t}</a></span>)}</p>}
          <div className="quiz__acc">{modo === 'examen' && <button className="btn btn--primary" onClick={empezar}>Otro simulacro</button>}{modo === 'auto' && <button className="btn" onClick={() => { setResp({}); setFase('en-curso'); }}>Volver a intentarlo</button>}</div>
        </section>
      )}
      <ol className="quiz__lista">
        {qs.map((q, i) => {
          const r = q.respuesta; const c = corr[i];
          const id = `q-${q.id.replace(/\W/g, '-')}`;
          return (
            <li key={q.id} className={`quiz__q${fase === 'fin' ? (c.ok ? ' is-ok' : ' is-ko') : ''}`}>
              <p className="eyebrow">Tema {q.tema} · {q.id}</p>
              <div className="quiz__enun" id={`${id}-e`} dangerouslySetInnerHTML={H(q.enunciado)} />
              {r.tipo === 'opcion' ? (
                <fieldset disabled={fase === 'fin'}><legend className="sr-only">Elige una opción</legend>
                  {r.opciones.map((o, j) => <label key={j} className="quiz__op"><input type="radio" name={id} value={j} checked={resp[q.id] === String(j)} onChange={() => setResp((s) => ({ ...s, [q.id]: String(j) }))} /> <span dangerouslySetInnerHTML={H(o)} /></label>)}
                </fieldset>
              ) : r.tipo === 'matriz' ? (
                <textarea aria-describedby={`${id}-e`} aria-label={`Respuesta a ${q.id}`} rows={3} disabled={fase === 'fin'} placeholder={placeholder(r)} value={resp[q.id] ?? ''} onChange={(ev) => setResp((s) => ({ ...s, [q.id]: ev.target.value }))} />
              ) : (
                <input aria-describedby={`${id}-e`} aria-label={`Respuesta a ${q.id}`} disabled={fase === 'fin'} placeholder={placeholder(r)} value={resp[q.id] ?? ''} onChange={(ev) => setResp((s) => ({ ...s, [q.id]: ev.target.value }))} />
              )}
              {fase === 'fin' && (
                <div className="quiz__fb">
                  <p><strong>{c.ok ? '✓ Correcto.' : '✗ No es correcto.'}</strong> {!c.ok && c.mensaje}</p>
                  {!c.ok && <p><span className="ui">Resultado:</span> <span dangerouslySetInnerHTML={H(q.resultado)} /></p>}
                  <p className="ui"><a href={link(`/ejercicios/${q.id}/`)}>Resolución paso a paso</a> · <a href={link(q.leccionHref)}>Lección: {q.leccionTitulo}</a></p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {fase === 'en-curso' && <button className="btn btn--primary" onClick={terminar}>{modo === 'examen' ? 'Entregar y corregir' : 'Corregir'}</button>}
    </div>
  );
}

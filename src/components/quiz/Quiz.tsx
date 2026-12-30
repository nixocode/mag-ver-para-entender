import { useEffect, useMemo, useRef, useState } from 'react';
import type { RespuestaT } from '@/content/schemas';
import { partes } from '@/data/partes';
import type { juzga as Juzga, Juicio } from '@/lib/check';
import { mathHtml } from '@/lib/math';
import { Partes } from '../respuesta/Partes';
import { Teclado } from '../respuesta/Teclado';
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

export default function Quiz({ preguntas, modo, minutos, n, formularioHref }: Props) {
  const [fase, setFase] = useState<'inicio' | 'en-curso' | 'fin'>(modo === 'auto' ? 'en-curso' : 'inicio');
  const [qs, setQs] = useState<QuizQ[]>(modo === 'auto' ? preguntas.slice(0, n ?? 8) : []);
  const [resp, setResp] = useState<Record<string, { raws: string[]; hechas: boolean[] }>>({});
  const [vez, setVez] = useState(0); // a new attempt starts with empty answers
  const [restante, setRestante] = useState((minutos ?? 0) * 60);
  const [pausa, setPausa] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (fase !== 'en-curso' || !minutos || pausa) return;
    const id = setInterval(() => setRestante((s) => { if (s <= 1) { clearInterval(id); setFase('fin'); return 0; } return s - 1; }), 1000);
    return () => clearInterval(id);
  }, [fase, minutos, pausa]);

  const empezar = () => { setQs(sortear(preguntas, n ?? 10)); setResp({}); setVez((v) => v + 1); setRestante((minutos ?? 0) * 60); setPausa(false); setFase('en-curso'); };
  const terminar = () => { setFase('fin'); requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })); };

  // The answer checker (mathjs) is heavy: load it only once a quiz is running, and grade only at the end,
  // so typing never re-parses every answer.
  const [check, setCheck] = useState<typeof Juzga | null>(null);
  useEffect(() => { if (fase !== 'inicio' && !check) import('@/lib/check').then((m) => setCheck(() => m.juzga)); }, [fase, check]);
  const corr = useMemo(() => qs.map((q): Juicio => {
    const r = resp[q.id], nada = (mensaje: string): Juicio => ({ ok: false, falta: partes[q.id].length, bien: [], mensaje });
    if (fase !== 'fin') return nada('');
    if (!r?.raws.some((x) => /[^|\s]/.test(x))) return nada('✗ Sin responder.');
    return check ? check(partes[q.id], r.raws, r.hechas, q.diagnosticos, { primitiva: q.primitiva, principal: q.respuesta.tipo === 'numero' ? q.respuesta.valor : undefined }) : nada('Corrigiendo…');
  }), [qs, resp, fase, check]);
  const aciertos = corr.filter((c) => c.ok).length;

  if (fase === 'inicio') return (
    <div className="quiz quiz--inicio">
      <p>{n ?? 10} preguntas distintas cada vez, al menos una de cada tema{minutos ? `, en ${minutos} minutos` : ''}. Sin pistas. La corrección llega al final.</p>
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
          <span className="quiz__count">{Object.values(resp).filter((v) => v.hechas.every(Boolean)).length}/{qs.length} respondidas</span>
        </div>
      ) : null}
      {fase === 'fin' && (
        <section className="quiz__score" aria-live="polite">
          <p className="quiz__big">{aciertos}/{qs.length}</p>
          <p>{modo === 'examen' ? 'Resultado del simulacro.' : 'Resultado de la autoevaluación.'} {aciertos === qs.length ? '¡Todo correcto!' : 'Revisa abajo cada fallo: el diagnóstico, la solución y la lección.'}</p>
          {modo === 'examen' && <table className="quiz__tabla"><caption className="sr-only">Aciertos por tema</caption><thead><tr><th>Tema</th><th>Aciertos</th></tr></thead><tbody>{temas.map((t) => { const idx = qs.map((q, i) => [q, i] as const).filter(([q]) => q.tema === t); return <tr key={t}><td>Tema {t}</td><td>{idx.filter(([, i]) => corr[i].ok).length}/{idx.length}</td></tr>; })}</tbody></table>}
          {modo === 'auto' && aciertos < qs.length && <p><strong>Repasa:</strong> {[...new Map(qs.filter((_, i) => !corr[i].ok).map((q) => [q.leccionHref, q.leccionTitulo])).entries()].map(([h, t], i) => <span key={h}>{i ? ', ' : ''}<a href={link(h)}>{t}</a></span>)}</p>}
          <div className="quiz__acc">{modo === 'examen' && <button className="btn btn--primary" onClick={empezar}>Otro simulacro</button>}{modo === 'auto' && <button className="btn" onClick={() => { setResp({}); setVez((v) => v + 1); setFase('en-curso'); }}>Volver a intentarlo</button>}</div>
        </section>
      )}
      <ol className="quiz__lista">
        {qs.map((q, i) => {
          const c = corr[i];
          const id = `q-${q.id.replace(/\W/g, '-')}`;
          return (
            <li key={q.id} className={`quiz__q${fase === 'fin' ? (c.ok ? ' is-ok' : ' is-ko') : ''}`}>
              <p className="eyebrow">Tema {q.tema} · {q.id}</p>
              <div className="quiz__enun" id={`${id}-e`} dangerouslySetInnerHTML={H(q.enunciado)} />
              <Partes key={vez} partes={partes[q.id]} label={`Respuesta a ${q.id}`} descrito={`${id}-e`} primitiva={q.primitiva} fijo={fase === 'fin'} bien={c.bien} set={(raws, hechas) => setResp((x) => ({ ...x, [q.id]: { raws, hechas } }))} />
              {fase === 'fin' && (
                <div className="quiz__fb">
                  <p>{c.bien.length ? <><strong>{c.ok ? '✓ Correcto.' : c.bien.some((b) => b?.includes(false)) ? '✗ No es correcto.' : '✗ Sin terminar.'}</strong> {c.ok ? c.aviso : c.mensaje}</> : <strong>{c.mensaje}</strong>}</p>
                  {!c.ok && <p><span className="ui">Resultado:</span> <span dangerouslySetInnerHTML={H(q.resultado)} /></p>}
                  <p className="ui"><a href={link(`/ejercicios/${q.id}/`)}>Resolución paso a paso</a> · <a href={link(q.leccionHref)}>Lección: {q.leccionTitulo}</a></p>
                </div>
              )}
            </li>
          );
        })}
      </ol>
      {fase === 'en-curso' && <Teclado raiz={top} fijo />}
      {fase === 'en-curso' && <button className="btn btn--primary" onClick={terminar}>{modo === 'examen' ? 'Entregar y corregir' : 'Corregir'}</button>}
    </div>
  );
}

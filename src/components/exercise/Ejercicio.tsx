import { useEffect, useId, useState } from 'react';
import type { EjercicioT } from '@/content/schemas';
import { partes } from '@/data/partes';
import type { Juicio } from '@/lib/check';
import { mathHtml } from '@/lib/math';
import { leer, guardar, type Registro } from '@/lib/progress';
import { promptSocratico } from '@/lib/prompt';
import StepReveal from '../method/StepReveal';
import { Comprueba, sinFallos } from '../respuesta/Comprueba';
import AIPromptButton from './AIPromptButton';

const NIVEL: Record<EjercicioT['nivel'], string> = { basico: 'Básico', intermedio: 'Intermedio', avanzado: 'Avanzado', examen: 'Tipo examen' };
const H = (s: string) => ({ __html: mathHtml(s) });

/** The pen-and-paper study loop (§5.5): paper first → 3 hints → check → solution → otra vía → AI prompt. */
export default function Ejercicio({ e }: { e: EjercicioT }) {
  const uid = useId();
  const [reg, setReg] = useState<Registro>({ estado: 'sin-empezar', pistasUsadas: 0, intentos: 0, ts: 0 });
  const [papel, setPapel] = useState(false);
  const [solucion, setSolucion] = useState(false);
  const [via, setVia] = useState(0);
  useEffect(() => { const r = leer(e.id); setReg(r); if (r.estado !== 'sin-empezar') setPapel(true); }, [e.id]);
  const update = (p: Partial<Registro>) => setReg((r) => { const n = { ...r, ...p }; guardar(e.id, n); return n; });

  const pista = () => { setPapel(true); update({ pistasUsadas: Math.min(3, reg.pistasUsadas + 1), estado: reg.estado === 'sin-empezar' ? 'en-papel' : reg.estado }); };
  const corregido = (v: Juicio) => { // right so far is not an attempt yet
    if (v.ok || !sinFallos(v)) update({ intentos: reg.intentos + 1, estado: v.ok ? (reg.pistasUsadas === 0 ? 'resuelto-sin-pistas' : 'comprobado') : reg.estado === 'sin-empezar' ? 'en-papel' : reg.estado });
  };

  return (
    <article className="ejercicio cuadricula" aria-labelledby={`${uid}-h`}>
      <header className="ejercicio__head">
        <p className="eyebrow">Ejercicio {e.id} · {NIVEL[e.nivel]}{e.propuesto ? ' · Propuesto' : ''}</p>
        <h3 id={`${uid}-h`} className="sr-only">Ejercicio {e.id}</h3>
        {reg.estado === 'resuelto-sin-pistas' && <span className="chip chip--good">✓ Resuelto sin pistas</span>}
        {reg.estado === 'comprobado' && <span className="chip">✓ Comprobado</span>}
      </header>
      {e.contexto && <p className="ejercicio__ctx ui">{e.contexto.empresa} · {e.contexto.sector} · caso ilustrativo</p>}
      <p className="ejercicio__enunciado" dangerouslySetInnerHTML={H(e.enunciado)} />

      {!papel ? (
        <div className="ejercicio__gate">
          <p><span aria-hidden="true">📝</span> <strong>Primero en papel</strong>, como en el examen.</p>
          <div className="row">
            <button type="button" className="btn btn--primary" onClick={() => { setPapel(true); update({ estado: reg.estado === 'sin-empezar' ? 'en-papel' : reg.estado }); }}>Ya lo tengo en papel</button>
            <button type="button" className="btn" onClick={pista}>Necesito una pista</button>
          </div>
        </div>
      ) : (
        <>
          <section className="ejercicio__pistas" aria-label="Pistas">
            <ol>
              {e.pistas.slice(0, reg.pistasUsadas).map((p, i) => (
                <li key={i} className="pista"><p className="pista__t">Pista {i + 1} · {p.titulo}</p><p dangerouslySetInnerHTML={H(p.texto)} /></li>
              ))}
            </ol>
            {reg.pistasUsadas < 3 && <button type="button" className="btn btn--ghost" onClick={pista}>Pista {reg.pistasUsadas + 1} · {e.pistas[reg.pistasUsadas].titulo}</button>}
          </section>

          <div className="ejercicio__check">
            <p className="ui ejercicio__pide"><strong>Comprobar resultado</strong></p>
            <Comprueba partes={partes[e.id]} diags={e.diagnosticos} primitiva={e.tema === 6 && /∫/.test(e.enunciado)} principal={e.respuesta.tipo === 'numero' ? e.respuesta.valor : undefined}
              alCorregir={corregido} coletilla={(v) => (reg.pistasUsadas < 3 && !sinFallos(v) ? ' ¿Quieres la siguiente pista?' : '')} />
          </div>

          <div className="row">
            <button type="button" className="btn" aria-expanded={solucion} onClick={() => setSolucion((s) => !s)}>{solucion ? 'Ocultar resolución' : 'Ver resolución paso a paso'}</button>
          </div>
          {solucion && (
            <section className="ejercicio__sol" aria-label="Resolución">
              <p><strong>Planteamiento.</strong> <span dangerouslySetInnerHTML={H(e.planteamiento)} /></p>
              {e.otrasVias.length > 0 && (
                <div role="tablist" aria-label="Vías de resolución" className="vias">
                  {['Resolución', ...e.otrasVias.map((o) => `Otra vía · ${o.titulo}`)].map((t, i) => (
                    <button key={i} role="tab" type="button" aria-selected={via === i} className="tabs__tab" onClick={() => setVia(i)}>{t}</button>
                  ))}
                </div>
              )}
              <StepReveal key={via} pasos={via === 0 ? e.pasos : e.otrasVias[via - 1].pasos} titulo={via === 0 ? 'Resolución paso a paso' : `Otra vía · ${e.otrasVias[via - 1].titulo}`} />
              <div className="resultado-mini"><p className="resultado-mini__l">Resultado</p><p dangerouslySetInnerHTML={H(e.resultado)} /></div>
              {e.interpretacion && <p><strong>Interpretación económica.</strong> <span dangerouslySetInnerHTML={H(e.interpretacion)} /></p>}
            </section>
          )}
          <AIPromptButton getPrompt={() => promptSocratico({ tema: e.tema, leccion: e.leccion, enunciado: e.enunciado, pistasUsadas: e.pistas.slice(0, reg.pistasUsadas).map((p) => p.texto) })} />
        </>
      )}
      <footer className="ejercicio__ref ui">
        {e.referencias.haeussler && <span>Haeussler {e.referencias.haeussler}</span>}
        {e.referencias.clase && <span>Clase: {e.referencias.clase}</span>}
        <span>≈ {e.minutos} min</span>
      </footer>
    </article>
  );
}

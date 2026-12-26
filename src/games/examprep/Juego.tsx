import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { juegosEP, partida, DOMINADO, type Ronda } from './gen';
import { anota, mejores } from './progreso';
import { Mates } from './Mates';
import { link } from '@/lib/link';

type Estado = { rondas: Ronda[]; i: number; elegida: number | null; aciertos: boolean[]; repaso: boolean };
const LETRAS = ['1', '2', '3', '4'];

/** One Exam prep game: 8 questions, four options, and the worked steps after each answer.
    `id` is a game id, or "mezcla" (one question per tema) or "diagnostico" (one per Tema 1 block). */
export default function Juego({ id, titulo, resumen, nivel = 3 }: { id: string; titulo?: string; resumen?: string; nivel?: 2 | 3 | 4 }) {
  const cfg = juegosEP.find((j) => j.id === id), nombre = titulo ?? cfg?.titulo ?? '', H = `h${nivel}` as 'h2' | 'h3' | 'h4', varios = id === 'mezcla' || id === 'diagnostico';
  const [e, setE] = useState<Estado | null>(null);
  const [mejor, setMejor] = useState<number | null>(null);
  const [nuevo, setNuevo] = useState(false);
  const caja = useRef<HTMLDivElement>(null), sig = useRef<HTMLButtonElement>(null), foco = useRef<HTMLDivElement>(null);
  useEffect(() => { setMejor(mejores()[id] ?? null); }, []);

  const fin = e !== null && e.i >= e.rondas.length, hecho = e !== null && e.elegida !== null, bien = e?.aciertos.filter(Boolean).length ?? 0;
  useEffect(() => { // after a start, an answer or the end, the keyboard stays inside the game
    if (!e) return;
    if (hecho) sig.current?.focus({ preventScroll: true }); else foco.current?.focus({ preventScroll: true });
    if (!hecho) { const t = caja.current?.getBoundingClientRect().top ?? 0; if (t < 70 || t > innerHeight * 0.5) caja.current?.scrollIntoView({ block: 'start' }); }
    else if ((sig.current?.getBoundingClientRect().bottom ?? 0) > innerHeight) sig.current?.scrollIntoView({ block: 'end' });
  }, [e?.i, e?.elegida, e?.rondas]);

  const empezar = (rondas = partida(id, Math.random), repaso = false) => { setNuevo(false); setE({ rondas, i: 0, elegida: null, aciertos: [], repaso }); };
  const elegir = (k: number) => { if (!e || fin || hecho || k >= e.rondas[e.i].q.opciones.length) return; setE({ ...e, elegida: k, aciertos: [...e.aciertos, k === e.rondas[e.i].q.ok] }); };
  const siguiente = () => {
    if (!e || !hecho) return;
    if (e.i + 1 >= e.rondas.length && !e.repaso) { setNuevo(anota(id, bien)); setMejor(Math.max(mejor ?? 0, bien)); }
    setE({ ...e, i: e.i + 1, elegida: null });
  };
  const tecla = (ev: KeyboardEvent) => { if (ev.metaKey || ev.ctrlKey || ev.altKey || !e || fin || hecho) return; const k = LETRAS.indexOf(ev.key); if (k >= 0) { ev.preventDefault(); elegir(k); } };

  if (!e) return (
    <div className="ep-j" data-juego={id}>
      <H className="ep-j__t">{nombre}</H>
      <p className="ep-j__r">{resumen ?? cfg?.resumen}</p>
      <div className="ep-j__pie">
        <button type="button" className="btn btn--primary" onClick={() => empezar()} aria-label={`Jugar a ${nombre}`}>Jugar</button>
        <span className={`ep-j__m ui${mejor !== null && mejor >= DOMINADO ? ' ep-j__m--ok' : ''}`}>{mejor === null ? '8 preguntas' : `Récord ${mejor}/8${mejor >= DOMINADO ? ' ✓' : ''}`}</span>
      </div>
    </div>
  );

  const fallos = e.rondas.filter((_, k) => e.aciertos[k] === false), q = fin ? null : e.rondas[e.i].q;
  return (
    <div className="ep-j ep-j--on" data-juego={id} ref={caja} onKeyDown={tecla}>
      <div className="ep-j__cab">
        <H className="ep-j__t">{nombre}{e.repaso && <span className="ep-j__rep ui"> · tus fallos</span>}</H>
        <button type="button" className="btn btn--ghost" onClick={() => setE(null)}>Salir</button>
      </div>
      <div className="ep-celdas" role="img" aria-label={fin ? `${bien} aciertos de ${e.rondas.length}` : `Pregunta ${e.i + 1} de ${e.rondas.length}, ${bien} aciertos`}>
        {e.rondas.map((_, k) => <span key={k} className={`ep-celda${e.aciertos[k] === true ? ' ep-celda--ok' : e.aciertos[k] === false ? ' ep-celda--ko' : k === e.i ? ' ep-celda--ya' : ''}`}>{e.aciertos[k] === true ? '✓' : e.aciertos[k] === false ? '✗' : ''}</span>)}
      </div>
      {q ? (
        <>
          <p className="ep-regla"><Mates s={q.regla} /></p>
          <div className="ep-q" ref={foco} tabIndex={-1} role="group" aria-label={`Pregunta ${e.i + 1}`}>
            {varios && <span className="ep-q__de ui">Tema {e.rondas[e.i].juego.tema} · {e.rondas[e.i].juego.titulo}</span>}
            <p className={`ep-q__e${q.texto ? ' ep-q__e--texto' : ''}`}><Mates s={q.enunciado} /></p>
            <p className="ep-q__p"><Mates s={q.pregunta} /></p>
          </div>
          <div className="ep-ops" role="group" aria-label="Opciones">
            {q.opciones.map((o, k) => (
              <button key={`${e.i}-${k}`} type="button" className={`ep-op${hecho ? (k === q.ok ? ' ep-op--ok' : k === e.elegida ? ' ep-op--ko' : ' ep-op--no') : ''}`} aria-disabled={hecho || undefined} onClick={() => elegir(k)}>
                <span className="ep-op__k ui" aria-hidden="true">{k + 1}</span><span className="ep-op__t"><Mates s={o} /></span>
                {hecho && k === q.ok && <span className="sr-only"> (correcta)</span>}{hecho && k === e.elegida && k !== q.ok && <span className="sr-only"> (tu respuesta, incorrecta)</span>}
              </button>
            ))}
          </div>
          <div aria-live="polite">
            {hecho && (
              <div className={`ep-fb ${e.elegida === q.ok ? 'ep-fb--ok' : 'ep-fb--ko'}`}>
                <p className="ep-fb__v">{e.elegida === q.ok ? 'Correcto' : <>Era <Mates s={q.opciones[q.ok]} /></>}</p>
                <ol className="ep-fb__p">{q.pasos.map((p, k) => <li key={k}><Mates s={p} /></li>)}</ol>
              </div>
            )}
          </div>
          {hecho && <button ref={sig} type="button" className="btn btn--primary ep-j__sig" onClick={siguiente}>{e.i + 1 < e.rondas.length ? 'Siguiente →' : 'Ver resultado'}</button>}
        </>
      ) : (
        <div className="ep-fin" ref={foco} tabIndex={-1} role="group" aria-label="Resultado">
          <p className="ep-fin__n">{bien}<small>/{e.rondas.length}</small></p>
          {nuevo && !e.repaso && <p className="ep-fin__r ui">Nuevo récord</p>}
          {fallos.length === 0 ? <p>Sin fallos.</p> : (
            <>
              <p>{id === 'diagnostico' ? 'Empieza por estos bloques:' : 'Lo que has fallado:'}</p>
              <ul className="ep-fin__l">{fallos.map((f, k) => <li key={k}>{varios && <><a href={id === 'diagnostico' ? `#${f.juego.id}` : link(`/exam-prep/${f.juego.tema}/#${f.juego.id}`)}>{id === 'diagnostico' ? f.juego.titulo : `Tema ${f.juego.tema} · ${f.juego.titulo}`}</a>: </>}<Mates s={f.q.enunciado.replace('\n', ' ; ')} /> · <Mates s={f.q.pregunta} /> → <strong><Mates s={f.q.opciones[f.q.ok]} /></strong></li>)}</ul>
            </>
          )}
          <div className="ep-fin__b">
            {fallos.length > 0 && <button type="button" className="btn btn--primary" onClick={() => empezar(fallos, true)}>Repetir los fallos</button>}
            <button type="button" className={`btn${fallos.length ? '' : ' btn--primary'}`} onClick={() => empezar()}>Jugar otra vez</button>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Intervalo, textoDe, tramoVacio, type Tramo } from '@/components/respuesta/Intervalo';
import { Teclado } from '@/components/respuesta/Teclado';
import { link } from '@/lib/link';
import { modosQuiz } from './catalogo';
import { escritura, juegosEP, partida, type Escritura, type Ronda } from './gen';
import { corrige, mismoIntervalo, valoresDe } from './huecos';
import Marco, { type Tras } from './Marco';
import { Mates } from './Mates';
import { Aviso, Celdas, Cuerpo, Fin, Pie, Sigue, Texto, useCasillas } from './piezas';
import { anota } from './progreso';

const TECLAS = ['1', '2', '3', '4'];
type Lado = { r: Ronda; varios: boolean; cab: React.ReactNode; ultima: boolean; marca: (ok: boolean) => void; sigue: () => void };

function Enunciado({ r: { juego, q }, varios }: { r: Ronda; varios: boolean }) {
  return (
    <>
      <p className="ep-regla"><Mates s={q.regla} /></p>
      <div className="ep-q">
        {varios && <span className="ep-q__de ui">Tema {juego.tema} · {juego.titulo}</span>}
        <Texto s={q.enunciado} texto={q.texto} />
        <p className="ep-q__p"><Mates s={q.pregunta} /></p>
      </div>
    </>
  );
}
const Pasos = ({ ok, r: { q } }: { ok: boolean; r: Ronda }) => (
  <Aviso ok={ok} titulo={ok ? 'Correcto' : <>Era <Mates s={q.opciones[q.ok]} /></>}><ol className="ep-fb__p">{q.pasos.map((p, k) => <li key={k}><Mates s={p} /></li>)}</ol></Aviso>
);
const sig = (ultima: boolean) => (ultima ? 'Ver resultado' : 'Siguiente →');

function Elige({ r, varios, cab, ultima, marca, sigue }: Lado) {
  const { q } = r, [e, setE] = useState<number | null>(null), hecho = e !== null;
  const elegir = (k: number) => { if (hecho || k >= q.opciones.length) return; setE(k); marca(k === q.ok); };
  const tecla = (ev: KeyboardEvent) => { if (ev.metaKey || ev.ctrlKey || ev.altKey) return; const k = TECLAS.indexOf(ev.key); if (k >= 0) { ev.preventDefault(); elegir(k); } };
  return (
    <div className="ep-form" onKeyDown={tecla}>
      <Cuerpo clave={0}>
        {cab}<Enunciado r={r} varios={varios} />
        <div className="ep-ops" role="group" aria-label="Opciones">
          {q.opciones.map((o, k) => (
            <button key={k} type="button" className={`ep-op${hecho ? (k === q.ok ? ' ep-op--ok' : k === e ? ' ep-op--ko' : ' ep-op--no') : ''}`} aria-disabled={hecho || undefined} onClick={() => elegir(k)}>
              <span className="ep-op__k ui" aria-hidden="true">{k + 1}</span><span className="ep-op__t"><Mates s={o} /></span>
              {hecho && k === q.ok && <span className="sr-only"> (correcta)</span>}{hecho && k === e && k !== q.ok && <span className="sr-only"> (tu respuesta, incorrecta)</span>}
            </button>
          ))}
        </div>
        <div aria-live="polite">{hecho && <Pasos ok={e === q.ok} r={r} />}</div>
      </Cuerpo>
      {hecho && <Pie><Sigue onClick={sigue}>{sig(ultima)}</Sigue></Pie>}
    </div>
  );
}

function Escribe({ r, varios, cab, ultima, marca, sigue, e }: Lado & { e: Escritura }) {
  const caja = useRef<HTMLFormElement>(null), inf = e.t === 'intervalo' || e.inf;
  const c = useCasillas(e.t === 'huecos' ? valoresDe(e.s).length : 0, caja, inf), [ts, setTs] = useState<Tramo[]>([tramoVacio]);
  const [res, setRes] = useState<{ ok: boolean; casillas: boolean[] } | null>(null);
  const da = (x: { ok: boolean; casillas: boolean[] }) => { setRes(x); marca(x.ok); };
  const envia = c.envia((v) => {
    if (res) return;
    if (e.t === 'huecos') return da(corrige(e.s, v));
    const s = textoDe(ts); if (s) da({ ok: mismoIntervalo(s, e.s), casillas: [] }); else [...(caja.current?.querySelectorAll<HTMLInputElement>('.itv input') ?? [])].find((x) => !/[\d∞]/.test(x.value))?.focus();
  });
  return (
    <form className="ep-form" ref={caja} onSubmit={envia} noValidate>
      <Cuerpo clave={0}>
        {cab}<Enunciado r={r} varios={varios} />
        <div className="ep-resp" role="group" aria-label="Tu respuesta">
          {e.t === 'huecos' ? <Mates s={e.s} hueco={c.hueco(res !== null, res?.casillas)} /> : <Intervalo ts={ts} set={setTs} fijo={res !== null} bien={res ? res.ok : null} />}
        </div>
        <div aria-live="polite">{res && <Pasos ok={res.ok} r={r} />}</div>
      </Cuerpo>
      <Pie>{res ? <Sigue onClick={sigue}>{sig(ultima)}</Sigue> : <Teclado raiz={caja} inf={inf} enviar="Comprobar" />}</Pie>
    </form>
  );
}

function Partida({ id, escribir, tras }: { id: string; escribir: boolean; tras: Tras }) {
  const varios = id === 'mezcla' || id === 'diagnostico', clave = escribir ? `${id}:e` : id;
  const [e, setE] = useState(() => ({ rondas: partida(id, Math.random, escribir), i: 0, repaso: false, n: 0 })), [ac, setAc] = useState<boolean[]>([]), [nuevo, setNuevo] = useState(false);
  const bien = ac.filter(Boolean).length, r = e.rondas[e.i], esc = useMemo(() => (r && escribir ? escritura(r) : null), [r]);
  const empezar = (rondas = partida(id, Math.random, escribir), repaso = false) => { setAc([]); setNuevo(false); setE({ rondas, i: 0, repaso, n: e.n + 1 }); };
  if (r) {
    const lado: Lado = {
      r, varios, ultima: e.i + 1 === e.rondas.length, marca: (ok) => setAc((a) => [...a, ok]),
      sigue: () => { if (e.i + 1 === e.rondas.length && !e.repaso) setNuevo(anota(clave, bien)); setE({ ...e, i: e.i + 1 }); },
      cab: <div className="ep-cab"><Celdas hechas={ac} total={e.rondas.length} label={`Pregunta ${e.i + 1} de ${e.rondas.length}, ${bien} aciertos`} />{e.repaso && <span className="ui">Tus fallos</span>}</div>,
    };
    return esc ? <Escribe key={`${e.n}-${e.i}`} {...lado} e={esc} /> : <Elige key={`${e.n}-${e.i}`} {...lado} />;
  }
  const fallos = e.rondas.filter((_, k) => ac[k] === false);
  return (
    <Fin n={bien} total={e.rondas.length} nuevo={nuevo} otra={[...(fallos.length ? [{ txt: 'Repetir los fallos', fn: () => empezar(fallos, true) }] : []), ...(tras ? [tras] : []), { txt: 'Jugar otra vez', fn: () => empezar() }]}>
      {fallos.length === 0 ? <p>Sin fallos.</p> : (
        <>
          <p>{id === 'diagnostico' ? 'Empieza por estos bloques:' : 'Lo que has fallado:'}</p>
          <ul className="ep-fin__l">{fallos.map((f, k) => <li key={k}>{varios && <><a href={id === 'diagnostico' ? `#${f.juego.id}` : link(`/exam-prep/${f.juego.tema}/#${f.juego.id}`)} onClick={(ev) => { if (id === 'diagnostico') ev.currentTarget.closest('dialog')?.close(); }}>{id === 'diagnostico' ? f.juego.titulo : `Tema ${f.juego.tema} · ${f.juego.titulo}`}</a>: </>}<Mates s={f.q.enunciado.replace('\n', ' ; ')} /> · <Mates s={f.q.pregunta} /> → <strong><Mates s={f.q.opciones[f.q.ok]} /></strong></li>)}</ul>
        </>
      )}
    </Fin>
  );
}

/** One Exam prep quiz: 8 questions, choosing or writing the answer, with the worked steps after each one.
    `id` is a game id, or "mezcla" (one question per tema) or "diagnostico" (one per Tema 1 block). */
export default function Juego({ id, titulo, resumen, nivel = 3 }: { id: string; titulo?: string; resumen?: string; nivel?: 2 | 3 | 4 }) {
  const j = juegosEP.find((x) => x.id === id);
  return <Marco id={id} titulo={titulo ?? j?.titulo ?? ''} ventana={j?.titulo ?? titulo} resumen={resumen ?? j?.resumen ?? ''} nivel={nivel} modos={modosQuiz(id)}>{(m, _otra, tras) => <Partida id={id} escribir={m === 'escribir'} tras={id === 'diagnostico' ? undefined : tras} />}</Marco>;
}

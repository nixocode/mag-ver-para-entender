import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import { pick, shuffle } from '@/games/gen';
import { Teclado } from '@/components/respuesta/Teclado';
import { CALMA, ERRORES, extras, ORDENES, SEGUNDOS, TABLEROS, type Ficha } from './catalogo';
import { deTema, type JuegoEP, type Pregunta } from './gen';
import { corrige, valoresDe } from './huecos';
import Marco, { type Tras } from './Marco';
import { Mates } from './Mates';
import { baraja, tablero, temaAlAzar } from './parejas';
import { guiados, type Guiado } from './pasos';
import { Aviso, Celdas, Cuerpo, Fin, Pie, Sigue, Texto, useCasillas } from './piezas';
import { anota } from './progreso';
import { previas, resueltos, type TipoResuelto } from './resueltos';
import { cartas, mazo, MEZCLA_CARTAS, type Carta } from './tarjetas';

const R = () => Math.random();
type P = { t: number; otra: () => void };

// ── Paso a paso ─────────────────────────────────────────────────────────────────────
function Paso({ g, i, hechas, avisa, sigue }: { g: Guiado; i: number; hechas: boolean[]; avisa: (primera: boolean) => void; sigue: () => void }) {
  const p = g.pasos[i], linea = 'linea' in p ? p.linea : '', caja = useRef<HTMLFormElement>(null), inf = linea.includes('∞') || /∞/.test(g.enunciado);
  const c = useCasillas(linea ? valoresDe(linea).length : 0, caja, inf);
  const [fallos, setFallos] = useState(0), [malas, setMalas] = useState<number[]>([]), [marcas, setMarcas] = useState<boolean[] | undefined>(), [res, setRes] = useState<boolean | null>(null);
  const prueba = (ok: boolean) => { if (ok || fallos === 1) { setRes(ok); avisa(ok && fallos === 0); } else setFallos(1); };
  const envia = c.envia((v) => {
    if (res !== null || !linea) return;
    const x = corrige(linea, v); flushSync(() => { setMarcas(x.casillas); prueba(x.ok); });
    if (!x.ok && fallos === 0) c.foco(x.casillas.indexOf(false)); // after the hint, so a phone ends at the box, and before anything else can be typed
  });
  const op = 'opciones' in p ? p : null, fin = i + 1 === g.pasos.length;
  return (
    <form className="ep-form" ref={caja} onSubmit={envia} noValidate>
      <Cuerpo clave={0}>
        <div className="ep-cab"><Celdas hechas={hechas} total={g.pasos.length} label={`Paso ${i + 1} de ${g.pasos.length}`} /></div>
        <div className="ep-q"><Texto s={g.enunciado} texto={g.texto} /><p className="ep-q__p"><Mates s={g.pide} /></p></div>
        <ol className="ep-pasos">
          {g.pasos.slice(0, i).map((x, k) => <li key={k} className="ep-pasos__h"><span className="ep-pasos__q"><Mates s={x.que} /></span> <span className="ep-pasos__l"><Mates s={'linea' in x ? x.linea : x.opciones[x.ok]} /></span></li>)}
          <li className="ep-pasos__ya">
            <span className="ep-pasos__q"><Mates s={p.que} /></span>
            {linea && <div className="ep-resp ep-resp--izq" role="group" aria-label="Tu respuesta"><Mates s={linea} hueco={c.hueco(res !== null, marcas)} /></div>}
            {op && <div className="ep-ops ep-ops--fila" role="group" aria-label="Opciones">{op.opciones.map((o, k) => <button key={k} type="button" className={`ep-op${res !== null && k === op.ok ? ' ep-op--ok' : malas.includes(k) ? ' ep-op--ko' : ''}`} aria-disabled={res !== null || malas.includes(k) || undefined} onClick={() => { if (res !== null || malas.includes(k)) return; if (k !== op.ok) setMalas([...malas, k]); prueba(k === op.ok); }}><span className="ep-op__t"><Mates s={o} /></span></button>)}</div>}
            <div aria-live="polite">
              {res === null && fallos === 1 && <Aviso ok={false} titulo="Todavía no. Pista:"><p className="ep-fb__s"><Mates s={p.pista} /></p></Aviso>}
              {res !== null && <Aviso ok={res} titulo={res ? 'Correcto' : <>Era <Mates s={linea || (op ? op.opciones[op.ok] : '')} /></>}>{!res && <p className="ep-fb__s"><Mates s={p.pista} /></p>}</Aviso>}
            </div>
          </li>
        </ol>
      </Cuerpo>
      <Pie>{res !== null ? <Sigue onClick={sigue}>{fin ? 'Ver resultado' : 'Siguiente paso →'}</Sigue> : linea ? <Teclado raiz={caja} inf={inf} enviar="Comprobar" /> : null}</Pie>
    </form>
  );
}
function PasoAPaso({ id, otra, tras }: { id: string; otra: () => void; tras: Tras }) {
  const [g] = useState(() => guiados.find((x) => x.id === id)!.gen(R)), [i, setI] = useState(0), [h, setH] = useState<boolean[]>([]), [nuevo, setNuevo] = useState(false);
  const bien = h.filter(Boolean).length, pct = Math.round((100 * bien) / g.pasos.length);
  const sigue = () => { if (i + 1 === g.pasos.length) setNuevo(anota(`paso:${id}`, pct)); setI(i + 1); };
  if (i < g.pasos.length) return <Paso key={i} g={g} i={i} hechas={h} avisa={(ok) => setH((a) => [...a, ok])} sigue={sigue} />;
  return (
    <Fin n={bien} total={g.pasos.length} nuevo={nuevo} otra={[...(tras && pct >= 80 ? [tras] : []), { txt: 'Otro con números nuevos', fn: otra }, ...(tras && pct < 80 ? [tras] : [])]}>
      <p>{bien === g.pasos.length ? 'Todos los pasos a la primera.' : 'Pasos a la primera. Esta es la resolución entera:'}</p>
      <ol className="ep-pasos">{g.pasos.map((x, k) => <li key={k} className={h[k] ? '' : 'ep-pasos__mal'}><span className="ep-pasos__q"><Mates s={x.que} /></span> <span className="ep-pasos__l"><Mates s={'linea' in x ? x.linea : x.opciones[x.ok]} /></span></li>)}</ol>
    </Fin>
  );
}

/** `n` types without repeating while there are enough. */
const elige = (de: TipoResuelto[], n: number) => { const out: TipoResuelto[] = []; while (out.length < n) out.push(...shuffle(R, de).slice(0, n - out.length)); return out; };
const Cab = ({ t, h, total, tema }: { t: number; h: boolean[]; total: number; tema: number }) => <div className="ep-cab"><Celdas hechas={h} total={total} label={`Ronda ${Math.min(h.length + 1, total)} de ${total}, ${h.filter(Boolean).length} aciertos`} />{t === 0 && <span className="ui">Tema {tema}</span>}</div>;

// ── Caza el error ───────────────────────────────────────────────────────────────────
function Errores({ t, otra }: P) {
  const [rs] = useState(() => elige(resueltos.filter((x) => !t || x.tema === t), ERRORES).map((x) => { const r = x.gen(R), f = pick(R, r.fallos); return { x, r, f, lineas: [...r.lineas.slice(0, f.en), ...f.lineas] }; }));
  const [i, setI] = useState(0), [e, setE] = useState<number | null>(null), [h, setH] = useState<boolean[]>([]), [nuevo, setNuevo] = useState(false);
  const bien = h.filter(Boolean).length;
  if (i === ERRORES) return <Fin n={bien} total={ERRORES} nuevo={nuevo} otra={[{ txt: 'Jugar otra vez', fn: otra }]}><p>{bien === ERRORES ? 'Los has encontrado todos.' : 'Errores encontrados.'}</p></Fin>;
  const { x, r, f, lineas } = rs[i], hecho = e !== null;
  const toca = (k: number) => { if (hecho) return; setE(k); setH([...h, k === f.en]); };
  const sigue = () => { if (i + 1 === ERRORES) setNuevo(anota(`error:${t}`, bien)); setE(null); setI(i + 1); };
  return (
    <div className="ep-form">
      <Cuerpo clave={i}>
        <Cab t={t} h={h} total={ERRORES} tema={x.tema} />
        <div className="ep-q"><Texto s={r.enunciado} texto={r.texto} /><p className="ep-q__p"><Mates s={r.pide} /></p></div>
        <p className="ep-regla">Toca la primera línea que está mal.</p>
        <ol className="ep-lineas">{lineas.map((l, k) => <li key={k}><button type="button" className={`ep-op ep-linea${hecho ? (k === f.en ? ' ep-op--ko' : k === e ? ' ep-op--no ep-linea--tu' : ' ep-op--no') : ''}`} aria-disabled={hecho || undefined} onClick={() => toca(k)}><Mates s={l} />{hecho && k === f.en && <span className="sr-only"> (aquí está el error)</span>}</button></li>)}</ol>
        <div aria-live="polite">{hecho && <Aviso ok={e === f.en} titulo={e === f.en ? 'Bien visto' : `El error está en la línea ${f.en + 1}`}><p className="ep-fb__s"><Mates s={f.porque} /></p><p className="ep-fb__s">Bien: <strong><Mates s={r.lineas[f.en]} /></strong></p></Aviso>}</div>
      </Cuerpo>
      {hecho && <Pie><Sigue onClick={sigue}>{i + 1 === ERRORES ? 'Ver resultado' : 'Siguiente →'}</Sigue></Pie>}
    </div>
  );
}

// ── Ordena los pasos ────────────────────────────────────────────────────────────────
function Orden({ t, otra }: P) {
  const [rs] = useState(() => elige(resueltos.filter((x) => x.antes && (!t || x.tema === t)), ORDENES).map((x) => { const r = x.gen(R), ids = r.lineas.map((_, k) => k); let b = shuffle(R, ids); while (b.every((v, k) => v === k)) b = shuffle(R, ids); return { x, r, b }; }));
  const [i, setI] = useState(0), [puestas, setPuestas] = useState<number[]>([]), [mal, setMal] = useState<{ k: number; n: number } | null>(null), [h, setH] = useState<boolean[]>([]), [nuevo, setNuevo] = useState(false);
  const bien = h.filter(Boolean).length;
  if (i === ORDENES) return <Fin n={bien} total={ORDENES} nuevo={nuevo} otra={[{ txt: 'Jugar otra vez', fn: otra }]}><p>Ejercicios ordenados sin ningún fallo.</p></Fin>;
  const { x, r, b } = rs[i], hecho = puestas.length === r.lineas.length;
  const toca = (k: number) => {
    if (!previas(x, k).every((p) => puestas.includes(p))) { setMal({ k, n: (mal?.n ?? 0) + 1 }); return; }
    const p = [...puestas, k]; setPuestas(p); if (mal) setMal({ ...mal, k: -1 });
    if (p.length === r.lineas.length) setH([...h, !mal]);
  };
  const sigue = () => { if (i + 1 === ORDENES) setNuevo(anota(`orden:${t}`, bien)); setPuestas([]); setMal(null); setI(i + 1); };
  return (
    <div className="ep-form">
      <Cuerpo clave={i}>
        <Cab t={t} h={h} total={ORDENES} tema={x.tema} />
        <div className="ep-q"><Texto s={r.enunciado} texto={r.texto} /><p className="ep-q__p"><Mates s={r.pide} /></p></div>
        <ol className="ep-pasos" aria-label="Tu resolución">{puestas.map((k) => <li key={k}><span className="ep-pasos__l"><Mates s={r.lineas[k]} /></span></li>)}{!hecho && <li className="ep-pasos__v">¿Qué va ahora?</li>}</ol>
        {!hecho && <div className="ep-lineas" role="group" aria-label="Líneas por colocar">{b.filter((k) => !puestas.includes(k)).map((k) => <button key={k} type="button" className={`ep-op ep-linea${mal?.k === k ? ' ep-op--ko' : ''}`} onClick={() => toca(k)}><Mates s={r.lineas[k]} /></button>)}</div>}
        <div aria-live="polite">{hecho ? <Aviso ok={!mal} titulo={mal ? 'Ordenado, con algún fallo' : 'Ordenado sin fallos'} /> : mal && mal.k >= 0 ? <p className="ep-regla" key={mal.n}>Esa necesita una línea que todavía no has puesto.</p> : null}</div>
      </Cuerpo>
      {hecho && <Pie><Sigue onClick={sigue}>{i + 1 === ORDENES ? 'Ver resultado' : 'Siguiente →'}</Sigue></Pie>}
    </div>
  );
}

// ── Parejas ─────────────────────────────────────────────────────────────────────────
function Parejas({ t, otra }: P) {
  const [ts] = useState(() => { const k0 = Math.floor(R() * 6), us: number[] = t ? [t, t] : shuffle(R, [1, 2, 3, 4, 5, 6, 7, 8]).slice(0, TABLEROS); return us.map((u, k) => { const b = tablero(u, k0 + k, R); return { ...b, tema: u, orden: baraja(b.pares, R) }; }); });
  const [i, setI] = useState(0), [sel, setSel] = useState<{ col: 'a' | 'b'; k: number } | null>(null), [ok, setOk] = useState<number[]>([]), [mal, setMal] = useState<[number, number] | null>(null), [con, setCon] = useState<number[]>([]), [puntos, setPuntos] = useState<number[]>([]), [nuevo, setNuevo] = useState(false);
  if (i === ts.length) return <Fin n={puntos.reduce((a, b) => a + b, 0)} total={TABLEROS * 5} nuevo={nuevo} otra={[{ txt: 'Jugar otra vez', fn: otra }]}><p>Parejas a la primera.</p></Fin>;
  const { que, pares, orden, tema } = ts[i], hecho = ok.length === pares.length;
  const toca = (col: 'a' | 'b', k: number) => {
    if (ok.includes(k)) return; setMal(null);
    if (!sel || sel.col === col) { setSel(sel?.col === col && sel.k === k ? null : { col, k }); return; }
    const a = col === 'a' ? k : sel.k, b = col === 'b' ? k : sel.k; setSel(null);
    if (a === b) { const o = [...ok, a]; setOk(o); if (o.length === pares.length) setPuntos([...puntos, pares.length - con.length]); } else { setMal([a, b]); setCon([...new Set([...con, a])]); }
  };
  const sigue = () => { if (i + 1 === ts.length) setNuevo(anota(`parejas:${t}`, puntos.reduce((a, b) => a + b, 0))); setOk([]); setCon([]); setMal(null); setI(i + 1); };
  const Col = ({ col }: { col: 'a' | 'b' }) => (
    <div className="ep-par__c" role="group" aria-label={col === 'a' ? 'Primera columna' : 'Segunda columna'}>{orden[col].map((k) => { const n = ok.indexOf(k), fallo = mal && mal[col === 'a' ? 0 : 1] === k; return <button key={k} type="button" aria-pressed={sel?.col === col && sel.k === k} className={`ep-op ep-par__b${n >= 0 ? ' ep-op--ok' : fallo ? ' ep-op--ko' : ''}`} aria-disabled={n >= 0 || undefined} onClick={() => toca(col, k)}>{n >= 0 && <span className="ep-op__k ui" aria-hidden="true">{n + 1}</span>}<span className="ep-op__t"><Mates s={pares[k][col]} /></span>{n >= 0 && <span className="sr-only"> (pareja {n + 1})</span>}</button>; })}</div>
  );
  return (
    <div className="ep-form">
      <Cuerpo clave={i}>
        <div className="ep-cab"><span className="ui">Tablero {i + 1} de {ts.length}{t === 0 && ` · Tema ${tema}`}</span></div>
        <p className="ep-regla"><Mates s={que} />. Toca una de cada columna.</p>
        <div className="ep-par">{Col({ col: 'a' })}{Col({ col: 'b' })}</div>
        <div aria-live="polite">{hecho ? <Aviso ok titulo={`${pares.length - con.length} de ${pares.length} a la primera`} /> : mal ? <p className="ep-regla">Esas dos no van juntas.</p> : null}</div>
      </Cuerpo>
      {hecho && <Pie><Sigue onClick={sigue}>{i + 1 === ts.length ? 'Ver resultado' : 'Otro tablero →'}</Sigue></Pie>}
    </div>
  );
}

// ── 60 segundos ─────────────────────────────────────────────────────────────────────
type Duda = { j: JuegoEP; q: Pregunta; k: number };
function duda(t: number): Duda { for (;;) { const j = pick(R, t ? deTema(t) : deTema(temaAlAzar(R))), q = j.gen(R); if (!q.texto) return { j, q, k: R() < 0.5 ? q.ok : pick(R, q.opciones.map((_, i) => i).filter((i) => i !== q.ok)) }; } }
function Crono({ t, reloj, otra, tras }: P & { reloj: boolean; tras: Tras }) {
  const [d, setD] = useState(() => duda(t)), [h, setH] = useState<boolean[]>([]), [ult, setUlt] = useState<{ ok: boolean; d: Duda } | null>(null), [quedan, setQuedan] = useState(SEGUNDOS), [nuevo, setNuevo] = useState(false), [fin, setFin] = useState(false);
  const bien = h.filter(Boolean).length, neto = Math.max(0, 2 * bien - h.length), netoRef = useRef(0); netoRef.current = neto;
  useEffect(() => {
    if (!reloj || h.length === 0) return; const t0 = performance.now();
    const x = setInterval(() => { const q = Math.max(0, SEGUNDOS - Math.floor((performance.now() - t0) / 1000)); setQuedan(q); if (q === 0) { clearInterval(x); setNuevo(anota(`crono:${t}`, netoRef.current)); setFin(true); } }, 250);
    return () => clearInterval(x);
  }, [h.length > 0]); // the clock starts with the first answer
  const parado = !reloj && ult !== null;
  const di = (si: boolean) => { if (fin || parado) return; const ok = si === (d.k === d.q.ok); setH([...h, ok]); setUlt({ ok, d }); if (reloj) setD(duda(t)); };
  const sigue = () => { if (h.length === CALMA) { setFin(true); return; } setUlt(null); setD(duda(t)); };
  const tecla = (e: KeyboardEvent) => { if (e.key === 'ArrowLeft') di(true); if (e.key === 'ArrowRight') di(false); };
  if (fin) return <Fin n={reloj ? neto : bien} total={reloj ? undefined : CALMA} nuevo={nuevo} otra={[{ txt: 'Jugar otra vez', fn: otra }, ...(tras ? [tras] : [])]}><p>{reloj ? `${bien} aciertos y ${h.length - bien} fallos en ${SEGUNDOS} segundos.` : 'Aciertos.'}</p></Fin>;
  return (
    <div className="ep-form" onKeyDown={tecla}>
      <Cuerpo clave={reloj ? 0 : h.length - (ult ? 1 : 0)}>
        <div className="ep-cab">{reloj ? <><span className={`ep-reloj${quedan <= 10 ? ' ep-reloj--fin' : ''}`} role="timer">{quedan} s</span><span className="ep-reloj__b" aria-hidden="true"><span style={{ width: `${(100 * quedan) / SEGUNDOS}%` }} /></span><span className="ui">{neto} {neto === 1 ? 'punto' : 'puntos'}</span></> : <Celdas hechas={h} total={CALMA} label={`Pregunta ${Math.min(h.length + 1, CALMA)} de ${CALMA}, ${bien} aciertos`} />}</div>
        <div className="ep-q">
          <span className="ep-q__de ui">{t === 0 && `Tema ${d.j.tema} · `}{d.j.titulo}</span>
          <Texto s={d.q.enunciado} /><p className="ep-q__p"><Mates s={d.q.pregunta} /></p>
          <p className="ep-q__r"><span className="ui">¿Está bien esta respuesta?</span><Mates s={d.q.opciones[d.k]} /></p>
        </div>
        {reloj && h.length === 0 && <p className="ep-regla">El reloj empieza con tu primera respuesta.</p>}
        <div aria-live="polite">{ult && (parado ? <Aviso ok={ult.ok} titulo={ult.ok ? 'Acierto' : 'Fallo'}><p className="ep-fb__s">{d.k === d.q.ok ? 'La respuesta estaba bien.' : <>Lo correcto era <strong><Mates s={d.q.opciones[d.q.ok]} /></strong></>}</p><ol className="ep-fb__p">{d.q.pasos.map((p, k) => <li key={k}><Mates s={p} /></li>)}</ol></Aviso>
          : <p className={`ep-ult ${ult.ok ? 'ep-ult--ok' : 'ep-ult--ko'}`}>{ult.ok ? '✓ Acierto' : <>✗ <Mates s={ult.d.q.enunciado.replace('\n', ' ; ')} /> → <strong><Mates s={ult.d.q.opciones[ult.d.q.ok]} /></strong></>}</p>)}</div>
      </Cuerpo>
      <Pie>{parado ? <Sigue onClick={sigue}>{h.length === CALMA ? 'Ver resultado' : 'Siguiente →'}</Sigue> : <div className="ep-sino"><button type="button" className="btn ep-si" onClick={() => di(true)}>✓ Bien</button><button type="button" className="btn ep-no" onClick={() => di(false)}>✗ Mal</button></div>}</Pie>
    </div>
  );
}

// ── Fórmulas ────────────────────────────────────────────────────────────────────────
function Tarjetas({ t, otra }: P) {
  const [todas] = useState<Carta[]>(() => (t ? shuffle(R, mazo(t)) : shuffle(R, cartas).slice(0, MEZCLA_CARTAS))), [cola, setCola] = useState(todas), [cara, setCara] = useState(true), [malas, setMalas] = useState<Carta[]>([]), [nuevo, setNuevo] = useState(false);
  const ini = todas.length - malas.length, c = cola[0];
  const di = (si: boolean) => {
    const m = si || malas.includes(c) ? malas : [...malas, c], q = si ? cola.slice(1) : [...cola.slice(1), c];
    setMalas(m); setCara(true); setCola(q); if (q.length === 0) setNuevo(anota(`cartas:${t}`, todas.length - m.length));
  };
  if (!c) return <Fin n={ini} total={todas.length} nuevo={nuevo} otra={[{ txt: 'Repasar otra vez', fn: otra }]}><p>{malas.length ? 'Sabidas a la primera. Las que se te resisten:' : 'Todas a la primera.'}</p>{malas.length > 0 && <ul className="ep-fin__l">{malas.map((m) => <li key={m.tema + m.frente}><Mates s={m.frente} />: <strong><Mates s={m.dorso} /></strong></li>)}</ul>}</Fin>;
  return (
    <div className="ep-form">
      <Cuerpo clave={`${c.tema}${c.frente}${cola.length}`}>
        <div className="ep-cab"><span className="ui">Quedan {cola.length}{t === 0 && ` · Tema ${c.tema}`}</span></div>
        <div className={`ep-carta${cara ? '' : ' ep-carta--d'}`} aria-live="polite"><p className="ep-carta__f"><Mates s={c.frente} /></p>{!cara && <p className="ep-carta__d"><Mates s={c.dorso} /></p>}</div>
      </Cuerpo>
      <Pie>{cara ? <Sigue key={cola.length + c.frente} onClick={() => setCara(false)}>Girar</Sigue> : <div className="ep-sino"><button type="button" className="btn ep-no" onClick={() => di(false)}>Otra vez</button><button type="button" className="btn ep-si" onClick={() => di(true)}>La sé</button></div>}</Pie>
    </div>
  );
}

/** The launcher and window of the games that take a whole tema (`t`), or all of them (`t = 0`). */
export default function Extras({ t, nivel = 3 }: { t: number; nivel?: 2 | 3 | 4 }) {
  const fs = useMemo(() => extras(t), [t]);
  const juega = (f: Ficha, modo: string, otra: () => void, tras: Tras) => f.tipo === 'paso' ? <PasoAPaso id={modo} otra={otra} tras={tras} /> : f.tipo === 'error' ? <Errores t={t} otra={otra} /> : f.tipo === 'orden' ? <Orden t={t} otra={otra} /> : f.tipo === 'parejas' ? <Parejas t={t} otra={otra} /> : f.tipo === 'crono' ? <Crono t={t} reloj={modo === 'jugar'} otra={otra} tras={tras} /> : <Tarjetas t={t} otra={otra} />;
  return <>{fs.map((f) => <Marco key={f.ancla} id={f.ancla} titulo={f.titulo} resumen={f.resumen} nivel={nivel} modos={f.modos}>{(m, otra, tras) => juega(f, m, otra, tras)}</Marco>)}</>;
}

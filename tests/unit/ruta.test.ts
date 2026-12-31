// The route of the course (src/lib/ruta.ts), the progress on it (src/lib/avance.ts), the backup and the menu.
import { beforeEach, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand } from '../../scripts/import_seed.ts';
import { Ejercicio } from '@/content/schemas';
import { dominada, metas } from '@/games/examprep/catalogo';
import { K_JUEGOS } from '@/games/examprep/progreso';
import { temas } from '@/config/course';
import { pestanaDe, seccionDe } from '@/config/nav';
import { RETOS_KEY } from '@/config/retos';
import { lecciones, leccionHref } from '@/lessons';
import * as A from '@/lib/avance';
import { borrar, exportar, importar, juntar } from '@/lib/copia';
import { guardar } from '@/lib/progress';
import { K_REPASO, cambiarRepaso, leerRepaso, notaDe, textoNota } from '@/lib/repaso';
import { ejerciciosDe, final, juegosDe, lineaDe, lugar, pasosDe, plano, siguienteDe } from '@/lib/ruta';

const banco = (YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as unknown[]).map((e) => Ejercicio.parse(expand(e as never)));
const lineas = temas.map((t) => lineaDe(t.n, banco));
const paradas = lineas.flatMap((l) => l.paradas);

// The browser pieces that the client code needs, in a few lines.
const almacen = new Map<string, string>();
class Storage { getItem(k: string) { return almacen.get(k) ?? null; } setItem(k: string, v: string) { almacen.set(k, v); (this as Record<string, unknown>)[k] = v; } removeItem(k: string) { almacen.delete(k); delete (this as Record<string, unknown>)[k]; } }
beforeEach(() => { almacen.clear(); Object.assign(globalThis, { localStorage: new Storage(), window: new EventTarget() }); });

describe('route', () => {
  it('has every session, then Visuales, Ejercicios and Exam prep, in each tema', () => {
    for (const l of lineas) {
      expect(l.paradas.map((p) => p.tipo).join(' ')).toMatch(/^(sesion )+visuales ejercicios examprep$/);
      for (const p of l.paradas) expect(p.partes.length, p.clave).toBeGreaterThan(0);
    }
    expect(paradas.filter((p) => p.tipo === 'sesion').map((p) => p.href)).toEqual(lecciones.map(leccionHref));
    expect(new Set(paradas.map((p) => p.clave)).size).toBe(paradas.length);
  });
  it('leads from the first stop to the last one without skipping any', () => {
    const visto = [paradas[0].clave];
    for (let p = siguienteDe(lineas, visto[0]); p; p = siguienteDe(lineas, p.clave)) visto.push(p.clave);
    expect(visto).toEqual([...paradas, ...final].map((p) => p.clave));
    expect(visto.slice(-4)).toEqual(['x:8', 'f:s1', 'f:s2', 'x:mezcla']);
  });
  it('shows every exercise of the bank in the list of its tema', () => {
    expect(temas.flatMap((t) => ejerciciosDe(t.n, banco)).length).toBe(banco.length);
  });
  it('gives the steps of a session unique ids and ends with the summary', () => {
    for (const l of lecciones) {
      const ps = pasosDe(l, banco), ids = ps.flatMap((p) => [p.id, ...p.partes.map((x) => x.id)]);
      expect(new Set(ids).size, l.slug).toBe(ids.length);
      expect(ps.at(-1)!.id).toBe('sintesis');
      for (const p of ps) expect(plano(p.titulo), `${l.slug} ${p.id}`).not.toMatch(/[$\\{}]/);
    }
  });
  it('knows which stop every page of a tema belongs to', () => {
    for (const p of paradas) expect(lugar(p.href), p.href).toEqual({ tema: p.tema, clave: p.clave });
    for (const e of banco) expect(lugar(`/ejercicios/${e.id}/`), e.id).toEqual({ tema: e.tema, clave: `e:${e.tema}` });
    for (const t of temas) expect(lugar(`/temas/${t.n}/`)).toEqual({ tema: t.n, clave: null });
    for (const h of ['/', '/temas/', '/juegos/', '/juegos/gauss/', '/ejercicios/', '/visuales/', '/exam-prep/', '/repaso/', '/formulario/']) expect(lugar(h), h).toBeNull();
  });
});

describe('menu', () => {
  it('has one section for every page of the site that needs one', () => {
    const de = { Mapa: ['/', '/temas/', ...paradas.filter((p) => p.sesion).map((p) => p.href)], Practicar: ['/juegos/', '/juegos/gauss/', '/visuales/', '/visuales/3/', '/ejercicios/', '/ejercicios/E4.6/', '/ejercicios/tema/4/', '/imprimir/2/'], 'Exam prep': ['/exam-prep/', '/exam-prep/7/', '/repaso/', '/examen/', '/examen/2/'], 'Fórmulas': ['/formulario/', '/metodo/', '/glosario/'] };
    for (const [t, hs] of Object.entries(de)) for (const h of hs) expect(seccionDe(h)?.t, h).toBe(t);
    for (const h of ['/buscar/', '/progreso/', '/acerca/']) expect(seccionDe(h), h).toBeUndefined();
    expect([pestanaDe('/juegos/gauss/')?.t, pestanaDe('/examen/2/')?.t, pestanaDe('/glosario/')?.t, pestanaDe('/')]).toEqual(['Juegos', 'Simulacros', 'Glosario', undefined]);
  });
});

describe('progress', () => {
  const sesion = paradas[0], id = sesion.clave.slice(2);
  it('counts the steps of a session', () => {
    let avisos = 0; window.addEventListener('avance', () => { avisos++; });
    expect(A.avanceDe(A.foto(), sesion.clave, sesion.partes)).toEqual({ n: 0, total: sesion.partes.length, estado: 'nada' });
    expect(A.pasoPendiente(A.foto(), sesion.clave, sesion.partes)).toBeUndefined();
    A.marcarPasos(id, [sesion.partes[0], 'a-step-that-no-longer-exists'], true);
    expect(A.avanceDe(A.foto(), sesion.clave, sesion.partes)).toMatchObject({ n: 1, estado: 'media' });
    expect(A.pasoPendiente(A.foto(), sesion.clave, sesion.partes)).toBe(sesion.partes[1]);
    A.marcarPasos(id, sesion.partes, true);
    expect(A.avanceDe(A.foto(), sesion.clave, sesion.partes).estado).toBe('hecha');
    A.marcarPasos(id, sesion.partes, false);
    expect(A.avanceDe(A.foto(), sesion.clave, sesion.partes).estado).toBe('nada');
    expect(avisos).toBe(3);
  });
  it('reads the challenges and the exercises that other pages save', () => {
    expect(A.K_RETOS).toBe(RETOS_KEY);
    localStorage.setItem(RETOS_KEY, JSON.stringify(['V4.1']));
    guardar('E4.1', { estado: 'comprobado', pistasUsadas: 1, intentos: 1, ts: 0 });
    guardar('E4.2', { estado: 'en-papel', pistasUsadas: 1, intentos: 0, ts: 0 });
    const n = (clave: string) => { const p = paradas.find((x) => x.clave === clave)!; return A.avanceDe(A.foto(), clave, p.partes).n; };
    expect([n('v:4'), n('e:4'), n('v:5'), n('e:5')]).toEqual([1, 1, 0, 0]);
  });
  it('counts every exercise of the bank and every game, each one with its own pass mark', () => {
    expect(paradas.filter((p) => p.clave[0] === 'e').flatMap((p) => p.partes).sort()).toEqual(banco.map((e) => e.id).sort());
    for (const t of [0, ...temas.map((x) => x.n)]) {
      const p = t ? paradas.find((x) => x.clave === `x:${t}`)! : final.at(-1)!, ms = metas(t), extra = t ? 0 : 1; // the mixed quiz is not in metas(0)
      expect(p.partes, p.clave).toEqual(juegosDe(t));
      expect(p.partes.length, p.clave).toBe(ms.length + extra);
      expect(new Set(p.partes).size, p.clave).toBe(p.partes.length);
      ms.forEach((m, i) => {
        for (const modo of m.modos) for (const d of [-1, 0]) {
          const j = { [modo.clave]: modo.dominio + d };
          localStorage.setItem(K_JUEGOS, JSON.stringify(j));
          expect(A.dominado(A.foto(), p.partes[i + extra]), `${modo.clave} ${modo.dominio + d}`).toBe(d === 0);
          expect(dominada(m.modos, j), modo.clave).toBe(d === 0); // what the games themselves say
          expect(A.avanceDe(A.foto(), p.clave, p.partes).n, modo.clave).toBe(d === 0 ? 1 : 0);
        }
      });
    }
  });
  it('counts the scored exercises of a mock exam and gives its grade', () => {
    const s2 = final[1], n = () => A.avanceDe(A.foto(), s2.clave, s2.partes);
    expect(textoNota(leerRepaso().sim.s2, 12, 10 / 12)).toBeUndefined();
    cambiarRepaso((r) => { r.sim.s2 = { 1: '1', 2: '0.5', 3: '' }; });
    expect(n()).toEqual({ n: 2, total: 12, estado: 'media' });
    expect(textoNota(leerRepaso().sim.s2, 12, 10 / 12)).toBe('2 de 12 corregidos');
    cambiarRepaso((r) => { r.sim.s2 = Object.fromEntries(s2.partes.map((p, i) => [p, i < 9 ? '1' : '0'])); r.dias.push(3); });
    expect(n().estado).toBe('hecha');
    expect(notaDe(leerRepaso().sim.s2, 12, 10 / 12)).toEqual({ puntos: 9, hechos: 12, nota: 7.5 });
    expect(leerRepaso().dias).toEqual([3]);
    for (const roto of ['{broken', 'null', '[]', '{"dias":"x","bit":{},"sim":4}']) { localStorage.setItem(K_REPASO, roto); expect(leerRepaso(), roto).toEqual({ dias: [], bit: [], sim: {} }); }
  });
  it('survives a broken or blocked storage', () => {
    for (const k of [A.K_LECCIONES, A.K_ULTIMO, A.K_RETOS]) localStorage.setItem(k, '{broken');
    expect(A.foto()).toMatchObject({ pasos: {}, retos: [] });
    expect(A.ultimo()).toBeNull();
    localStorage.setItem(A.K_ULTIMO, JSON.stringify({ clave: 's:4/x', href: 'https://example.com/' }));
    expect(A.ultimo()).toBeNull();
    Object.assign(globalThis, { localStorage: { getItem() { throw new Error('blocked'); }, setItem() { throw new Error('blocked'); } } });
    expect(() => { A.marcarPasos(id, ['bloque-1'], true); A.guardarUltimo({ clave: 'v:1', href: '/visuales/1/' }); }).not.toThrow();
    expect(A.foto()).toMatchObject({ pasos: {}, retos: [] });
  });
  it('counts whole days, also across a change of year', () => {
    expect(A.diasEntre('2026-12-30', '2027-01-20')).toBe(21);
    expect(A.hoyMadrid(new Date('2026-12-30T23:30:00Z'))).toBe('2026-12-31');
  });
});

describe('backup', () => {
  it('joins two versions without losing anything', () => {
    expect(juntar(['a', 'b'], ['b', 'c'])).toEqual(['a', 'b', 'c']);
    expect(juntar({ x: 3, y: 5 }, { x: 7, z: 1 })).toEqual({ x: 7, y: 5, z: 1 });
    expect(juntar({ E1: { estado: 'comprobado', ts: 5 } }, { E1: { estado: 'en-papel', ts: 2 }, E2: { estado: 'en-papel', ts: 1 } })).toEqual({ E1: { estado: 'comprobado', ts: 5 }, E2: { estado: 'en-papel', ts: 1 } });
    expect(juntar({ s: { h: ['a'], ts: 9 } }, { s: { h: ['b'], ts: 1 } })).toEqual({ s: { h: ['b', 'a'], ts: 9 } });
  });
  it('exports, clears and brings everything back, and keeps the settings', () => {
    localStorage.setItem('mag:v1:theme', 'dark'); localStorage.setItem('other', 'x');
    A.marcarPasos('4/derivada-y-reglas', ['bloque-1'], true); localStorage.setItem(RETOS_KEY, '["V1.1"]');
    const copia = exportar();
    expect(copia).not.toContain('other');
    borrar();
    expect([...almacen.keys()].sort()).toEqual(['mag:v1:theme', 'other']);
    localStorage.setItem(RETOS_KEY, '["V2.1"]');
    importar(copia);
    expect(A.foto().retos).toEqual(['V2.1', 'V1.1']);
    expect(A.foto().pasos['4/derivada-y-reglas'].h).toEqual(['bloque-1']);
    expect(() => importar('{"app":"other","data":{}}')).toThrow();
    expect(() => importar('no')).toThrow();
  });
});

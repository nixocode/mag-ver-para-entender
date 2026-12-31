// Every Exam prep question is solved again from its text (ep-util.ts), and every written answer is marked.
import { describe, expect, it } from 'vitest';
import { seeded } from '@/games/gen';
import { deTema, escritura, juegosEP, partida, RONDAS, seEscribe } from '@/games/examprep/gen';
import { corrige, resuelta, valoresDe } from '@/games/examprep/huecos';
import { evalua } from '@/games/examprep/evalua';
import { ev, ok, same } from './ep-util';

const N = 400;

describe('Exam prep games', () => {
  it('every tema has games, ids are unique and each game has a checker', () => {
    expect(new Set(juegosEP.map((j) => j.id)).size).toBe(juegosEP.length);
    for (let t = 1; t <= 8; t++) expect(deTema(t).length).toBeGreaterThanOrEqual(2);
    expect(Object.keys(ok).sort()).toEqual(juegosEP.map((j) => j.id).sort());
  });
  for (const j of juegosEP) it(`${j.id}: exactly one right option, and it is the marked one`, () => {
    for (let s = 1; s <= N; s++) {
      const q = j.gen(seeded(s * 7919)), at = `seed ${s}: ${q.enunciado} | ${q.pregunta} | ${q.opciones.join(' ; ')} | ok=${q.opciones[q.ok]}`;
      expect(new Set(q.opciones).size, at).toBe(q.opciones.length);
      expect(q.opciones.length, at).toBeGreaterThanOrEqual(3);
      expect(q.ok, at).toBeGreaterThanOrEqual(0);
      expect(q.pasos.length, at).toBeGreaterThan(0);
      const t = [q.enunciado, q.pregunta, q.regla, ...q.opciones, ...q.pasos].join('\n');
      expect(t, at).not.toMatch(/NaN|undefined|Infinity|-\d|[−+] [−+]|\b1x|−0\b(?!,)/);
      q.opciones.forEach((o, i) => expect(ok[j.id](q, o), `${at} | option ${o}`).toBe(i === q.ok));
    }
  });
  it('a game has 8 different questions; the mix covers all temas; the diagnostic covers the Tema 1 blocks', () => {
    for (let s = 1; s <= 30; s++) {
      for (const j of juegosEP) { const p = partida(j.id, seeded(s)); expect(p).toHaveLength(RONDAS); }
      expect(new Set(partida('mezcla', seeded(s)).map((x) => x.juego.tema)).size).toBe(8);
      expect(partida('diagnostico', seeded(s)).map((x) => x.juego.id)).toEqual(deTema(1).map((j) => j.id));
    }
  });
});

const escrito = (v: number) => (Number.isFinite(v) ? String(v).replace('.', ',').replace('-', '−') : v > 0 ? '∞' : '−∞');
describe('Exam prep games, writing the answer', () => {
  for (const j of juegosEP) it(`${j.id}: the right numbers are accepted and the wrong options are not`, () => {
    let n = 0;
    for (let s = 1; s <= N; s++) {
      const q = j.gen(seeded(s * 104729)), e = escritura({ juego: j, q }), o = q.opciones[q.ok];
      if (!e) continue;
      n++;
      if (e.t === 'intervalo') { expect(e.s).toBe(o); continue; }
      const v = valoresDe(e.s), at = `${q.enunciado} | ${o} | ${e.s}`;
      expect(v.length, at).toBeGreaterThan(0);
      expect(v.length, at).toBeLessThanOrEqual(7);
      expect(v.every((x) => x !== null && !Number.isNaN(x)), at).toBe(true);
      expect(corrige(e.s, v.map(escrito)).ok, at).toBe(true);
      expect(ok[j.id](q, resuelta(e.s).replace(/−(\d+)ln/, '−$1ln')), `filled in: ${resuelta(e.s)} | ${at}`).toBe(true); // the boxes spell the right answer
      expect(corrige(e.s, v.map(() => '')).ok, at).toBe(false);
      v.forEach((_, i) => expect(corrige(e.s, v.map((x, k) => (k === i ? escrito(Number.isFinite(x) ? x + 1 : -x) : escrito(x)))).ok, `${at} box ${i}`).toBe(false));
      // a wrong option with the same shape gives numbers that must be marked wrong
      const forma = new RegExp(`^${e.s.replace(/⟦±?[^⟧]*⟧/g, '\u0001').replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\u0001/g, '([+−]? ?[\\d,/]+)')}$`);
      q.opciones.forEach((m, i) => { const g = i !== q.ok && forma.exec(m); if (g) expect(corrige(e.s, g.slice(1).map((x) => x.replace(/[+ ]/g, ''))).ok, `${at} accepts ${m}`).toBe(false); });
    }
    expect(n > 0).toBe(seEscribe(j.id));
  });
  it('a game in writing mode only asks questions that can be written', () => {
    for (let s = 1; s <= 30; s++) for (const id of [...juegosEP.filter((j) => seEscribe(j.id)).map((j) => j.id), 'mezcla', 'diagnostico']) expect(partida(id, seeded(s), true).every((x) => escritura(x)), id).toBe(true);
  });
  it('the small evaluator agrees with mathjs on every expression of the games', () => {
    let n = 0;
    for (const j of juegosEP) if (!['desigualdades', 'dominio', 'cortes', 'sumatorias', 'simetria'].includes(j.id)) for (let s = 1; s <= 60; s++) for (const o of j.gen(seeded(s * 31)).opciones) {
      const t = o.replace(/^[a-zA-Z] = /, '').replace(/ \+ C$/, ''); if (/[=,€‖∞≥]|[a-z]{3}/.test(t)) continue;
      for (const x of [0.7, 1.9]) { const sc = { x, y: 1.3, q: 2.1 }, a = evalua(t, sc), b = ev(t, sc); if (Number.isFinite(b)) { expect(same(a, b), `${t}: ${a} vs ${b}`).toBe(true); n++; } }
    }
    expect(n).toBeGreaterThan(3000);
  });
});

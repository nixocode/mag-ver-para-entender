// What the 80 exercises and the two mock exams ask for (src/data/partes.ts): complete, consistent with the seed and marked properly.
// The values themselves are worked out again with sympy in verify/verify_all.py (ids PT.*).
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand } from '../../scripts/import_seed';
import { Ejercicio } from '@/content/schemas';
import { partes, partesSim, type Parte } from '@/data/partes';
import { simulacros } from '@/data/repaso';
import { puntosDe } from '@/components/examprep/Autocorreccion';
import { nombres } from '@/components/respuesta/Partes';
import { conValores, leeNumero, resuelta, valoresDe } from '@/games/examprep/huecos';
import { comprobar, equivalentes, juzga, parseNumero } from '@/lib/check';
import { formula, unido } from '@/lib/formulas';
import { mathHtml } from '@/lib/math';

const seed = (YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as unknown[]).map((e) => Ejercicio.parse(expand(e as never)));
const de = (id: string) => seed.find((e) => e.id === id)!;
const cajas = (r: string) => [...r.matchAll(/⟦[±≈]*([^⟧]*)⟧/g)].map((m) => m[1]);
/** The right answer to a line, the way the page hands it to the checker. */
const bien = (r: Parte[1]) => (typeof r === 'string' ? cajas(r).join('|') : r.tipo === 'opcion' ? String(r.correcta) : r.valor);
const juez = (id: string, raws: string[], hechas = raws.map((x) => x !== '')) => { const e = de(id); return juzga(partes[id], raws, hechas, e.diagnosticos, { primitiva: e.tema === 6 && /∫/.test(e.enunciado), principal: e.respuesta.tipo === 'numero' ? e.respuesta.valor : undefined }); };
const buenas = (id: string) => partes[id].map(([, r]) => bien(r));
/** Every way of getting one thing wrong in a line: each box, each other option, another interval or formula. */
const errores = (r: Parte[1]) => (typeof r === 'string' ? cajas(r).map((_, k) => cajas(r).map((c, j) => (j === k ? '123,456' : c)).join('|')) : r.tipo === 'opcion' ? r.opciones.map((_, k) => String(k)).filter((k) => k !== bien(r)) : [r.tipo === 'intervalo' ? '(0, 1)' : 'x+123']);
const linea = (r: string) => resuelta(r).replace(/\[\[(.+?)\/\/(.+?)\]\]/g, '(($1)/($2))').replace(/\^\{([^}]*)\}/g, '^($1)').replace(/(\d),(\d)/g, '$1.$2').replace(/ \+ C$/, '');

describe('what each exercise asks for', () => {
  it('all the exercises have it, and nothing else does', () => expect(Object.keys(partes).sort()).toEqual(seed.map((e) => e.id).sort()));
  for (const e of seed) it(`${e.id}: includes the main result, accepts the right answer and marks each wrong box`, () => {
    const ps = partes[e.id], r = e.respuesta, textos = ps.map(([, x]) => x);
    const hay = r.tipo === 'abierta' ? true
      : r.tipo === 'numero' ? textos.some((x) => typeof x === 'string' && valoresDe(x).some((v) => Math.abs(v - r.valor) <= Math.max(1e-9, r.tolerancia) * Math.max(1, Math.abs(r.valor))))
      : r.tipo === 'expresion' ? textos.some((x) => (typeof x === 'string' ? equivalentes(linea(x), r.valor, r.variables) : x.tipo === 'expresion' && equivalentes(x.valor, r.valor, r.variables)))
      : r.tipo === 'intervalo' ? textos.some((x) => typeof x !== 'string' && x.tipo === 'intervalo' && comprobar(x.valor, r).ok)
      : r.tipo === 'opcion' ? textos.some((x) => typeof x !== 'string' && x.tipo === 'opcion' && x.opciones[x.correcta] === r.opciones[r.correcta])
      : textos.some((x) => typeof x === 'string' && JSON.stringify(valoresDe(x).sort()) === JSON.stringify((r.tipo === 'conjunto' ? r.valor.map((v) => parseNumero(v)!) : r.valor.flat()).sort()));
    expect(hay, 'main result').toBe(true);

    const ok = buenas(e.id), v = juez(e.id, ok);
    expect(v).toMatchObject({ ok: true, falta: 0 }); expect(v.bien.flat().every(Boolean)).toBe(true); expect(v.mensaje).toBeUndefined();
    ps.forEach(([, x], i) => {
      errores(x).forEach((m, k) => {
        const w = juez(e.id, ok.map((o, j) => (j === i ? m : o)));
        expect(w.ok, m).toBe(false); expect(w.mensaje, m).toBeTruthy(); expect(w.bien[i]!.every(Boolean), m).toBe(false);
        if (typeof x === 'string') expect(w.bien[i]![k], m).toBe(false);
        w.bien.forEach((b, j) => { if (j !== i) expect(b!.every(Boolean)).toBe(true); });
        expect(w.mensaje, 'gives the answer away').not.toContain(typeof x === 'string' && cajas(x)[k].length > 1 ? cajas(x)[k] : '§');
      });
    });
  });
  it('the boxes of an exercise have different names', () => {
    for (const [id, ps] of Object.entries({ ...partes, ...partesSim })) { const ns = ps.flatMap(([a, r]) => (typeof r === 'string' ? nombres(a, r) : [])); expect(new Set(ns).size, `${id}: ${ns.join(' | ')}`).toBe(ns.length); for (const n of ns) expect(n, id).not.toMatch(/[⟦⟧{}[\]§‖]|undefined/); }
    expect(nombres('Área máxima:', '⟦15000⟧ m²')).toEqual(['Área máxima']); expect(nombres('', 'x = ⟦12⟧, y = ⟦6⟧')).toEqual(['x', 'y']); expect(nombres('', 'det(A) = ⟦7⟧, det(A_{x}) = ⟦14⟧')).toEqual(['det(A)', 'det(Ax)']); expect(nombres('AB =', '‖⟦6⟧,⟦−3⟧;⟦12⟧,⟦3⟧‖')).toEqual(['AB, fila 1, columna 1', 'AB, fila 1, columna 2', 'AB, fila 2, columna 1', 'AB, fila 2, columna 2']);
  });
});

describe('the mock exams', () => {
  const todos = simulacros.flatMap((s) => s.ejercicios);
  it('each exercise has its boxes, with all its parts', () => {
    expect(Object.keys(partesSim).sort()).toEqual(todos.map((e) => e.verify).sort());
    for (const e of todos) expect(partesSim[e.verify].map(([a]) => /^[a-d]\)/.exec(a)?.[0]).filter(Boolean), e.verify).toEqual(e.enunciado.match(/(?<=^|\s)[a-d]\)/g) ?? []);
  });
  it('the right answers get the point, and any mistake loses part of it', () => {
    for (const [id, ps] of Object.entries(partesSim)) {
      const ok = ps.map(([, r]) => bien(r)), nota = (raws: string[]) => { const v = juzga(ps, raws, raws.map((x) => x !== '')); return [v.ok, puntosDe(ps, v.bien)] as const; };
      expect(nota(ok), id).toEqual([true, 1]); expect(nota(ok.map(() => ''))[1], id).toBe(0);
      ps.forEach(([, r], i) => errores(r).forEach((m) => { const [bueno, p] = nota(ok.map((o, j) => (j === i ? m : o))); expect(bueno, `${id} ${m}`).toBe(false); expect(p, `${id} ${m}`).toBeLessThan(1); expect(p * 4 % 1).toBe(0); }));
    }
  });
  it('a), b) and c) weigh the same', () => {
    const ps = partesSim['SIM1.9'], b = (...x: (0 | 1)[]) => puntosDe(ps, x.map((v) => [v === 1])); // a, b and two lines of c
    expect([b(1, 1, 1, 1), b(1, 1, 1, 0), b(1, 1, 0, 0), b(1, 0, 0, 0), b(0, 0, 1, 0), b(0, 0, 0, 0)]).toEqual([1, 0.75, 0.75, 0.25, 0.25, 0]);
    expect(puntosDe(partesSim['SIM1.7'], [[true, true], [true, true], [true, true], [true, true], [true], [true], null])).toBe(0.75); // seven lines, one empty
  });
});

describe('marking', () => {
  it('a line that is not finished has no marks, and the rest is marked', () => {
    expect(juez('E5.7', ['45', '', ''])).toEqual({ ok: false, falta: 2, bien: [[true], null, null], mensaje: 'Lo que has rellenado está bien. Te faltan 2 líneas.' });
    expect(juez('E5.7', ['45', '900', '']).mensaje).toBe('Lo que has rellenado está bien. Te falta 1 línea.');
    expect(juez('E5.7', ['45', '901', ''])).toMatchObject({ falta: 1, bien: [[true], [false], null], mensaje: 'Revisa lo que tiene ✗.' });
    expect(juez('E5.7', ['45', '901', '40500']).mensaje).toBe('Tienes bien 2 de 3. Revisa lo que tiene ✗.');
    expect(juez('E5.6', ['150|', ''], [false, false])).toEqual({ ok: false, falta: 2, bien: [null, null], mensaje: 'Falta algo por rellenar.' });
    expect(juez('E5.6', ['150|', '15000'], [false, true]).bien).toEqual([null, [true]]);
  });
  it('each known mistake gets its message', () => {
    for (const e of seed) for (const d of e.diagnosticos) {
      const ok = buenas(e.id), r = e.respuesta;
      const i = partes[e.id].findIndex(([, x]) => (r.tipo === 'numero' ? typeof x === 'string' && valoresDe(x).some((v) => Math.abs(v - r.valor) < 1e-3 * Math.max(1, Math.abs(v))) : true));
      const x = partes[e.id][i][1], malo = typeof x !== 'string' ? String(d.valor) : typeof d.valor === 'number' ? valoresDe(x).map((v, k) => (r.tipo === 'numero' && Math.abs(v - r.valor) < 1e-3 * Math.max(1, Math.abs(v)) ? String(d.valor) : cajas(x)[k])).join('|') : '10|−10';
      expect(juez(e.id, ok.map((o, k) => (k === i ? malo : o))).mensaje, `${e.id} ${d.valor}`).toBe(d.mensaje);
    }
  });
  it('a known mistake is only that in the box of the main result', () => expect(juez('E3.3', ['5/2', '0,4', '∞']).mensaje).toBe('Tienes bien 2 de 3. Revisa lo que tiene ✗.'));
  it('points and solutions in any order, factors too', () => {
    expect(juez('E1.6', ['2|-1/3']).ok).toBe(true); expect(juez('E1.4', ['1', '3|-2|-3']).ok).toBe(true); expect(juez('P7.5', ['2|1', '-2|-1', '-2|1|2|-1']).ok).toBe(true); expect(juez('E1.3', ['2|2|-2', '3|2|2|-1']).ok).toBe(true);
    expect(juez('P7.5', ['2|1', '-2|-1', '-2|-1|2|1']).ok).toBe(false); expect(juez('E1.6', ['2|2']).ok).toBe(false);
  });
  it('rounded results need three right figures; the rest are exact', () => {
    for (const [v, ok] of [['7154,18', true], ['7154', true], ['7.154,2', true], ['7100', false]] as const) expect(juez('E6.13', [v]).ok, v).toBe(ok);
    for (const [v, ok] of [['46/3', true], ['15,3', true], ['15,33', true], ['15', false]] as const) expect(juez('E6.14', ['16', v]).ok, v).toBe(ok);
    expect(juez('E5.6', ['150|100', '15001']).ok).toBe(false); expect(juez('E5.6', ['150|100', '15 000']).ok).toBe(true); expect(juez('P7.3', ['240', '45/4', '0,74']).ok).toBe(true);
  });
  it('forgetting + C is right, with a warning', () => { expect(juez('E6.5', ['(3x^2+1)^5/5']).aviso).toContain('+ C'); expect(juez('E6.5', ['(3x^2+1)^5/5 + C']).aviso).toBeUndefined(); });
  it('conValores puts the numbers of the student in the line', () => { expect(resuelta(conValores('⟦10⟧x ⟦±−15⟧', ['7', '−2']))).toBe('7x − 2'); expect(leeNumero('1/0')).toBeNull(); });
});

describe('formulas in plain text', () => {
  const t = (s: string) => formula(s).replace(/<span class="sr-only">.*?<\/span>/g, '').replace(/\u00a0/g, ' ');
  it('fractions lose the brackets that only held them together', () => {
    expect(t('(x² − 1)/(x + 2)')).toBe('<span class="mt-fr"><span>x² − 1</span><span>x + 2</span></span>');
    expect(t('y = 3x/2 + 1')).toBe('<span class="mt-u">y = <span class="mt-fr"><span>3x</span><span>2</span></span> + 1</span>');
  });
  it('plain numbers, units and words stay on the line', () => { for (const s of ['1/2', '15/27 €', '20 €/mes', '90 km/h', 'y/o', '(pp. 47/58)']) expect(t(s), s).toBe(s); });
  it('exponents, subscripts, limits, sums and matrices', () => {
    expect(t('x^{0.3}')).toBe('x<sup class="mt-p">0.3</sup>'); expect(t('f_x')).toBe('f<sub class="mt-p">x</sub>'); expect(t('lím_{x→3} f(x)')).toBe('lím<sub class="mt-p">x→3</sub> f(x)');
    expect(t('Σ_{k=1}^{5} k')).toContain('mt-suma'); expect((t('[[1, −2], [3, 0]]').match(/<span>/g) ?? []).length).toBe(4); expect(t('√(x + 1)')).toContain('mt-raiz');
    expect((t('√50 − 2√8 + 6√x − √(4 − x²)').match(/mt-raiz/g) ?? []).length).toBe(4); // the brackets are only needed around more than one thing
  });
  it('the rest is only escaped', () => expect(t('a < b & "c"')).toBe('a &lt; b &amp; &quot;c&quot;'));
  it('no code is left in the exercises', () => {
    for (const e of seed) for (const s of [e.enunciado, e.planteamiento, e.resultado, e.interpretacion ?? '', ...e.pistas.map((p) => p.texto), ...e.pasos.map((p) => p.expr), ...e.otrasVias.flatMap((o) => o.pasos.map((p) => p.expr))]) expect(mathHtml(s).replace(/<[^>]*>/g, ''), `${e.id}: ${s}`).not.toMatch(/_\{|\^\{|\[\[|\]\]|[a-z]_[a-z]/);
  });
  it('lines do not break inside an interval, after a sign or before a unit', () => {
    expect(unido('en (−∞, 3)')).toBe('en (−∞,\u00a03)'); expect(unido('3x − 5')).toBe('3x −\u00a05'); expect(unido('4x³ · 2x')).toBe('4x³\u00a0·\u00a02x'); expect(unido('Tema 4 · Sesión 2')).toBe('Tema 4 ·\u00a0Sesión 2'); expect(unido('con x = −5')).toBe('con x\u00a0=\u00a0−5'); expect(unido('20 €')).toBe('20\u00a0€');
  });
});

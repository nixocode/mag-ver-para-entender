// The answer pad: the formula editor, the number boxes and the interval builder, up to the text that check.ts marks.
import { describe, expect, it } from 'vitest';
import { create, all, type MathNode } from 'mathjs';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand } from '../../scripts/import_seed';
import { Ejercicio } from '@/content/schemas';
import { completa, lista, primerHueco, pulsa, texto, VACIO, type Estado } from '@/components/respuesta/formula';
import { limpia, vacia } from '@/components/respuesta/numeros';
import { textoDe } from '@/components/respuesta/Intervalo';
import { comprobar, equivalentes } from '@/lib/check';

const math = create(all, {});
const teclea = (ks: string[], e: Estado = VACIO) => ks.reduce(pulsa, e);
const escribe = (s: string) => teclea([...s]);
const seed = (YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as unknown[]).map((e) => Ejercicio.parse(expand(e as never)));

/** The buttons someone would press for a formula: structures from the keypad, and → to leave each slot. */
function teclas(n: MathNode): string[] {
  const x = n as unknown as { type: string; fn: { name: string } & string; op: string; args: MathNode[]; name: string; value: number; content: MathNode };
  const grupo = (m: MathNode): string[] => (/^(Operator|Parenthesis)/.test(m.type) ? ['(', ...teclas((m as unknown as { content?: MathNode }).content ?? m), ')'] : teclas(m));
  switch (x.type) {
    case 'ConstantNode': return [...String(x.value).replace('.', ',')];
    case 'SymbolNode': return [x.name];
    case 'ParenthesisNode': return ['(', ...teclas(x.content), ')'];
    case 'FunctionNode': return [{ sqrt: 'raiz', log: 'ln', exp: 'exp' }[x.fn.name as 'sqrt']!, ...teclas(x.args[0]), 'dcha'];
    case 'OperatorNode': {
      const [a, b] = x.args;
      if (x.op === '^') return [...grupo(a), 'pot', ...teclas(b), 'dcha'];
      if (x.op === '/') return ['frac', ...teclas(a), 'dcha', ...teclas(b), 'dcha'];
      if (!b) return ['−', ...grupo(a)];
      return [...teclas(a), x.op === '*' ? '·' : x.op === '-' ? '−' : '+', ...(x.op === '-' ? grupo(b) : teclas(b))];
    }
  }
  throw new Error(x.type);
}

describe('formula editor', () => {
  const formulas = seed.filter((e) => e.respuesta.tipo === 'expresion');
  it('there are formulas to try', () => expect(formulas.length).toBeGreaterThanOrEqual(17));
  for (const e of formulas) it(`${e.id}: its answer can be written with the buttons`, () => {
    const r = e.respuesta as Extract<typeof e.respuesta, { tipo: 'expresion' }>, st = teclea(teclas(math.parse(r.valor)));
    expect(completa(st.raiz), texto(st.raiz)).toBe(true);
    expect(st.ruta).toEqual([]);
    expect(comprobar(texto(st.raiz), r, e.diagnosticos, {}).ok, texto(st.raiz)).toBe(true);
    // the cursor goes through every position and back, and deleting ends with nothing
    let a = pulsa(st, 'ini'), n = 0; while (JSON.stringify([a.ruta, a.i]) !== JSON.stringify([st.ruta, st.i])) { a = pulsa(a, 'dcha'); expect(++n).toBeLessThan(200); }
    for (let k = 0; k < n; k++) { expect(a.i).toBeLessThanOrEqual(lista(a.raiz, a.ruta).length); a = pulsa(a, 'izda'); } expect([a.ruta, a.i]).toEqual([[], 0]);
    let b = st; for (let k = 0; k < 200 && b.raiz.length; k++) b = pulsa(b, 'borra'); expect(b).toEqual(VACIO);
  });
  it.each([
    ['3x^2+5x-1', '3*x^(2)+5*x-1'], ['10x(x^2+1)^4', '10*x*(x^(2)+1)^(4)'], ['(x+1)/(x-2)', '((x+1)/((x-2)))'], ['sqrt(x+1)', 'sqrt(x+1)'], ['3ln(x)', '3*ln(x)'], ['e^(2x)', 'e^((2*x))'],
    ['x^(3/2)+1', 'x^((((3)/(2))))'], ['2,5x', '2.5*x'], ['-x', '-x'], ['x^-3+2', 'x^(-3)+2'], ['5+7/x', '5+((7)/(x))'],
  ])('typed on a keyboard: %s', (s, t) => expect(texto(escribe(s).raiz).startsWith(t), texto(escribe(s).raiz)).toBe(true));
  it('a sign after a power goes back to the line, inside a bracket it stays', () => {
    expect(texto(escribe('x^2+1').raiz)).toBe('x^(2)+1');
    expect(texto(escribe('x^(n+1)+2').raiz)).toBe('x^((n+1))+2');
  });
  it('the fraction takes the term on its left, without its brackets', () => {
    expect(texto(teclea(['4', '+', '3', 'x', 'cuad', 'frac', '2']).raiz)).toBe('4+((3*x^(2))/(2))');
    expect(escribe('(x+1)/').raiz[0]).toMatchObject({ t: 'fr', a: [{ c: 'x' }, { c: '+' }, { c: '1' }] });
    expect(texto(escribe('(x+1)(x+2)/3').raiz)).toBe('(((x+1)*(x+2))/(3))');
  });
  it('deleting right after "/" gives the term back', () => expect(texto(teclea(['3', 'x', 'frac', 'borra']).raiz)).toBe('3*x'));
  it('up and down change between numerator and denominator', () => expect(texto(teclea(['frac', '1', 'abajo', '2', 'arriba', '3']).raiz)).toBe('((13)/(2))'));
  it('+ C always goes at the end', () => { const s = teclea(['frac', 'x', 'dcha', '2', 'masC']); expect(texto(s.raiz)).toBe('((x)/(2))+C'); expect(comprobar(texto(s.raiz), { tipo: 'expresion', valor: 'x/2', variables: ['x'] }, [], { primitiva: true })).toEqual({ ok: true, aviso: undefined }); });
  it('says what is unfinished, and where', () => {
    for (const s of ['', '3+', '(x+1', 'x^', '4/', 'sqrt(', '·3', '3+·2', '()', ',', '1,2,3', '4,']) expect(completa(escribe(s).raiz), s).toBe(false);
    for (const s of ['3', '-3', 'x^-1', '(x+1)', '2(-3)', '3·-2'.replace('·-', '(-') + ')']) expect(completa(escribe(s).raiz), s).toBe(true);
    expect(primerHueco(escribe('2+x/').raiz)).toEqual([[2, 'b']]); expect(primerHueco(escribe('x+1').raiz)).toBeNull();
  });
  it('never breaks, whatever is pressed', () => {
    const ks = [...'0123456789,+−·()xyeC'].concat(['pot', 'cuad', 'frac', 'raiz', 'ln', 'exp', 'masC', 'borra', 'borra', 'izda', 'dcha', 'arriba', 'abajo', 'ini', 'fin']);
    let x = 7; const r = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
    for (let g = 0; g < 400; g++) { let e = VACIO; for (let k = 0; k < 40; k++) { e = pulsa(e, ks[Math.floor(r() * ks.length)]); const l = lista(e.raiz, e.ruta); expect(Array.isArray(l) && e.i >= 0 && e.i <= l.length).toBe(true); } if (completa(e.raiz)) expect(() => math.parse(texto(e.raiz).replace(/\bln\b/g, 'log')), texto(e.raiz)).not.toThrow(); }
  });
});

describe('number boxes', () => {
  it('a minus flips the sign wherever it is typed', () => {
    expect(limpia('-5', '5')).toBe('−5'); expect(limpia('5-', '5')).toBe('−5'); expect(limpia('−5-', '−5')).toBe('5'); expect(limpia('5', '−5')).toBe('5'); expect(limpia('+5', '−5', '5')).toBe('5');
    expect(limpia('5-', '5', '5')).toBe('−5'); expect(limpia('56', '−5', '5')).toBe('−56'); // a box whose sign is a button
  });
  it('keeps digits, decimals and fractions, and ∞ only where it makes sense', () => {
    expect(limpia('1a/2x', '')).toBe('1/2'); expect(limpia('0,5', '0,')).toBe('0,5'); expect(limpia('∞', '')).toBe(''); expect(limpia('3∞', '3', '3', true)).toBe('∞'); expect(limpia('∞4', '∞', '∞', true)).toBe('4'); expect(limpia('−∞-', '−∞', '−∞', true)).toBe('∞');
    expect(vacia('−')).toBe(true); expect(vacia('−3')).toBe(false); expect(vacia('∞')).toBe(false);
  });
});

describe('intervals and the rest of the checker', () => {
  const t = (ai: boolean, a: string, b: string, bi: boolean) => ({ ai, a, b, bi });
  it('the interval builder writes what the checker reads', () => {
    expect(textoDe([t(true, '−∞', '3', true)])).toBe('(−∞, 3]'); expect(textoDe([t(false, '−∞', '', false)])).toBe('');
    expect(comprobar(textoDe([t(true, '2', '5', false), t(false, '5', '∞', false)]), { tipo: 'intervalo', valor: '[2,5) U (5,inf)' }).ok).toBe(true);
    expect(comprobar(textoDe([t(false, '5', '∞', false), t(true, '2', '5', false)]), { tipo: 'intervalo', valor: '[2,5) U (5,inf)' }).ok).toBe(true);
    expect(comprobar(textoDe([t(false, '2', '5', false), t(false, '5', '∞', false)]), { tipo: 'intervalo', valor: '[2,5) U (5,inf)' }).ok).toBe(false);
    expect(comprobar(textoDe([t(false, '1/2', '3', true)]), { tipo: 'intervalo', valor: '(0.5,3]' }).ok).toBe(true);
    for (const e of seed) if (e.respuesta.tipo === 'intervalo') { expect(comprobar(e.respuesta.valor, e.respuesta).ok).toBe(true); expect(comprobar('(0, 1)', e.respuesta).ok).toBe(false); }
  });
  it('a known mistake is recognised however it is written', () => {
    const e = seed.find((x) => x.id === 'E4.6')!, s = teclea(['5', '(', 'x', 'cuad', '+', '1', ')', 'pot', '4']);
    expect(comprobar(texto(s.raiz), e.respuesta, e.diagnosticos).mensaje).toBe(e.diagnosticos[0].mensaje);
  });
  it('equivalentes still tells a constant apart', () => expect(equivalentes('x^2+1', 'x^2', ['x'])).toBe(false));
});

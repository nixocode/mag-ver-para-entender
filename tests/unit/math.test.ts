import { describe, expect, it } from 'vitest';
import { formula as dibuja } from '@/lib/formulas';
import { mathHtml } from '@/lib/math';
import { lecciones } from '@/lessons';

const nb = (s: string) => s.replace(/\u00a0/g, ' ').replace(/\u2060/g, ''), formula = (s: string) => nb(dibuja(s));
const texto = (html: string) => html.replace(/<span class="katex">[\s\S]*?<\/math><\/span>[\s\S]*?(?=<\/span><\/span>|$)/g, '').replace(/<[^>]+>/g, '');
/** Every text of the lessons that goes through mathHtml(). */
function textos(x: unknown, out: string[] = []): string[] {
  if (typeof x === 'string') out.push(x); else if (Array.isArray(x)) x.forEach((y) => textos(y, out)); else if (x && typeof x === 'object') Object.values(x).forEach((y) => textos(y, out));
  return out;
}

describe('mathHtml', () => {
  it('bold can go around a formula', () => {
    const h = mathHtml('deriva **tratando $y$ como un número fijo**; después');
    expect(h).toMatch(/<strong>tratando .*katex.* como un número fijo<\/strong>/); expect(h).not.toContain('**');
  });
  it('a formula keeps its bracket and its comma', () => expect(mathHtml('existen $f_x$, $f_y$ y ($k \\neq 0$).').match(/class="mt-u"/g)).toHaveLength(2));
  it('a line ends after ⇒, = or +, never inside a bracket, and leaves no short piece alone', () => {
    const partes = (s: string) => { // what is between the places where a line may end
      const h = mathHtml(`$${s}$`).split('katex-html')[1], out = ['']; let d = 0, atomo = -1;
      for (const m of h.slice(h.indexOf('>') + 1).matchAll(/<(\/?)(span|wbr)\b[^>]*>|[^<>]+/g)) {
        if (m[2] === 'wbr') { if (atomo < 0) out.push(''); } else if (!m[2]) out[out.length - 1] += m[0].replace(/\u200b/g, '');
        else if (m[1]) { if (--d === atomo) atomo = -1; } else { if (atomo < 0 && m[0].includes('"mt-t"')) atomo = d; d++; }
      }
      return out;
    };
    expect(partes('x = -3')).toEqual(['x=−3']); expect(partes('- \\to +')).toEqual(['−→+']);
    expect(partes('2q_1 = \\lambda = 4q_2 \\Rightarrow q_1 = 2q_2 + 300')).toEqual(['2q1=λ=4q2⇒', 'q1=2q2+300']);
    expect(partes('L = q_1^2 + 2q_2^2 + 100 - \\lambda(q_1 + q_2 - 300)')).toEqual(['L=q12+', '2q22+', '100−', 'λ(q1+q2−300)']);
    expect(partes('P(20, 10) = 240 - 160 + 150 = 1230 - 100')).toEqual(['P(20,10)=', '240−160+150=', '1230−100']);
    for (const l of lecciones) for (const t of textos(l)) for (const m of t.matchAll(/\$([^$]+)\$/g)) {
      const ps = partes(m[1]), todo = ps.join(''); let i = 0;
      for (const p of ps.slice(0, -1)) { // a line that ends inside a bracket: only when the bracket does not fit on a line
        i += p.length; let d = 0, ini = -1, j = 0;
        for (; j < todo.length; j++) { if ('(['.includes(todo[j])) { if (!d++) ini = j; } else if (')]'.includes(todo[j]) && !--d) { if (j >= i) break; ini = -1; } if (j >= i && !d) break; }
        if (ini >= 0 && ini < i) expect(j - ini, `${m[1]} → ${ps.join(' / ')}`).toBeGreaterThan(14);
      }
    }
  });
  it('escapes what is not a formula', () => expect(nb(mathHtml('a < b & $x$'))).toMatch(/^a &lt; b &amp; /));
});

describe('formulas in plain text', () => {
  it('a fraction of brackets is drawn, and a drawn fraction loses the brackets around it', () => {
    expect(formula('= [(x − 3)(x + 3)] / [(x + 2)(x + 3)]')).toBe('= <span class="mt-fr"><span>(x − 3)(x + 3)</span><span class="sr-only"> / </span><span>(x + 2)(x + 3)</span></span>');
    expect(formula('[(x² − 9)/(x + 1)] ÷ [x/2]')).not.toMatch(/[[\]]/);
    expect(formula('en [0, 6]')).toBe('en [0, 6]');
  });
  it('0/0 and k/0 stay on the line', () => { for (const s of ['0/0', 'k/0']) expect(formula(s)).toBe(s); });
});

describe('texts of the lessons', () => {
  it('no code is left in them, and no dot between two formulas, which would read as a product', () => {
    for (const l of lecciones) for (const s of textos(l)) { expect(texto(mathHtml(s)), s).not.toMatch(/\*\*|_\{|\^\{/); expect(s, l.slug).not.toMatch(/\$ · \$/); }
  });
});

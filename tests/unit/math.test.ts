import { describe, expect, it } from 'vitest';
import { formula } from '@/lib/formulas';
import { mathHtml } from '@/lib/math';
import { lecciones } from '@/lessons';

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
  it('a short formula keeps its bracket and its comma; a long one can still break', () => {
    expect(mathHtml('existen $f_x$, $f_y$ y ($k \\neq 0$).').match(/class="mt-u"/g)).toHaveLength(2);
    expect(mathHtml('($x^2 + bx + c = (x + m)(x + n) = 0$).')).not.toContain('mt-u');
  });
  it('escapes what is not a formula', () => expect(mathHtml('a < b & $x$')).toMatch(/^a &lt; b &amp; /));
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

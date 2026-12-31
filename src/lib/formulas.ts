// Maths written as plain text ("(x² − 1)/(x + 2)", "x^{0.3}", "lím_{x→3}", "f_x", "[[1, 2], [3, 4]]") drawn the way it is written by hand.
// Returns HTML with the classes of formulas.css. Everything that is not a formula is only escaped.
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Item = { s: string; html: string; m: boolean; dentro?: string; fr?: boolean }; // m: can be part of a fraction; dentro: what a bracket holds; fr: a fraction already drawn
/** The root sign: a drawing that grows with what is under it, and the character for screen readers and for copying. */
export const TRAZO_RAIZ = 'M.7 14.500 3 13l3.200 9.700L12 .8';
const raiz = (dentro: string) => `<span class="mt-raiz"><svg viewBox="0 0 12 24" preserveAspectRatio="none" aria-hidden="true"><path d="${TRAZO_RAIZ}"/></svg><span class="sr-only">√</span><span>${dentro}</span></span>`;
const PAR: Record<string, string> = { '(': ')', '[': ']', '{': '}' };
/** Index of the bracket that closes the one at i, or −1. */
function cierra(s: string, i: number): number {
  for (let d = 0, j = i; j < s.length; j++) { if (s[j] === s[i]) d++; else if (s[j] === PAR[s[i]] && --d === 0) return j; }
  return -1;
}
const fraccion = (a: string, b: string) => `<span class="mt-fr"><span>${a}</span><span class="sr-only"> / </span><span>${b}</span></span>`;
const matriz = (filas: string[][]) => `<span class="mt-mat" role="img" aria-label="matriz: ${esc(filas.map((f) => f.join(', ')).join('; '))}" style="grid-template-columns:repeat(${filas[0].length},auto)">${filas.flat().map((v) => `<span>${esc(v)}</span>`).join('')}</span>`;

function items(s: string): Item[] {
  const out: Item[] = [], RE = /^(?:\d{1,3}(?:[ \u00a0\u202f]\d{3})+(?:[.,]\d+)?(?!\d)|\d+(?:[.,]\d+)?|\p{L}+|[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺ⁿˣ₀-₉′″ₓᵢⱼₙ]+)/u;
  for (let i = 0; i < s.length;) {
    const r = s.slice(i), mat = /^\[(\[[^[\]]+\](?:,[ \u00a0]?\[[^[\]]+\])*)\]/.exec(r), sum = /^Σ_\{([^{}]*)\}\^\{([^{}]*)\}/.exec(r), sub = /^([\p{L}λ])_([A-Za-z]{1,2})(?!\p{L})/u.exec(r);
    if (mat) { out.push({ s: mat[0], html: matriz(mat[1].slice(1, -1).split(/\],[ \u00a0]?\[/).map((f) => f.split(/,[ \u00a0]?/))), m: false }); i += mat[0].length; continue; }
    if (sum) { out.push({ s: sum[0], html: `<span class="mt-suma"><span aria-hidden="true">${esc(sum[2])}</span><span class="mt-suma__s"><span aria-hidden="true">Σ</span><span class="sr-only">suma desde ${esc(sum[1])} hasta ${esc(sum[2])} de </span></span><span aria-hidden="true">${esc(sum[1])}</span></span>`, m: false }); i += sum[0].length; continue; }
    if (sub && !/\p{L}$/u.test(s.slice(0, i))) { out.push({ s: sub[0], html: `${sub[1]}<sub class="mt-p">${sub[2]}</sub>`, m: true }); i += sub[0].length; continue; }
    const pot = /^\^(√?\w)(?!\w)/.exec(r); if (pot) { out.push({ s: pot[0], html: `<sup class="mt-p">${pot[1]}</sup>`, m: true }); i += pot[0].length; continue; }
    const c = s[i], j = c in PAR ? cierra(s, i) : (c === '^' || c === '_' || c === '√') && s[i + 1] in PAR ? cierra(s, i + 1) : -1;
    if ((c === '^' || c === '_') && s[i + 1] === '{' && j > 0) { const t = c === '^' ? 'sup' : 'sub'; out.push({ s: s.slice(i, j + 1), html: `<${t} class="mt-p">${formula(s.slice(i + 2, j))}</${t}>`, m: true }); i = j + 1; continue; }
    if (c === '√' && j > 0) { out.push({ s: s.slice(i, j + 1), html: raiz(formula(s.slice(i + 2, j))), m: true }); i = j + 1; continue; }
    const rz = /^√(\d+(?:[.,]\d+)?|\p{L})(?![\p{L}\d⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀-₉^_])/u.exec(r); if (rz) { out.push({ s: rz[0], html: raiz(rz[1]), m: true }); i += rz[0].length; continue; }
    if (c in PAR && j > 0) {
      const d = s.slice(i + 1, j), dd = dibuja(d), sola = c === '[' && dd.length === 1 && dd[0].fr; // [a/b] ÷ [c/d]: a drawn fraction needs no brackets
      out.push({ s: s.slice(i, j + 1), html: sola ? dd[0].html : esc(c) + une(dd) + esc(s[j]), m: c !== '{', dentro: d }); i = j + 1; continue;
    }
    const w = RE.exec(r)?.[0] ?? (c === '√' ? c : '');
    if (w) { out.push({ s: w, html: esc(w), m: !/^\p{L}{3,}$/u.test(w) || w === 'sen' || w === 'cos' }); i += w.length; continue; }
    out.push({ s: c, html: esc(c), m: c === '\u2060' }); i++;
  }
  return out;
}

/** Plain numbers ("1/2", "15/27"), "0/0", "k/0" and units ("€/mes", "km/h") stay on the line. */
const apila = (a: string, b: string) => /[\p{L}√([]/u.test(a.replace(/^\(([\d.,/ ]+)\)$/, '$1') + b.replace(/^\(([\d.,/ ]+)\)$/, '$1')) && !/^(y\/o|km\/h|c\/u|\p{L}\/0|[TSPE]\d+\/.*)$/u.test(`${a}/${b}`);
/** Where a line must not end: inside an interval or a short bracket, between f′ and (x), before € % and ✓, after an operator ("3x −" and then "5" reads as +5), inside a product, and around the = of "x = 5". */
export const unido = (t: string) => t.replace(/([([][^()[\]\s]{1,12}), ([^()[\]\s]{1,12}[)\]])/g, '$1,\u00a0$2').replace(/\([^()\n]{3,18}\)/g, (p) => (/ [+−·=<>≤≥] /.test(p) ? p.replace(/ /g, '\u00a0') : p))
  .replace(/′\(/g, '′\u2060(').replace(/ (?=[€%✓]|MWh)/g, '\u00a0').replace(/ ([+−·=<>≤≥≈≠→⇒⟹]) (?=\S)/g, ' $1\u00a0').replace(/ ·\u00a0(?=[\d(√]|\p{L}{1,2}(?!\p{L}))/gu, '\u00a0·\u00a0')
  .replace(/((?:^|[\s(])[a-zA-Zλ][₀-₉]?(?:′*\u2060?\([^()\s]{1,6}\))?) ([=<>≤≥]\u00a0)/g, '$1\u00a0$2').replace(/^ (=\u00a0−?[\d.,]*\d(?![^\s.,;:?)]))/, '\u00a0$1');
/** What touches a fraction, a root or a matrix without a plain space ("5√2", "= x/2") stays on its line, and so does (x + 1) next to (x + 2). */
const une = (it: Item[]) => {
  const out: string[] = []; let junto: Item[] = [];
  const cierra = () => { if (junto.length) { const h = junto.map((x, i) => (i && x.s[0] === '(' && junto[i - 1].s.endsWith(')') ? '\u2060' : '') + x.html).join(''); out.push(junto.length > 1 && junto.some((x) => x.html.startsWith('<span class="mt-')) ? `<span class="mt-u">${h}</span>` : h); } junto = []; };
  for (const x of it) if (x.s === ' ') { cierra(); out.push(' '); } else junto.push(x);
  cierra(); return out.join('');
};
/** "18q − 7200" is not cut in two either, if it is short: the line ends before the =. */
export const lados = (s: string) => s.replace(/[^\s]+(?: [+−·]\u00a0[^\s]+)+/g, (p) => (p.length <= 18 ? p.replace(/ /g, '\u00a0') : p));
export const formula = (s: string): string => une(dibuja(lados(unido(s))));
function dibuja(s: string): Item[] {
  const it = items(s.replace(/([)\]]) \/ (?=[([])/g, '$1/'));
  for (let k = 1; k < it.length - 1; k++) {
    if (it[k].s !== '/') continue;
    let a = k, b = k; while (a > 0 && it[a - 1].m) a--; while (b < it.length - 1 && it[b + 1].m) b++;
    if (a === k || b === k) continue;
    const N = it.slice(a, k), D = it.slice(k + 1, b + 1), txt = (x: Item[]) => x.map((y) => y.s).join(''), dib = (x: Item[]) => (x.length === 1 && x[0].dentro !== undefined ? formula(x[0].dentro) : x.map((y) => y.html).join(''));
    if (!apila(txt(N), txt(D))) continue;
    it.splice(a, b - a + 1, { s: txt(it.slice(a, b + 1)), html: fraccion(dib(N), dib(D)), m: false, fr: true }); k = a;
  }
  return it;
}

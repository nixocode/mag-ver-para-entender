// Maths written as plain text ("(x² − 1)/(x + 2)", "x^{0.3}", "lím_{x→3}", "f_x", "[[1, 2], [3, 4]]") drawn the way it is written by hand.
// Returns HTML with the classes of formulas.css. Everything that is not a formula is only escaped.
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

type Item = { s: string; html: string; m: boolean; dentro?: string }; // m: can be part of a fraction; dentro: what a bracket holds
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
    const r = s.slice(i), mat = /^\[(\[[^[\]]+\](?:, ?\[[^[\]]+\])*)\]/.exec(r), sum = /^Σ_\{([^{}]*)\}\^\{([^{}]*)\}/.exec(r), sub = /^([\p{L}λ])_([A-Za-z]{1,2})(?!\p{L})/u.exec(r);
    if (mat) { out.push({ s: mat[0], html: matriz(mat[1].slice(1, -1).split(/\], ?\[/).map((f) => f.split(/, ?/))), m: false }); i += mat[0].length; continue; }
    if (sum) { out.push({ s: sum[0], html: `<span class="mt-suma"><span aria-hidden="true">${esc(sum[2])}</span><span class="mt-suma__s"><span aria-hidden="true">Σ</span><span class="sr-only">suma desde ${esc(sum[1])} hasta ${esc(sum[2])} de </span></span><span aria-hidden="true">${esc(sum[1])}</span></span>`, m: false }); i += sum[0].length; continue; }
    if (sub && !/\p{L}$/u.test(s.slice(0, i))) { out.push({ s: sub[0], html: `${sub[1]}<sub class="mt-p">${sub[2]}</sub>`, m: true }); i += sub[0].length; continue; }
    const pot = /^\^(√?\w)(?!\w)/.exec(r); if (pot) { out.push({ s: pot[0], html: `<sup class="mt-p">${pot[1]}</sup>`, m: true }); i += pot[0].length; continue; }
    const rz = /^√(\d+(?:[.,]\d+)?|\p{L})(?![\p{L}\d²³⁴^])/u.exec(r); if (rz) { out.push({ s: rz[0], html: raiz(rz[1]), m: true }); i += rz[0].length; continue; }
    const c = s[i], j = c in PAR ? cierra(s, i) : (c === '^' || c === '_' || c === '√') && s[i + 1] in PAR ? cierra(s, i + 1) : -1;
    if ((c === '^' || c === '_') && s[i + 1] === '{' && j > 0) { const t = c === '^' ? 'sup' : 'sub'; out.push({ s: s.slice(i, j + 1), html: `<${t} class="mt-p">${formula(s.slice(i + 2, j))}</${t}>`, m: true }); i = j + 1; continue; }
    if (c === '√' && j > 0) { out.push({ s: s.slice(i, j + 1), html: raiz(formula(s.slice(i + 2, j))), m: true }); i = j + 1; continue; }
    if (c in PAR && j > 0) { const d = s.slice(i + 1, j); out.push({ s: s.slice(i, j + 1), html: esc(c) + formula(d) + esc(s[j]), m: c !== '{', dentro: d }); i = j + 1; continue; }
    const w = RE.exec(r)?.[0] ?? (c === '√' ? c : '');
    if (w) { out.push({ s: w, html: esc(w), m: !/^\p{L}{3,}$/u.test(w) || w === 'sen' || w === 'cos' }); i += w.length; continue; }
    out.push({ s: c, html: esc(c), m: false }); i++;
  }
  return out;
}

/** Plain numbers ("1/2", "15/27") and units ("€/mes", "km/h") stay on the line. */
const apila = (a: string, b: string) => /[\p{L}√([]/u.test(a.replace(/^\(([\d.,/ ]+)\)$/, '$1') + b.replace(/^\(([\d.,/ ]+)\)$/, '$1')) && !/^(y\/o|km\/h|c\/u|[TSPE]\d+\/.*)$/.test(`${a}/${b}`);
export function formula(s: string): string {
  const it = items(s);
  for (let k = 1; k < it.length - 1; k++) {
    if (it[k].s !== '/') continue;
    let a = k, b = k; while (a > 0 && it[a - 1].m) a--; while (b < it.length - 1 && it[b + 1].m) b++;
    if (a === k || b === k) continue;
    const N = it.slice(a, k), D = it.slice(k + 1, b + 1), txt = (x: Item[]) => x.map((y) => y.s).join(''), dib = (x: Item[]) => (x.length === 1 && x[0].dentro !== undefined ? formula(x[0].dentro) : x.map((y) => y.html).join(''));
    if (!apila(txt(N), txt(D))) continue;
    it.splice(a, b - a + 1, { s: txt(it.slice(a, b + 1)), html: fraccion(dib(N), dib(D)), m: false }); k = a;
  }
  return it.map((x) => x.html).join('');
}

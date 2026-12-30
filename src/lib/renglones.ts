// Where a line of a KaTeX formula may end. KaTeX allows it after every =, · , + and −, also inside a bracket. Here its pieces are joined in groups, and a line only
// ends between two of them, at a <wbr>. A group is the whole formula, or what is between two ⇒, or one side of an =, or one term: the largest that fits on a phone.

type Pieza = { h: string; n: number; d: number; fin: string }; // n: its width in em; d: brackets it opens minus those it closes; fin: the sign at its end
const LINEA = 12; // em on a line of a phone
const NIVELES = [/[⇒⇔→⟹↔⟶]/, /[=<>≤≥≈≠≡∈]/, /[+−±]/, /./];

const suma = (ps: Pieza[]) => ps.reduce((a, p) => a + p.n, 0);
const junta = (ps: Pieza[]): Pieza => (ps.length < 2 ? ps[0] : { h: `<span class="mt-t">${ps.map((p) => p.h).join('<wbr>')}</span>`, n: suma(ps), d: ps.reduce((a, p) => a + p.d, 0), fin: ps.at(-1)!.fin });

/** Cuts a list after the pieces that end in one of these signs. Not inside a bracket, unless `dentro`. */
function corta(ps: Pieza[], signos: RegExp, dentro = false): Pieza[][] {
  const out: Pieza[][] = [[]]; let d = 0;
  ps.forEach((p, i) => { out.at(-1)!.push(p); d = Math.max(0, d + p.d); if ((!d || dentro) && signos.test(p.fin) && i < ps.length - 1) out.push([]); });
  return out;
}

function reparte(ps: Pieza[], nivel = 0): Pieza[] {
  if (ps.length < 2 || suma(ps) <= LINEA) return [junta(ps)];
  if (nivel === NIVELES.length) return suma(ps) < LINEA * 1.25 ? [junta(ps)] : corta(ps, NIVELES[2], true).map(junta); // a bracket much wider than the line
  const out = corta(ps, NIVELES[nivel]).flatMap((g) => reparte(g, nivel + 1)), caben = (i: number) => out.length > 1 && out.at(i)!.n + out.at(i + 1)!.n <= LINEA;
  if (caben(0) && out[0].n <= 4.5 && NIVELES[1].test(out[0].fin)) out.splice(0, 2, junta(out.slice(0, 2))); // "L =" is not left alone on a line
  if (caben(-2) && out.at(-1)!.n <= 3) out.splice(-2, 2, junta(out.slice(-2))); // nor is the 20 of "= 20"
  return out;
}

/** Width of a piece in em: its letters, and the spaces that KaTeX writes in the styles. Of what is stacked (fractions, exponents over subscripts, matrices) only the widest counts. */
export function ancho(html: string): number {
  const abiertas = [{ n: 0, f: 1, apila: false }];
  for (const [tag, texto] of html.replace(/&\w+;/g, '=').matchAll(/<[^>]*>|([^<]+)/g)) {
    const n = abiertas.at(-1)!;
    if (texto) for (const c of texto) n.n += LETRAS.find(([re]) => re.test(c))![1];
    else if (tag.startsWith('<span')) abiertas.push({
      n: [...tag.matchAll(/[ ";](?:margin-right|margin-left|padding-left|width):(-?[\d.]+)em/g)].reduce((a, m) => a + +m[1], tag.includes('nulldelimiter') ? 0.12 : 0),
      f: 0.4 + +(/reset-size6 size([1-6])/.exec(tag)?.[1] ?? 6) / 10, apila: /class="vlist/.test(tag),
    });
    else if (tag === '</span>' && abiertas.length > 1) { const { n: w, f } = abiertas.pop()!, m = abiertas.at(-1)!; m.n = m.apila ? Math.max(m.n, w * f) : m.n + w * f; }
  }
  return abiertas[0].n;
}
const LETRAS: [RegExp, number][] = [[/\u200b/, 0], [/[mw]/, 0.8], [/[\da-z]/, 0.5], [/[()]/, 0.39], [/[[\],;:.|∣!⋅]/, 0.28], [/[+−±=<>≤≥≈≡×]/, 0.78], [/[⇒⇔→⟹↔⟶∑←]/, 1.03], [/[⎛⎜⎝⎞⎟⎠]/, 0.88], [/\s/, 0.25], [/[A-ZΔ∇]/, 0.75], [/./su, 0.56]];

/** antes, despues: width in em of the ⇒ before the formula and of the ✓ after it, which stay on its line. */
export function renglones(html: string, antes = 0, despues = 0): string {
  const ini = html.indexOf('<span class="katex-base">'); if (ini < 0) return html;
  const ps: Pieza[] = [], RE = /<(\/?)span\b[^>]*>/g; let fin = ini, nivel = 0; RE.lastIndex = ini;
  for (let m; (m = RE.exec(html)) && (nivel += m[1] ? -1 : 1) >= 0;) { // KaTeX puts each piece in a .katex-base that ends in its sign
    if (nivel) continue;
    const h = html.slice(fin, RE.lastIndex), t = h.replace(/<[^>]*>|[\u200b\s]/g, ''); fin = RE.lastIndex;
    ps.push({ h: h.includes('mfrac') ? `<span class="mt-t mt-t--fr">${h}</span>` : h, n: ancho(h), d: (t.match(/[([]/g) ?? []).length - (t.match(/[)\]]/g) ?? []).length, fin: /[^\p{L}\p{N})\]}′|∣!.,;]$/u.exec(t)?.[0] ?? '' });
  }
  if (ps.length > 1 && /^.$/u.test(ps[0].h.replace(/<[^>]*>/g, ''))) ps.splice(0, 2, { ...ps[1], h: ps[0].h + ps[1].h, n: ps[0].n + ps[1].n }); // the = that opens a formula goes with what follows
  ps[0].n += antes; ps.at(-1)!.n += despues;
  return html.slice(0, ini) + reparte(ps).map((p) => p.h).join('<wbr>') + html.slice(fin);
}

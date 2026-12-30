// Answers written as number boxes: every symbol is already printed and only the numbers are missing.
// In the markup a box is ⟦value⟧. ⟦±value⟧ is a box in the middle of a sum: it carries its own sign (+/−). ⟦≈value⟧ is a rounded result: three right figures are enough.
import { iguales } from './evalua';

const NUM = '\\d+(?:,\\d+)?';

/** Reads what a student types: "−3", "0,5", "1/2", "1.250", "∞". */
export function leeNumero(raw: string): number | null {
  let s = raw.trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  if (/^[+-]?∞$/.test(s)) return s[0] === '-' ? -Infinity : Infinity;
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '');
  const m = /^([+-]?)(\d+(?:\.\d+)?|\.\d+)(?:\/(\d+(?:\.\d+)?))?$/.exec(s.replace(/,/g, '.'));
  if (!m || (m[3] && Number(m[3]) === 0)) return null;
  return (m[1] === '-' ? -1 : 1) * (Number(m[2]) / (m[3] ? Number(m[3]) : 1));
}

/** The values of the boxes, in order. */
export const valoresDe = (t: string): number[] => [...t.matchAll(/⟦±?≈?([^⟧]*)⟧/g)].map((m) => leeNumero(m[1])!);
/** The text with its boxes filled in, ready to read. */
export const resuelta = (t: string): string => t.replace(/⟦(±?)≈?(−?)([^⟧]*)⟧/g, (_, pm: string, s: string, v: string) => (pm ? `${s ? '−' : '+'} ${v}` : s + v).replace(/(\d+)\/(\d+)/, '[[$1//$2]]'));

/** The same text with what the student wrote in each box. */
export const conValores = (t: string, escrito: string[]): string => { let k = 0; return t.replace(/⟦(±?)≈?[^⟧]*⟧/g, (_, pm: string) => `⟦${pm}${escrito[k++] ?? ''}⟧`); };

/** Turns a written answer into boxes: "3x^{2} − 4x" → "⟦3⟧x^{2} ⟦±−4⟧x". With `exps`, exponents are boxes too. */
export function plantilla(s: string, exps = false): string | null {
  const fijo: string[] = [], guarda = (t: string) => { fijo.push(t); return String.fromCharCode(0xe000 + fijo.length - 1); };
  let t = s.replace(/([\^_])\{([^{}]*)\}/g, (m, c: string, d: string) => guarda(c === '^' && exps && /^−?\d+(\/\d+)?$/.test(d) ? `^{⟦${d}⟧}` : m));
  t = t.replace(/‖([^‖]+)‖/g, (_, d: string) => guarda(`‖${d.replace(/[^,;]+/g, (v) => `⟦${v}⟧`)}‖`));
  t = t.replace(/( ([+−]) |−|)\[\[(\d+)\/\/(\d+)\]\]/g, (_, a: string, sg: string | undefined, p: string, q: string) => (sg ? ` ${guarda(`⟦±${sg === '−' ? '−' : ''}${p}/${q}⟧`)}` : guarda(`⟦${a}${p}/${q}⟧`)));
  t = t.replace(new RegExp(`−\\[\\[(${NUM})`, 'g'), (_, v: string) => `[[${guarda(`⟦−${v}⟧`)}`); // −[[6//x]] = [[−6//x]]: the sign is part of the answer
  t = t.replace(new RegExp(` ([+−]) (${NUM})`, 'g'), (_, sg: string, v: string) => ` ${guarda(`⟦±${sg === '−' ? '−' : ''}${v}⟧`)}`);
  t = t.replace(new RegExp(`−?${NUM}`, 'g'), (v) => guarda(`⟦${v}⟧`));
  t = t.replace(/[\ue000-\uf8ff]/g, (c) => fijo[c.charCodeAt(0) - 0xe000]);
  return t.includes('⟦') ? t : null;
}

const cerca = (u: number | null, v: number, aprox = false) => u !== null && (u === v || Math.abs(u - v) <= (Number.isInteger(v) && !aprox ? 1e-9 * Math.max(1, Math.abs(v)) : aprox ? Math.max(0.0051, 0.005 * Math.abs(v)) : 0.0051));
/** Groups of boxes that can go in any order: "x = ⟦2⟧ y x = ⟦5⟧", "(⟦−2⟧, 0) y (⟦2⟧, 0)". */
function grupos(t: string): number[][] | null {
  const v = t.replace(/⟦[^⟧]*⟧/g, '⟦⟧'), partes = v.split(/^⟦⟧(?:(?:, | y )⟦⟧)+$/.test(v) ? /, | y / : /(?:, | y )(?=\(⟦|x = )/);
  if (partes.length < 2 || partes.some((p) => p !== partes[0])) return null;
  const k = partes[0].split('⟦').length - 1;
  return partes.map((_, i) => Array.from({ length: k }, (_, j) => i * k + j));
}

export type Correccion = { ok: boolean; casillas: boolean[] };
/** Marks the boxes. Pairs and points count in any order, and any expression worth the same is right. */
export function corrige(t: string, escrito: string[]): Correccion {
  const v = valoresDe(t), u = v.map((_, i) => leeNumero(escrito[i] ?? '')), aprox = [...t.matchAll(/⟦±?(≈?)/g)].map((m) => m[1] !== ''), casillas = v.map((x, i) => cerca(u[i], x, aprox[i]));
  if (casillas.every(Boolean)) return { ok: true, casillas };
  const g = grupos(t);
  if (g) {
    const libres = new Set(g.map((_, i) => i)), bien = v.map(() => false);
    for (const mio of g) for (const k of libres) if (mio.every((b, j) => cerca(u[b], v[g[k][j]]))) { libres.delete(k); mio.forEach((b) => { bien[b] = true; }); break; }
    return { ok: libres.size === 0, casillas: bien };
  }
  if (u.every((x): x is number => x !== null && Number.isFinite(x)) && !/[=,‖∞]/.test(t.replace(/^[a-zA-Z′()]+ = /, '').replace(/⟦[^⟧]*⟧/g, ''))) {
    const e = t.replace(/^[a-zA-Z′()]+ = /, '').replace(/ \+ C$/, '').replace(/ €$/, '');
    if (/[a-z]/.test(e.replace(/ln/g, '')) && iguales(e, e, u, v)) return { ok: true, casillas: v.map(() => true) };
  }
  return { ok: false, casillas };
}

// ── intervals ────────────────────────────────────────────────────────────────────────
export const esIntervalo = (s: string) => /^[[(][^()[\]]+, [^()[\]]+[\])]( ∪ |$)/.test(s) && !/ y /.test(s);
const normal = (s: string) => s.replace(/\s+/g, '').replace(/\+∞/g, '∞');
export const mismoIntervalo = (a: string, b: string) => normal(a) === normal(b);

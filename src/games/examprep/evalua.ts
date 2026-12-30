// Evaluates an expression written in the Exam prep markup ("3x^{2} − [[4//x]]") at a point.
// Small on purpose: the games use it to accept any answer that is worth the same, without loading mathjs.
type Scope = Record<string, number>;
const SUPER = '⁰¹²³⁴⁵⁶⁷⁸⁹';

/** `huecos` gives the value of each ⟦…⟧ in order. Returns NaN when the text can't be read. */
export function evalua(s: string, v: Scope = {}, huecos: number[] = []): number {
  let i = 0, h = 0;
  const salta = () => { while (s[i] === ' ' || s[i] === ' ') i++; };
  const es = (t: string) => { salta(); return s.startsWith(t, i); };
  const come = (t: string) => { if (!es(t)) return false; i += t.length; return true; };
  const pide = (t: string) => { if (!come(t)) throw new Error(`${t} @${i}`); };

  const hueco = () => { const j = s.indexOf('⟧', i); i = j + 1; return huecos[h++] ?? NaN; };
  function expr(): number {
    let t = 0;
    if (es('⟦±')) t = termino(hueco()); else t = come('−') ? -termino() : termino();
    for (;;) {
      if (es('⟦±')) t += termino(hueco());
      else if (come('+')) t += termino();
      else if (come('−')) t -= termino();
      else return t;
    }
  }
  /** Product with implicit multiplication. `ini`: a value already read (a signed box). */
  function termino(ini?: number): number {
    let t = ini === undefined ? factor() : ini;
    for (;;) {
      if (come('·')) t *= factor();
      else if (come(':') || (!es('//') && come('/'))) t /= factor();
      else if (empieza()) t *= factor();
      else return t;
    }
  }
  const empieza = () => { salta(); const c = s[i]; return c !== undefined && (/[0-9a-zA-Zλ(√]/.test(c) || s.startsWith('[[', i) || (c === '⟦' && s[i + 1] !== '±')); };
  function factor(): number {
    if (come('−')) return -factor();
    let b = base();
    for (;;) {
      if (come('^{')) { const e = expr(); pide('}'); b = b ** e; }
      else if (SUPER.includes(s[i] ?? '-')) { let e = ''; while (s[i] && SUPER.includes(s[i])) e += SUPER.indexOf(s[i++]); b = b ** Number(e); }
      else return b;
    }
  }
  function base(): number {
    salta();
    const num = /^\d+(?:,\d+)?/.exec(s.slice(i));
    if (num) { i += num[0].length; return Number(num[0].replace(',', '.')); }
    if (s[i] === '⟦') return hueco();
    if (come('[[')) { const a = expr(); pide('//'); const b = expr(); pide(']]'); return a / b; }
    if (come('√(')) { const a = expr(); pide(')'); return Math.sqrt(a); }
    if (come('ln|')) { const a = expr(); pide('|'); return Math.log(Math.abs(a)); }
    if (come('ln(')) { const a = expr(); pide(')'); return Math.log(a); }
    if (come('(')) { const a = expr(); pide(')'); return a; }
    if (come('|')) { const a = expr(); pide('|'); return Math.abs(a); }
    const c = s[i];
    if (c && /[a-zA-Zλ]/.test(c)) { i++; if (c in v) return v[c]; if (c === 'e') return Math.E; throw new Error(`${c}?`); }
    throw new Error(`@${i}`);
  }
  try { const r = expr(); salta(); return i === s.length ? r : NaN; } catch { return NaN; }
}

const PUNTOS = [0.37, 1.23, 2.71, 3.9, -0.61, -1.77, 5.1];
/** Are two expressions worth the same at every sample point where they exist? */
export function iguales(a: string, b: string, ha: number[] = [], hb: number[] = [], vars = ['x', 'y', 'q', 'k', 'u']): boolean {
  let usados = 0;
  for (let i = 0; i < PUNTOS.length; i++) {
    const sc = Object.fromEntries(vars.map((w, j) => [w, PUNTOS[(i + 3 * j) % PUNTOS.length]]));
    const x = evalua(a, sc, ha), y = evalua(b, sc, hb);
    if (Number.isNaN(x) && Number.isNaN(y)) continue;
    if (!(Math.abs(x - y) <= 1e-7 * Math.max(1, Math.abs(x), Math.abs(y)))) return false;
    usados++;
  }
  return usados >= 2;
}

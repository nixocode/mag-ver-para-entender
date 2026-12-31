// A small formula editor: fractions, powers, roots and logarithms are drawn, never typed as symbols.
// Pure functions over an immutable state, unit-tested in tests/unit/respuesta.test.ts.
export type Nodo = { t: 'c'; c: string } | { t: 'fr'; a: Nodo[]; b: Nodo[] } | { t: 'ex' | 'ra' | 'ln'; a: Nodo[] };
type Hueco = 'a' | 'b';
export type Ruta = [number, Hueco][];
/** `ruta`: from the root, which structure and which of its slots the cursor is in. `i`: position inside that list. */
export type Estado = { raiz: Nodo[]; ruta: Ruta; i: number };
export const VACIO: Estado = { raiz: [], ruta: [], i: 0 };

const de = (n: Nodo, h: Hueco): Nodo[] => (n.t === 'c' ? [] : n.t === 'fr' ? n[h] : n.a);
export const lista = (raiz: Nodo[], ruta: Ruta): Nodo[] => ruta.reduce((l, [k, h]) => de(l[k], h), raiz);
const con = (raiz: Nodo[], ruta: Ruta, nueva: Nodo[]): Nodo[] => {
  if (!ruta.length) return nueva;
  const [[k, h], ...resto] = ruta;
  return raiz.map((n, j) => (j === k ? ({ ...n, [h]: con(de(n, h), resto, nueva) } as Nodo) : n));
};
const car = (c: string): Nodo => ({ t: 'c', c });
const es = (n: Nodo | undefined, re: RegExp) => n?.t === 'c' && re.test(n.c);
const OPERADOR = /[+−·]/;

function pon(e: Estado, ns: Nodo[], entra?: Hueco): Estado {
  const l = lista(e.raiz, e.ruta), raiz = con(e.raiz, e.ruta, [...l.slice(0, e.i), ...ns, ...l.slice(e.i)]), j = e.i + ns.length;
  return entra ? { raiz, ruta: [...e.ruta, [j - 1, entra]], i: 0 } : { raiz, ruta: e.ruta, i: j };
}
/** Out of the current slot, to the right of its structure. */
const sal = (e: Estado): Estado => ({ raiz: e.raiz, ruta: e.ruta.slice(0, -1), i: e.ruta[e.ruta.length - 1][0] + 1 });
const padre = (e: Estado): Nodo | null => (e.ruta.length ? lista(e.raiz, e.ruta.slice(0, -1))[e.ruta[e.ruta.length - 1][0]] : null);
/** Is there a "(" still open to the left of the cursor, in its own list? */
const abierto = (e: Estado) => { let d = 0; for (const n of lista(e.raiz, e.ruta).slice(0, e.i)) d = es(n, /\(/) ? d + 1 : es(n, /\)/) ? Math.max(0, d - 1) : d; return d > 0; };
/** Exponents are short: a sign or a bracket after one goes back to the line. */
const finExponente = (e: Estado): Estado => { let x = e; while (padre(x)?.t === 'ex' && x.i > 0 && !es(lista(x.raiz, x.ruta)[x.i - 1], OPERADOR) && !abierto(x)) x = sal(x); return x; };
/** Where the term to the left of the cursor starts: what becomes the numerator. */
function termino(l: Nodo[], i: number): number {
  let d = 0, j = i;
  for (; j > 0; j--) { const n = l[j - 1]; if (es(n, /\)/)) d++; else if (es(n, /\(/)) { if (d === 0) break; d--; } else if (d === 0 && es(n, OPERADOR)) break; }
  return j;
}
const sinParentesis = (ns: Nodo[]): Nodo[] => {
  if (!es(ns[0], /\(/) || !es(ns[ns.length - 1], /\)/)) return ns;
  let d = 0; for (let k = 0; k < ns.length - 1; k++) { if (es(ns[k], /\(/)) d++; else if (es(ns[k], /\)/)) d--; if (d === 0) return ns; }
  return ns.slice(1, -1);
};

/** Words that turn into a structure once typed on a real keyboard. */
const PALABRAS: [string, 'ra' | 'ln'][] = [['sqrt', 'ra'], ['raiz', 'ra'], ['ln', 'ln']];
function palabra(e: Estado): Estado {
  const l = lista(e.raiz, e.ruta);
  for (const [p, t] of PALABRAS) {
    const ini = e.i - p.length;
    if (ini >= 0 && l.slice(ini, e.i).every((n, k) => n.t === 'c' && n.c.toLowerCase() === p[k])) return pon({ raiz: con(e.raiz, e.ruta, [...l.slice(0, ini), ...l.slice(e.i)]), ruta: e.ruta, i: ini }, [{ t, a: [] }], 'a');
  }
  return e;
}

/** One key: a character, or pot, cuad, frac, raiz, ln, exp, masC, borra, izda, dcha, arriba, abajo, ini, fin, limpia. */
export function pulsa(e: Estado, k: string): Estado {
  const l = lista(e.raiz, e.ruta), prev = l[e.i - 1];
  switch (k) {
    case 'pot': case '^': if (prev?.t === 'ex') return { ...e, ruta: [...e.ruta, [e.i - 1, 'a']], i: prev.a.length }; return prev && !es(prev, /[+−·(,]/) ? pon(e, [{ t: 'ex', a: [] }], 'a') : e;
    case 'cuad': return prev && prev.t !== 'ex' && !es(prev, /[+−·(,]/) ? pon(e, [{ t: 'ex', a: [car('2')] }]) : e;
    case 'frac': case '/': {
      const j = termino(l, e.i); if (j === e.i) return pon(e, [{ t: 'fr', a: [], b: [] }], 'a');
      return pon({ raiz: con(e.raiz, e.ruta, [...l.slice(0, j), ...l.slice(e.i)]), ruta: e.ruta, i: j }, [{ t: 'fr', a: sinParentesis(l.slice(j, e.i)), b: [] }], 'b');
    }
    case 'raiz': case '√': return pon(e, [{ t: 'ra', a: [] }], 'a');
    case 'ln': return pon(e, [{ t: 'ln', a: [] }], 'a');
    case 'exp': return pon(e, [car('e'), { t: 'ex', a: [] }], 'a');
    case 'masC': return pon({ raiz: e.raiz, ruta: [], i: e.raiz.length }, [car('+'), car('C')]);
    case 'borra': return borra(e);
    case 'limpia': return VACIO;
    case 'izda': {
      if (e.i > 0) return prev.t === 'c' ? { ...e, i: e.i - 1 } : { ...e, ruta: [...e.ruta, [e.i - 1, prev.t === 'fr' ? 'b' : 'a']], i: de(prev, prev.t === 'fr' ? 'b' : 'a').length };
      if (!e.ruta.length) return e;
      const [j, h] = e.ruta[e.ruta.length - 1], p = padre(e)!; return p.t === 'fr' && h === 'b' ? { ...e, ruta: [...e.ruta.slice(0, -1), [j, 'a']], i: p.a.length } : { ...e, ruta: e.ruta.slice(0, -1), i: j };
    }
    case 'dcha': {
      if (e.i < l.length) return l[e.i].t === 'c' ? { ...e, i: e.i + 1 } : { ...e, ruta: [...e.ruta, [e.i, 'a']], i: 0 };
      if (!e.ruta.length) return e;
      const [j, h] = e.ruta[e.ruta.length - 1]; return padre(e)!.t === 'fr' && h === 'a' ? { ...e, ruta: [...e.ruta.slice(0, -1), [j, 'b']], i: 0 } : sal(e);
    }
    case 'arriba': case 'abajo': { // to the other half of the nearest fraction
      for (let q = e.ruta.length - 1; q >= 0; q--) { const [j, h] = e.ruta[q], f = lista(e.raiz, e.ruta.slice(0, q))[j], otro: Hueco = k === 'arriba' ? 'a' : 'b'; if (f.t === 'fr' && h !== otro) return { ...e, ruta: [...e.ruta.slice(0, q), [j, otro]], i: f[otro].length }; }
      return e;
    }
    case 'ini': return { ...e, ruta: [], i: 0 };
    case 'fin': return { ...e, ruta: [], i: e.raiz.length };
  }
  const c = k === '-' || k === '–' ? '−' : k === '*' || k === '×' ? '·' : k === '.' ? ',' : k;
  if (OPERADOR.test(c)) return pon(finExponente(e), [car(c)]);
  if (c === '(') { const p = padre(e); return (p?.t === 'ln' || p?.t === 'ra') && l.length === 0 ? e : pon(finExponente(e), [car('(')]); } // they already draw their own
  if (c === ')') { let x = e; for (;;) { if (abierto(x)) return pon(x, [car(')')]); const p = padre(x); if (!p) return e; x = sal(x); if (p.t === 'ln' || p.t === 'ra') return x; } }
  if (/^[\d,]$/.test(c)) return pon(e, [car(c)]);
  if (/^[a-zA-Z]$/.test(c)) return palabra(pon(e, [car(c)]));
  return e;
}

function borra(e: Estado): Estado {
  const l = lista(e.raiz, e.ruta);
  if (e.i > 0) {
    const n = l[e.i - 1];
    if (n.t === 'c' || (de(n, 'a').length === 0 && de(n, 'b').length === 0)) return { raiz: con(e.raiz, e.ruta, l.filter((_, k) => k !== e.i - 1)), ruta: e.ruta, i: e.i - 1 };
    const h: Hueco = n.t === 'fr' ? 'b' : 'a'; return { ...e, ruta: [...e.ruta, [e.i - 1, h]], i: de(n, h).length };
  }
  const p = padre(e); if (!p) return e;
  const [k, h] = e.ruta[e.ruta.length - 1], ruta = e.ruta.slice(0, -1), fuera = lista(e.raiz, ruta);
  if (p.t === 'fr' && h === 'b' && p.b.length) return { ...e, ruta: [...ruta, [k, 'a']], i: p.a.length };
  const dentro = p.t === 'fr' ? [...p.a, ...p.b] : de(p, 'a'); // the structure goes and what it held stays
  return { raiz: con(e.raiz, ruta, [...fuera.slice(0, k), ...dentro, ...fuera.slice(k + 1)]), ruta, i: k + (h === 'b' ? de(p, 'a').length : 0) };
}

/** The formula as the answer checker reads it: "((3)/(sqrt(x)))+8*x^(-3)". */
export function texto(ns: Nodo[]): string {
  let out = '', fin = false; // fin: what is written so far ends in a factor
  ns.forEach((n, j) => {
    const p = ns[j - 1];
    if (n.t === 'c') {
      const cifra = /[\d,]/.test(n.c), letra = /[a-zA-Z]/.test(n.c);
      if (fin && ((cifra && !es(p, /[\d,]/)) || letra || n.c === '(')) out += '*';
      out += n.c === '−' ? '-' : n.c === '·' ? '*' : n.c === ',' ? '.' : n.c;
      fin = cifra || letra || n.c === ')';
    } else if (n.t === 'ex') { out += `^(${texto(n.a)})`; fin = true; } else {
      out += `${fin ? '*' : ''}${n.t === 'fr' ? `((${texto(n.a)})/(${texto(n.b)}))` : `${n.t === 'ra' ? 'sqrt' : 'ln'}(${texto(n.a)})`}`; fin = true;
    }
  });
  return out;
}
/** Is there something to mark: no empty slot, no sign left hanging, every number well written and every bracket closed? */
export function completa(ns: Nodo[]): boolean {
  if (!ns.length || es(ns[ns.length - 1], OPERADOR) || es(ns[0], /[+·]/)) return false;
  if ((ns.map((n) => (n.t === 'c' ? n.c : ' ')).join('').match(/[\d,]+/g) ?? []).some((x) => !/^\d+(,\d+)?$/.test(x))) return false;
  let d = 0;
  for (const [j, n] of ns.entries()) {
    if (n.t === 'c') { if (n.c === '(') d++; if (n.c === ')' && (--d < 0 || es(ns[j - 1], /[(+−·]/))) return false; if (OPERADOR.test(n.c) && es(ns[j - 1], OPERADOR)) return false; } else if (!completa(n.a) || (n.t === 'fr' && !completa(n.b))) return false;
  }
  return d === 0;
}
/** The first empty slot, to send the cursor there. */
export function primerHueco(ns: Nodo[], ruta: Ruta = []): Ruta | null {
  for (const [j, n] of ns.entries()) for (const h of (n.t === 'c' ? [] : n.t === 'fr' ? ['a', 'b'] : ['a']) as Hueco[]) { const r: Ruta = [...ruta, [j, h]], d = de(n, h); if (!d.length) return r; const x = primerHueco(d, r); if (x) return x; }
  return null;
}

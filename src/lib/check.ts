// Answer checking (§9.3). Pure functions; unit-tested in tests/unit/check.test.ts.
import { create, all, type MathJsInstance } from 'mathjs';
import type { RespuestaT } from '@/content/schemas';
import type { Parte } from '@/data/partes';
import { conValores, corrige, leeNumero, resuelta, valoresDe } from '@/games/examprep/huecos';

const math: MathJsInstance = create(all, {});

export type Veredicto = { ok: boolean; mensaje?: string; aviso?: string };

/** Parse a number the way a Spanish student types it: "1/2", "0.5", "0,5", "15 000", "50%", "−3". */
export function parseNumero(raw: string, unidades?: string): number | null {
  let s = raw.trim().replace(/[−–]/g, '-').replace(/\s+/g, '').replace(/€|m²|m2|u\.?$/gi, '');
  if (!s) return null;
  let pct = false;
  if (s.endsWith('%')) { pct = true; s = s.slice(0, -1); }
  // "1.234,5" → 1234.5 ; "0,5" → 0.5
  if (/^-?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) s = s.replace(/\./g, '').replace(',', '.');
  else s = s.replace(',', '.');
  let v: number;
  const frac = s.match(/^(-?\d+(?:\.\d+)?)\/(-?\d+(?:\.\d+)?)$/);
  if (frac) v = Number(frac[1]) / Number(frac[2]);
  else if (/^-?\d*\.?\d+(e-?\d+)?$/i.test(s)) v = Number(s);
  else {
    try { const r = math.evaluate(normalizeExpr(s)); v = typeof r === 'number' ? r : NaN; } catch { return null; }
  }
  if (!Number.isFinite(v)) return null;
  if (pct && unidades !== '%') v = v / 100;
  return v;
}

/** Map student notation (Ln, ·, ², √, e^x, implicit products) to mathjs syntax. */
export function normalizeExpr(raw: string): string {
  const sup: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-' };
  let s = raw.replace(/[−–]/g, '-').replace(/[·×]/g, '*').replace(/÷/g, '/');
  s = s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+/g, (m) => `^(${[...m].map((c) => sup[c]).join('')})`);
  s = s.replace(/√\s*\(/g, 'sqrt(').replace(/√\s*([a-z0-9.]+)/gi, 'sqrt($1)');
  s = s.replace(/\bLn\b|\bln\b/g, 'log').replace(/\bsen\b/g, 'sin').replace(/\btg\b/g, 'tan');
  s = s.replace(/\+\s*C\b/g, '');
  // Implicit products before "(": 10x(…), 2(…), )(…) — but not function calls like sqrt(…), log(…).
  const FN = new Set(['sqrt', 'log', 'exp', 'sin', 'cos', 'tan', 'abs', 'asin', 'acos', 'atan']);
  s = s.replace(/([A-Za-z_]\w*|\d+(?:\.\d+)?|\))\s*\(/g, (m, tok: string) => (FN.has(tok) ? m : `${tok}*(`));
  return s;
}

function sampler(vars: string[], seed: number) {
  let x = seed;
  const rnd = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; };
  return () => Object.fromEntries(vars.map((v) => [v, 0.3 + rnd() * 3.7])); // (0.3, 4): positive domain avoids log/sqrt issues
}

/** Equivalence by evaluation at ~20 points. If `constante`, differences by a constant are accepted (antiderivatives). */
export function equivalentes(a: string, b: string, vars: string[], constante = false): boolean {
  let fa, fb;
  try { fa = math.compile(normalizeExpr(a)); fb = math.compile(normalizeExpr(b)); } catch { return false; }
  const gen = sampler(vars.length ? vars : ['x'], 7);
  let diff0: number | null = null; let used = 0;
  for (let i = 0; i < 40 && used < 20; i++) {
    const scope = gen();
    let va: number, vb: number;
    try { va = Number(fa.evaluate({ ...scope })); vb = Number(fb.evaluate({ ...scope })); } catch { return false; }
    if (!Number.isFinite(va) || !Number.isFinite(vb)) continue;
    used++;
    const d = va - vb;
    const tol = 1e-6 * Math.max(1, Math.abs(vb));
    if (constante) { if (diff0 === null) diff0 = d; else if (Math.abs(d - diff0) > tol) return false; }
    else if (Math.abs(d) > tol) return false;
  }
  return used >= 5;
}

export function normInterval(s: string): string {
  return s.toLowerCase().replace(/\s+/g, '').replace(/∞|infinito/g, 'inf').replace(/\+inf/g, 'inf').replace(/∪|u/g, 'U').replace(/[−–]/g, '-').replace(/,/g, ',');
}

/** "(-inf,3] U (5,inf)" as pieces with numbers, or null if it is not written like an interval. */
function tramos(s: string): { a: number; b: number; ai: boolean; bi: boolean }[] | null {
  const num = (t: string) => (/^-?inf$/.test(t) ? (t[0] === '-' ? -Infinity : Infinity) : parseNumero(t));
  const out = normInterval(s.replace(/,\s+/g, ';')).split('U').map((t) => {
    const m = /^([[(])([^[\]()]+)([\])])$/.exec(t); if (!m) return null;
    const p = m[2].includes(';') ? m[2].split(';') : m[2].split(','), a = p.length === 2 ? num(p[0]) : null, b = p.length === 2 ? num(p[1]) : null;
    return a === null || b === null ? null : { a, b, ai: m[1] === '[' && Number.isFinite(a), bi: m[3] === ']' && Number.isFinite(b) };
  });
  return out.every((t) => t !== null) ? out.sort((x, y) => x.a - y.a) : null;
}
export function mismoIntervalo(x: string, y: string): boolean {
  if (normInterval(x) === normInterval(y)) return true;
  const a = tramos(x), b = tramos(y), cerca = (u: number, v: number) => u === v || Math.abs(u - v) < 1e-6;
  return !!a && !!b && a.length === b.length && a.every((t, i) => cerca(t.a, b[i].a) && cerca(t.b, b[i].b) && t.ai === b[i].ai && t.bi === b[i].bi);
}

export type Diag = { valor: number | string; mensaje: string };
function diagnostico(raw: string, r: RespuestaT, diags: Diag[], primitiva = false): string | undefined {
  for (const d of diags) {
    if (typeof d.valor === 'number') {
      const v = parseNumero(raw, 'unidades' in r ? r.unidades : undefined);
      if (v !== null && Math.abs(v - d.valor) <= 1e-6 * Math.max(1, Math.abs(d.valor))) return d.mensaje;
    } else if (raw.trim() === d.valor.trim() || mismoIntervalo(raw, d.valor) || (r.tipo === 'expresion' && raw.trim() !== '' && equivalentes(raw, d.valor, r.variables, primitiva))) return d.mensaje;
  }
  return undefined;
}

export function comprobar(raw: string, r: RespuestaT, diags: Diag[] = [], opts: { primitiva?: boolean } = {}): Veredicto {
  const fallo = (generico: string): Veredicto => ({ ok: false, mensaje: diagnostico(raw, r, diags, opts.primitiva) ?? generico });
  switch (r.tipo) {
    case 'numero': {
      const v = parseNumero(raw, r.unidades);
      if (v === null) return { ok: false, mensaje: 'No entiendo ese número. Prueba con 0.5, 1/2 o 0,5.' };
      const tol = r.tolerancia ?? 1e-2;
      return Math.abs(v - r.valor) <= tol * Math.max(1, Math.abs(r.valor)) ? { ok: true } : fallo('No es correcto todavía. Revisa tu planteamiento o pide la siguiente pista.');
    }
    case 'expresion': {
      if (!raw.trim()) return { ok: false, mensaje: 'Escribe una expresión.' };
      const ok = equivalentes(raw, r.valor, r.variables, opts.primitiva);
      if (!ok) return fallo('La expresión no es equivalente. Comprueba cada término.');
      const aviso = opts.primitiva && !/\+\s*C\b/.test(raw) ? 'Correcto, pero no olvides el «+ C»: en el examen se descuenta.' : undefined;
      return { ok: true, aviso };
    }
    case 'intervalo':
      return mismoIntervalo(raw, r.valor) ? { ok: true } : fallo('Ese intervalo no coincide. Revisa los extremos y si van abiertos o cerrados.');
    case 'conjunto': {
      const got = raw.split(/[;{}]|,(?=\s*[-−\d])/).map((t) => t.trim()).filter(Boolean).map((t) => parseNumero(t)).filter((v): v is number => v !== null).sort((a, b) => a - b);
      const want = r.valor.map((t) => parseNumero(t)!).sort((a, b) => a - b);
      const ok = got.length === want.length && got.every((v, i) => Math.abs(v - want[i]) < 1e-6);
      return ok ? { ok: true } : fallo('Faltan o sobran soluciones. Sepáralas con punto y coma: 2; −1/3');
    }
    case 'matriz': {
      const rows = raw.trim().split(/\n|;/).map((row) => row.trim().split(/[\s,]+/).filter(Boolean).map((t) => parseNumero(t)));
      const ok = rows.length === r.valor.length && rows.every((row, i) => row.length === r.valor[i].length && row.every((v, j) => v !== null && Math.abs(v - r.valor[i][j]) <= (r.tolerancia ?? 1e-6) * Math.max(1, Math.abs(r.valor[i][j])) + 1e-9));
      return ok ? { ok: true } : fallo('La matriz no coincide. Escribe una fila por línea (o separadas por «;»).');
    }
    case 'opcion':
      return Number(raw) === r.correcta ? { ok: true } : fallo('Esa no es la opción correcta.');
    case 'abierta':
      return { ok: true, mensaje: 'Autoevaluación: compara tu resolución con la del profesor.' };
  }
}

/** `bien`: marks of each line, box by box (null: not finished). `falta`: lines not finished. `sabido`: the message explains a known mistake. */
export type Juicio = { ok: boolean; falta: number; bien: (boolean[] | null)[]; mensaje?: string; sabido?: true; aviso?: string };
/** A line of boxes with the student's numbers, as text for mathjs. */
const aTexto = (linea: string) => resuelta(linea).replace(/\[\[(.+?)\/\/(.+?)\]\]/g, '(($1)/($2))').replace(/\^\{([^}]*)\}/g, '^($1)').replace(/(\d),(\d)/g, '$1.$2');
/** The known mistake behind a wrong line. A number is looked for in the box of the main result (`principal`) only: in another box it means something else. */
function conocido(linea: string, vals: string[], casillas: boolean[], diags: Diag[], principal?: number): string | undefined {
  const v = valoresDe(linea), k = principal === undefined ? -1 : v.findIndex((x, i) => !casillas[i] && Math.abs(x - principal) <= 1e-3 * Math.max(1, Math.abs(x)));
  return diags.find((d) => (typeof d.valor === 'number' ? k >= 0 && leeNumero(vals[k]) === d.valor : equivalentes(aTexto(conValores(linea, vals)), d.valor, ['x'])))?.mensaje;
}
/** Marks everything an exercise asks for. A line of boxes comes as its values joined by "|"; a line that is not finished is left without marks. */
export function juzga(partes: readonly Parte[], raws: string[], hechas: boolean[], diags: Diag[] = [], opts: { primitiva?: boolean; principal?: number } = {}): Juicio {
  let sabido: string | undefined, suelto = '', aviso: string | undefined;
  const bien = partes.map(([, r], i) => {
    if (!hechas[i]) return null;
    if (typeof r === 'string') {
      const vals = raws[i].split('|'), c = corrige(r, vals);
      if (!c.ok) { sabido ??= conocido(r, vals, c.casillas, diags, opts.principal); suelto = c.casillas.length > 1 ? 'Revisa las casillas en rojo.' : 'No es correcto.'; }
      return c.casillas;
    }
    const v = comprobar(raws[i], r, [], opts);
    if (!v.ok) { sabido ??= r.tipo === 'opcion' ? undefined : diagnostico(raws[i], r, diags, opts.primitiva); suelto = v.mensaje!; }
    aviso ??= v.aviso;
    return [v.ok];
  });
  const falta = bien.filter((b) => b === null).length, vistas = partes.length - falta, buenas = bien.filter((b) => b?.every(Boolean)).length, ok = buenas === partes.length;
  if (ok) return { ok, falta, bien, aviso };
  const mensaje = sabido ?? (!vistas ? 'Falta algo por rellenar.' : buenas === vistas ? `Lo que has rellenado está bien. Te falta${falta > 1 ? 'n' : ''} ${falta} línea${falta > 1 ? 's' : ''}.` : partes.length === 1 ? suelto : `${buenas && !falta ? `Tienes bien ${buenas} de ${partes.length}. ` : ''}Revisa lo que tiene ✗.`);
  return { ok, falta, bien, mensaje, ...(sabido && { sabido: true }) };
}

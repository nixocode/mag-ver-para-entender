// Question generators for the Exam prep games (/exam-prep/). Pure functions of a random source: the unit tests
// replay thousands of rounds and solve each question again from its text (tests/unit/examprep.test.ts).
// Text uses the small markup that Mates.tsx draws: [[a//b]] fraction, ^{…} _{…}, **…**, §from;to§ sum, ‖a,b;c,d‖ matrix.
import { int, pick, shuffle, type Rng } from '@/games/gen';

export type Pregunta = { enunciado: string; pregunta: string; regla: string; opciones: string[]; ok: number; pasos: string[]; texto?: boolean };
type Datos = { enunciado: string; pregunta: string; regla: string; correcta: string; malas: string[]; relleno?: () => string; pasos: string[]; texto?: boolean; fijo?: boolean };

/** Up to 4 different options: the right one, the typical mistakes in order, then random filler. */
function mk(r: Rng, d: Datos): Pregunta {
  const set = [d.correcta];
  for (const m of d.malas) { if (set.length >= 4) break; if (!set.includes(m)) set.push(m); }
  for (let g = 0; d.relleno && set.length < 4 && g < 200; g++) { const f = d.relleno(); if (!set.includes(f)) set.push(f); }
  const opciones = d.fijo ? d.malas : shuffle(r, set);
  return { enunciado: d.enunciado, pregunta: d.pregunta, regla: d.regla, opciones, ok: opciones.indexOf(d.correcta), pasos: d.pasos, texto: d.texto };
}

// ── text helpers ─────────────────────────────────────────────────────────────────────
export const n = (v: number) => (v < 0 ? '−' : '') + String(+Math.abs(v).toFixed(4)).replace('.', ',');
const par = (v: number) => (v < 0 ? `(${n(v)})` : n(v));
const nz = (r: Rng, a: number, b: number) => { let v = 0; while (v === 0) v = int(r, a, b); return v; };
const mcd = (a: number, b: number): number => (b ? mcd(b, a % b) : Math.abs(a));
const fr = (a: number, b: number) => { const g = mcd(a, b) || 1, s = b < 0 ? -1 : 1, p = (s * a) / g, q = (s * b) / g; return q === 1 ? n(p) : `${p < 0 ? '−' : ''}[[${Math.abs(p)}//${q}]]`; };
const pot = (v: string, e: number) => (e === 0 ? '' : e === 1 ? v : `${v}^{${n(e)}}`);
/** Joins signed terms: [[coefficient, "x^{2}"], …] → "3x^{2} − x + 5". */
function suma(ts: [number, string][]): string {
  let s = '';
  for (const [a, v] of ts) {
    if (a === 0) continue;
    const c = Math.abs(a) === 1 && v ? '' : n(Math.abs(a));
    s += s === '' ? `${a < 0 ? '−' : ''}${c}${v}` : ` ${a < 0 ? '−' : '+'} ${c}${v}`;
  }
  return s || '0';
}
const poly = (ts: [number, number][], v = 'x') => suma(ts.map(([a, e]) => [a, pot(v, e)]));
const mono = (a: number, e: number, v = 'x') => poly([[a, e]], v);
/** The factor (x − raíz). */
const fac = (raiz: number) => `(${poly([[1, 1], [-raiz, 0]])})`;
const facs = (a: number, b: number) => [a, b].sort((u, v) => u - v).map(fac).join('');
const mat = (M: number[][]) => `‖${M.map((f) => f.map(n).join(',')).join(';')}‖`;

// ── Tema 1 ───────────────────────────────────────────────────────────────────────────
const signos = (r: Rng): Pregunta => {
  const t = pick(r, ['menos', 'cuad', 'num', 'mul', 'resta'] as const);
  if (t === 'menos') {
    const A = int(r, 2, 9), k = int(r, 2, 5), c = nz(r, -6, 6);
    return mk(r, { enunciado: `${A} − ${k}(${poly([[1, 1], [-c, 0]])})`, pregunta: '¿A qué es igual?', regla: '**Un menos delante de un paréntesis** cambia el signo de todo lo de dentro.',
      correcta: poly([[-k, 1], [A + k * c, 0]]), malas: [poly([[-k, 1], [A - k * c, 0]]), poly([[-k, 1], [A - c, 0]]), poly([[A - k, 1], [-(A - k) * c, 0]])], relleno: () => poly([[nz(r, -6, 6), 1], [int(r, -30, 30), 0]]),
      pasos: [`Multiplica −${k} por cada término: −${k} · x = −${k === 1 ? '' : k}x y −${k} · ${par(-c)} = ${n(k * c)}.`, `Junta los números: ${A} ${k * c < 0 ? '−' : '+'} ${Math.abs(k * c)} = ${n(A + k * c)}.`] });
  }
  if (t === 'cuad') {
    const a = nz(r, -7, 7);
    return mk(r, { enunciado: `(${poly([[1, 1], [a, 0]])})^{2}`, pregunta: '¿A qué es igual?', regla: '**(a ± b)² = a² ± 2ab + b²**. El término del medio no se puede olvidar.',
      correcta: poly([[1, 2], [2 * a, 1], [a * a, 0]]), malas: [poly([[1, 2], [a * a, 0]]), poly([[1, 2], [2 * a, 1], [-a * a, 0]]), poly([[1, 2], [a, 1], [a * a, 0]])], relleno: () => poly([[1, 2], [nz(r, -14, 14), 1], [int(r, -49, 49), 0]]),
      pasos: [`Cuadrado del primero: x².`, `Doble del primero por el segundo: 2 · x · ${par(a)} = ${n(2 * a)}x.`, `Cuadrado del segundo: ${par(a)}² = ${a * a}.`] });
  }
  if (t === 'num') {
    const a = int(r, 2, 6); let b = int(r, 2, 6); while (b === a) b = int(r, 2, 6);
    return mk(r, { enunciado: `−${a}^{2} + (−${b})^{2}`, pregunta: '¿Cuánto da?', regla: '**−a² no es (−a)².** Sin paréntesis, el cuadrado solo afecta al número.',
      correcta: n(b * b - a * a), malas: [n(a * a + b * b), n(-a * a - b * b), n(a * a - b * b)], pasos: [`−${a}² = −(${a} · ${a}) = −${a * a}.`, `(−${b})² = (−${b}) · (−${b}) = ${b * b}.`, `−${a * a} + ${b * b} = ${n(b * b - a * a)}.`] });
  }
  if (t === 'mul') {
    let a = nz(r, -9, 9), b = nz(r, -9, 9); if (a > 0 && b > 0) a = -a;
    if (r() < 0.5) return mk(r, { enunciado: `(${n(a)}) · (${n(b)})`, pregunta: '¿Cuánto da?', regla: '**Al multiplicar:** signos iguales dan +, signos distintos dan −.',
      correcta: n(a * b), malas: [n(-a * b), n(a + b), n(-(a + b))], relleno: () => n(nz(r, -40, 40)), pasos: [`Sin signos: ${Math.abs(a)} · ${Math.abs(b)} = ${Math.abs(a * b)}.`, a < 0 === b < 0 ? 'Los signos son iguales, así que el resultado es positivo.' : 'Los signos son distintos, así que el resultado es negativo.'] });
    b = -Math.abs(b); a = -Math.abs(a);
    return mk(r, { enunciado: `${n(a)} − ${-b}`, pregunta: '¿Cuánto da?', regla: '**Al sumar y restar:** dos deudas se juntan. Aquí no se aplica «menos por menos».',
      correcta: n(a + b), malas: [n(-(a + b)), n(a * b), n(a - b), n(b - a)], relleno: () => n(nz(r, -20, 20)), pasos: [`Debes ${-a} y luego debes ${-b} más.`, `En total debes ${-a - b}: el resultado es ${n(a + b)}.`] });
  }
  const c = int(r, 1, 5), a = c + nz(r, 1, 4), b = nz(r, -9, 9), d = nz(r, -9, 9);
  return mk(r, { enunciado: `(${poly([[a, 1], [b, 0]])}) − (${poly([[c, 1], [d, 0]])})`, pregunta: '¿A qué es igual?', regla: '**Un menos delante de un paréntesis** cambia el signo de todo lo de dentro.',
    correcta: poly([[a - c, 1], [b - d, 0]]), malas: [poly([[a - c, 1], [b + d, 0]]), poly([[a + c, 1], [b - d, 0]]), poly([[a + c, 1], [b + d, 0]])], relleno: () => poly([[nz(r, 1, 9), 1], [int(r, -18, 18), 0]]),
    pasos: [`Quita el paréntesis cambiando los dos signos: ${suma([[a, 'x'], [b, ''], [-c, 'x'], [-d, '']])}.`, `Junta las x (${a} − ${c} = ${a - c}) y los números (${n(b)} ${-d < 0 ? '−' : '+'} ${Math.abs(d)} = ${n(b - d)}).`] });
};

const fracciones = (r: Rng): Pregunta => {
  const t = pick(r, ['suma', 'div', 'cancela', 'kx', 'letras'] as const);
  const ops = (ok: [number, number], ms: [number, number][]) => { // drops options with the same value as another
    const vistos = [ok[0] / ok[1]]; const malas: string[] = [];
    for (const [a, b] of ms) if (b !== 0 && !vistos.some((v) => Math.abs(v - a / b) < 1e-9)) { vistos.push(a / b); malas.push(fr(a, b)); }
    return malas;
  };
  if (t === 'suma') {
    const b = pick(r, [2, 3, 4, 5, 6]); let d = pick(r, [2, 3, 4, 5, 6, 8]); while (d === b) d = pick(r, [2, 3, 4, 5, 6, 8]);
    let a = int(r, 1, b + 1), c = int(r, 1, d + 1); while (mcd(a, b) !== 1) a = int(r, 1, b + 1); while (mcd(c, d) !== 1) c = int(r, 1, d + 1);
    const s = pick(r, [1, -1]); const m = (b * d) / mcd(b, d), num = (a * m) / b + (s * c * m) / d;
    return mk(r, { enunciado: `[[${a}//${b}]] ${s > 0 ? '+' : '−'} [[${c}//${d}]]`, pregunta: '¿Cuánto da?', regla: '**Para sumar o restar** hace falta el mismo denominador. Nunca se suman los de abajo.',
      correcta: fr(num, m), malas: ops([num, m], [[a + s * c, b + s * d], [a + s * c, b * d], [a + s * c, m], [a * d - s * c * b, b * d], [num + 1, m], [num + 2, m], [num - 1, m]]),
      pasos: [`Denominador común de ${b} y ${d}: ${m}.`, `[[${(a * m) / b}//${m}]] ${s > 0 ? '+' : '−'} [[${(c * m) / d}//${m}]] = ${num === 0 ? '0' : `[[${n(num)}//${m}]]`}${fr(num, m) !== `[[${n(num)}//${m}]]` && num !== 0 ? ` = ${fr(num, m)}` : ''}.`] });
  }
  if (t === 'div') {
    let [a, b, c, d] = [0, 0, 0, 0]; while (mcd(a, b) !== 1 || mcd(c, d) !== 1) [a, b, c, d] = [int(r, 1, 6), int(r, 2, 7), int(r, 1, 6), int(r, 2, 7)];
    return mk(r, { enunciado: `[[${a}//${b}]] : [[${c}//${d}]]`, pregunta: '¿Cuánto da?', regla: '**Para dividir**, multiplica por la segunda fracción girada.',
      correcta: fr(a * d, b * c), malas: ops([a * d, b * c], [[a * c, b * d], [b * c, a * d], [a + d, b + c], [a * d + 1, b * c], [a * d + 2, b * c], [a * d + 3, b * c]]),
      pasos: [`Gira la segunda: [[${a}//${b}]] · [[${d}//${c}]].`, `Multiplica en línea: [[${a * d}//${b * c}]]${mcd(a * d, b * c) > 1 ? `, que simplificada es ${fr(a * d, b * c)}` : ''}.`] });
  }
  if (t === 'cancela') {
    const a = int(r, 2, 9), s = pick(r, [1, -1]); // denominator x² − s·a·x = x(x − s·a)
    return mk(r, { enunciado: `[[x^{2} − ${a * a}//x^{2} ${s > 0 ? '−' : '+'} ${a}x]]`, pregunta: 'Simplifica', regla: '**Solo se cancela lo que multiplica.** Primero factoriza arriba y abajo.',
      correcta: `[[x ${s > 0 ? '+' : '−'} ${a}//x]]`, malas: [`[[x ${s > 0 ? '−' : '+'} ${a}//x]]`, `[[${a}//x]]`, `x ${s > 0 ? '+' : '−'} ${a}`],
      pasos: [`Arriba: x² − ${a * a} = (x + ${a})(x − ${a}).`, `Abajo: x² ${s > 0 ? '−' : '+'} ${a}x = x${fac(s * a)}.`, `Se va ${fac(s * a)}, que multiplica arriba y abajo. La x que queda no se cancela, porque arriba está sumando.`] });
  }
  if (t === 'kx') {
    const k = int(r, 2, 6); let m = nz(r, -7, 7); if (Math.abs(m) === 1) m *= 2;
    return mk(r, { enunciado: `[[${poly([[k, 1], [k * m, 0]])}//${k}]]`, pregunta: 'Simplifica', regla: '**Solo se cancela lo que multiplica** a todo el numerador.',
      correcta: poly([[1, 1], [m, 0]]), malas: [poly([[1, 1], [k * m, 0]]), poly([[k, 1], [m, 0]]), `[[${poly([[1, 1], [m, 0]])}//${k}]]`], pasos: [`Factor común arriba: ${k}(${poly([[1, 1], [m, 0]])}).`, `El ${k} multiplica a todo, así que se cancela con el de abajo.`] });
  }
  const a = int(r, 2, 6), b = int(r, 1, 6), c = int(r, 1, 6);
  return mk(r, { enunciado: `[[${a}//x]] + [[${b}//x + ${c}]]`, pregunta: '¿A qué es igual?', regla: '**Con letras es igual que con números:** el denominador común es el producto.',
    correcta: `[[${a + b}x + ${a * c}//x(x + ${c})]]`, malas: [`[[${a + b}//2x + ${c}]]`, `[[${a + b}//x(x + ${c})]]`, `[[${a + b}x + ${c}//x(x + ${c})]]`],
    pasos: [`Denominador común: x(x + ${c}).`, `Arriba: ${a}(x + ${c}) + ${b === 1 ? '' : b}x = ${a}x + ${a * c} + ${b === 1 ? '' : b}x = ${a + b}x + ${a * c}.`] });
};

const potencias = (r: Rng): Pregunta => {
  const t = pick(r, ['pp', 'xxx', 'neg', 'num', 'raiz', 'raizk'] as const);
  if (t === 'pp') {
    const a = int(r, 2, 4), e = int(r, 2, 4), m = int(r, 2, 3), c = a ** m;
    return mk(r, { enunciado: `(${mono(a, e)})^{${m}}`, pregunta: '¿A qué es igual?', regla: '**(aᵐ)ⁿ = aᵐⁿ.** El exponente de fuera también eleva el número.',
      correcta: mono(c, e * m), malas: [mono(a, e * m), mono(c, e + m), mono(a * m, e * m)], relleno: () => mono(c, e * m + nz(r, -2, 4)), pasos: [`El número: ${a}^{${m}} = ${c}.`, `La x: multiplica los exponentes, ${e} · ${m} = ${e * m}.`] });
  }
  if (t === 'xxx') {
    const b = int(r, 2, 4), a = b + int(r, 1, 5), c = int(r, 1, 4), e = a - b + c;
    return mk(r, { enunciado: `[[${pot('x', a)}//${pot('x', b)}]] · ${pot('x', c)}`, pregunta: '¿A qué es igual?', regla: '**Al multiplicar se suman** los exponentes; **al dividir se restan.**',
      correcta: pot('x', e), malas: [mono(1, a - b - c), pot('x', a + b + c), pot('x', (a - b) * c)], relleno: () => pot('x', int(r, 1, 14)), pasos: [`Dividir resta: ${a} − ${b} = ${a - b}.`, `Multiplicar suma: ${a - b} + ${c} = ${e}.`] });
  }
  if (t === 'neg') {
    const k = int(r, 2, 9), e = int(r, 2, 5);
    return mk(r, { enunciado: `[[${k}//x^{${e}}]]`, pregunta: 'Escríbelo como potencia de x', regla: '**1/xⁿ = x⁻ⁿ.** El signo cambia en el exponente, no en el número.',
      correcta: mono(k, -e), malas: [mono(-k, e), `[[1//${k}]]${pot('x', -e)}`, `${k}x^{1/${e}}`], pasos: [`x^{${e}} sube con el exponente cambiado de signo: x^{−${e}}.`, `El ${k} ya estaba arriba, así que se queda igual.`] });
  }
  if (t === 'num') {
    const [base, q, raiz] = pick(r, [[8, 3, 2], [27, 3, 3], [64, 3, 4], [16, 4, 2], [81, 4, 3], [4, 2, 2], [9, 2, 3], [16, 2, 4], [25, 2, 5]] as const); const p = q === 2 ? 3 : q === 3 ? 2 : 3;
    return mk(r, { enunciado: `${base}^{${p}/${q}}`, pregunta: '¿Cuánto da?', regla: '**aᵐ/ⁿ:** el de abajo es la raíz y el de arriba la potencia.',
      correcta: n(raiz ** p), malas: [fr(base * p, q), n(raiz), n(raiz * p), n(raiz ** q * 2)], relleno: () => n(int(r, 2, 40)), pasos: [`Raíz de índice ${q}: el número que elevado a ${q} da ${base} es ${raiz}.`, `Potencia: ${raiz}^{${p}} = ${raiz ** p}.`] });
  }
  if (t === 'raiz') {
    const e = int(r, 1, 4);
    return mk(r, { enunciado: `${pot('x', e)} · √(x)`, pregunta: 'Escríbelo como una sola potencia', regla: '**√x = x^{1/2}** y al multiplicar se suman los exponentes.',
      correcta: `x^{${2 * e + 1}/2}`, malas: [`x^{${e}/2}`, `x^{${e + 2}}`, `x^{${2 * e - 1}/2}`], relleno: () => `x^{${2 * int(r, 0, 6) + 1}/2}`, pasos: [`√x es x^{1/2}.`, `Suma: ${e} + 1/2 = ${2 * e + 1}/2.`] });
  }
  const k = int(r, 2, 9);
  return mk(r, { enunciado: `${k}√(x)`, pregunta: 'Escríbelo como potencia de x', regla: '**√x = x^{1/2}.** Este paso va siempre antes de derivar o integrar.',
    correcta: `${k}x^{1/2}`, malas: [`${k}x^{−1/2}`, `${k}x^{2}`, `[[${k}//x^{2}]]`], pasos: ['La raíz cuadrada es el exponente 1/2.', `El ${k} multiplica y no cambia.`] });
};

const factorizar = (r: Rng): Pregunta => {
  const t = pick(r, ['comun', 'dif', 'tri', 'tri', 'tria', 'cubo'] as const), regla = '**En este orden:** factor común, diferencia de cuadrados, dos números que multiplicados den c y sumados den b.', pregunta = '¿Cuál es la factorización?';
  if (t === 'comun') {
    const g = int(r, 2, 6), p = int(r, 1, 5); let q = nz(r, -7, 7); while (mcd(p, q) !== 1) q = nz(r, -7, 7);
    const gx = `${g}x`, d = (a: number, b: number) => `(${poly([[a, 1], [b, 0]])})`;
    return mk(r, { enunciado: poly([[g * p, 2], [g * q, 1]]), pregunta, regla, correcta: gx + d(p, q), malas: [gx + d(p, -q), gx + d(p, g * q), g + d(p, q)], relleno: () => gx + d(p, nz(r, -9, 9)),
      pasos: [`Lo que se repite en los dos términos es ${gx}.`, `Divide cada término entre ${gx}: ${mono(p, 1)} y ${n(q)}.`, 'Multiplica de vuelta para comprobar.'] });
  }
  if (t === 'dif') {
    const a = int(r, 2, 12);
    return mk(r, { enunciado: `x^{2} − ${a * a}`, pregunta, regla, correcta: facs(-a, a), malas: [`(x − ${a})^{2}`, `(x + ${a})^{2}`, `x(x − ${a * a})`], pasos: [`Es una resta de cuadrados: x² y ${a}².`, `a² − b² = (a + b)(a − b).`] });
  }
  if (t === 'tri') {
    const p = nz(r, -9, 9); let q = nz(r, -9, 9); while (Math.abs(q) === Math.abs(p)) q = nz(r, -9, 9);
    return mk(r, { enunciado: poly([[1, 2], [p + q, 1], [p * q, 0]]), pregunta, regla, correcta: facs(-p, -q), malas: [facs(p, q), facs(-p, q), facs(p, -q)],
      pasos: [`Busca dos números que multiplicados den ${n(p * q)} y sumados den ${n(p + q)}: ${n(p)} y ${n(q)}.`, `${par(p)} · ${par(q)} = ${n(p * q)} y ${n(p)} + ${par(q)} = ${n(p + q)}.`] });
  }
  if (t === 'tria') {
    const a = pick(r, [2, 3]); let q = nz(r, -5, 5), s = nz(r, -6, 6); while (mcd(a, q) !== 1) q = nz(r, -5, 5); while (Math.abs(s) === Math.abs(q)) s = nz(r, -6, 6);
    const f = (b: number, c: number) => `(${poly([[a, 1], [b, 0]])})(${poly([[1, 1], [c, 0]])})`;
    if (a * s + q === 0) return factorizar(r);
    return mk(r, { enunciado: poly([[a, 2], [a * s + q, 1], [q * s, 0]]), pregunta, regla, correcta: f(q, s), malas: [f(-q, -s), f(s, q), f(q, -s)],
      pasos: [`Producto a · c = ${n(a * q * s)} y suma b = ${n(a * s + q)}: los números son ${n(a * s)} y ${n(q)}.`, `Parte el término del medio: ${suma([[a, 'x^{2}'], [a * s, 'x'], [q, 'x'], [q * s, '']])}.`, `Factor común por parejas: ${f(q, s)}.`] });
  }
  const a = int(r, 2, 9);
  return mk(r, { enunciado: `x^{3} − ${a * a}x`, pregunta, regla, correcta: `x(x + ${a})(x − ${a})`, malas: [`x(x − ${a})^{2}`, `x(x^{2} − ${a})`, `x^{2}(x − ${a * a})`], pasos: [`Factor común x: x(x² − ${a * a}).`, `Lo de dentro es una diferencia de cuadrados: (x + ${a})(x − ${a}).`] });
};

const NO_REAL = 'No tiene solución real';
const ecuaciones = (r: Rng): Pregunta => {
  const t = pick(r, ['lin', 'cuad', 'cuad', 'cuada', 'sinc', 'no'] as const);
  const dos = (a: string, b: string) => `x = ${a} y x = ${b}`;
  const formula = '**x = (−b ± √D)/(2a), con D = b² − 4ac.** Calcula D primero.';
  if (t === 'lin') {
    const s = nz(r, -8, 8), a = int(r, 2, 6), b = nz(r, -5, 5); let c = nz(r, -4, 5); while (c === a) c = nz(r, -4, 5);
    const d = a * (s - b) - c * s;
    return mk(r, { enunciado: `${a}(${poly([[1, 1], [-b, 0]])}) = ${poly([[c, 1], [d, 0]])}`, pregunta: 'Resuelve', regla: '**Quita paréntesis**, junta las x a un lado y los números al otro, y divide.',
      correcta: `x = ${n(s)}`, malas: [`x = ${fr(d + b, a - c)}`, `x = ${n(-s)}`, `x = ${fr(d - a * b, a - c)}`], relleno: () => `x = ${n(nz(r, -12, 12))}`,
      pasos: [`Quita el paréntesis: ${poly([[a, 1], [-a * b, 0]])} = ${poly([[c, 1], [d, 0]])}.`, `Junta: ${mono(a - c, 1)} = ${n(d + a * b)}.`, `Divide entre ${n(a - c)}: x = ${n(s)}.`] });
  }
  if (t === 'cuad' || t === 'cuada') {
    const a = t === 'cuad' ? 1 : pick(r, [2, 3]);
    let p = nz(r, -7, 7), q = nz(r, -7, 7); // roots p/a and q
    while (mcd(p, a) !== 1 || Math.abs(p) === Math.abs(q) || p + a * q === 0) { p = nz(r, -7, 7); q = nz(r, -7, 7); }
    const b = -(p + a * q), c = p * q, D = b * b - 4 * a * c, raiz = Math.sqrt(D);
    const txt = (u: [number, number], v: [number, number]) => { const s = [u, v].sort((m, k) => m[0] / m[1] - k[0] / k[1]).map((f) => fr(f[0], f[1])); return dos(s[0], s[1]); };
    return mk(r, { enunciado: `${poly([[a, 2], [b, 1], [c, 0]])} = 0`, pregunta: 'Resuelve', regla: formula, correcta: txt([p, a], [q, 1]),
      malas: shuffle(r, [txt([-p, a], [-q, 1]), a === 1 ? txt([p, 1], [-q, 1]) : txt([p, 1], [a * q, 1]), NO_REAL]),
      pasos: [`a = ${a}, b = ${n(b)}, c = ${n(c)}.`, `D = ${par(b)}² − 4 · ${a} · ${par(c)} = ${b * b} ${-4 * a * c < 0 ? '−' : '+'} ${Math.abs(4 * a * c)} = ${D}.`, `x = [[${n(-b)} ± ${raiz}//${2 * a}]]: ${txt([p, a], [q, 1])}.`] });
  }
  if (t === 'sinc') {
    const k = nz(r, -9, 9);
    return mk(r, { enunciado: `x^{2} = ${mono(k, 1)}`, pregunta: 'Resuelve', regla: '**No dividas entre x:** perderías la solución x = 0. Pasa todo a un lado y saca factor común.',
      correcta: k > 0 ? dos('0', n(k)) : dos(n(k), '0'), malas: [`x = ${n(k)}`, k > 0 ? dos(n(-k), n(k)) : dos(n(k), n(-k)), 'x = 0'], pasos: [`${poly([[1, 2], [-k, 1]])} = 0.`, `x${fac(k)} = 0, así que x = 0 o x = ${n(k)}.`] });
  }
  const m = nz(r, -4, 4), e = int(r, 1, 3), b = -2 * m, c = m * m + e * e, D = b * b - 4 * c;
  return mk(r, { enunciado: `${poly([[1, 2], [b, 1], [c, 0]])} = 0`, pregunta: 'Resuelve', regla: formula, correcta: NO_REAL, malas: [dos(n(m - e), n(m + e)), dos(n(-m - e), n(-m + e)), `x = ${n(m)}`],
    pasos: [`D = ${par(b)}² − 4 · 1 · ${c} = ${b * b} − ${4 * c} = ${n(D)}.`, 'D es negativo y no existe su raíz cuadrada real: no hay solución.'] });
};

type Op = '<' | '≤' | '>' | '≥';
const gira: Record<Op, Op> = { '<': '>', '≤': '≥', '>': '<', '≥': '≤' };
const semi = (op: Op, k: number) => ({ '<': `(−∞, ${n(k)})`, '≤': `(−∞, ${n(k)}]`, '>': `(${n(k)}, +∞)`, '≥': `[${n(k)}, +∞)` })[op];
const fuera = (lo: number, hi: number, c: boolean) => `(−∞, ${n(lo)}${c ? ']' : ')'} ∪ ${c ? '[' : '('}${n(hi)}, +∞)`;
const entre = (lo: number, hi: number, c: boolean) => `${c ? '[' : '('}${n(lo)}, ${n(hi)}${c ? ']' : ')'}`;
const desigualdades = (r: Rng): Pregunta => {
  const op = pick(r, ['<', '≤', '>', '≥'] as const), c = op === '≤' || op === '≥';
  if (r() < 0.55) {
    const b = pick(r, [-5, -4, -3, -2, 2, 3, 4]), s = int(r, -7, 7), a = nz(r, -9, 9), sol = b < 0 ? gira[op] : op, otro = ({ '<': '≤', '≤': '<', '>': '≥', '≥': '>' } as const)[sol];
    return mk(r, { enunciado: `${suma([[a, ''], [b, 'x']])} ${op} ${n(a + b * s)}`, pregunta: '¿Cuál es la solución?', regla: '**Al dividir entre un negativo, el signo se gira.** [ ] incluye el extremo y ( ) no.',
      correcta: semi(sol, s), malas: [semi(gira[sol], s), semi(otro, s), semi(gira[otro], s)],
      pasos: [`Pasa el ${n(a)}: ${mono(b, 1)} ${op} ${n(b * s)}.`, b < 0 ? `Divide entre ${n(b)} y gira el signo: x ${sol} ${n(s)}.` : `Divide entre ${b}, que es positivo, y el signo no cambia: x ${sol} ${n(s)}.`, `En intervalo: ${semi(sol, s)}.`] });
  }
  const dentro = op === '<' || op === '≤', simple = r() < 0.4; let lo: number, hi: number, abs: string;
  if (simple) { hi = int(r, 1, 9); lo = -hi; abs = 'x'; } else { lo = int(r, -7, 4); hi = lo + int(r, 1, 8); if (lo + hi === 0) hi += 1; abs = poly([[2, 1], [-(lo + hi), 0]]); }
  const d = simple ? hi : hi - lo, ok = dentro ? entre(lo, hi, c) : fuera(lo, hi, c);
  return mk(r, { enunciado: `|${abs}| ${op} ${d}`, pregunta: '¿Cuál es la solución?', regla: '**|x| < d** es estar entre −d y d. **|x| > d** es estar fuera: a la izquierda de −d o a la derecha de d.',
    correcta: ok, malas: [dentro ? fuera(lo, hi, c) : entre(lo, hi, c), dentro ? entre(lo, hi, !c) : fuera(lo, hi, !c), semi(op, hi)],
    pasos: [...(simple ? [] : [dentro ? `Escribe −${d} ${op} ${abs} ${op} ${d}.` : `Son dos casos: ${abs} ${gira[op]} −${d} o ${abs} ${op} ${d}.`]), dentro ? `Queda ${n(lo)} ${op} x ${op} ${n(hi)}.` : `Queda x ${gira[op]} ${n(lo)} o x ${op} ${n(hi)}.`, `En intervalo: ${ok}.`] });
};

const sumatorias = (r: Rng): Pregunta => {
  const t = pick(r, ['lin', 'lin', 'cuad', 'cte'] as const);
  if (t === 'lin') {
    const a = int(r, 2, 6), b = nz(r, -5, 6), m = pick(r, [1, 1, 1, 2, 3]), N = m + int(r, 3, 5), xs = Array.from({ length: N - m + 1 }, (_, i) => a * (m + i) + b), S = xs.reduce((u, v) => u + v, 0), sk = (S - b * xs.length) / a;
    return mk(r, { enunciado: `§k = ${m};${N}§ (${poly([[a, 1], [b, 0]], 'k')})`, pregunta: '¿Cuánto da?', regla: '**Sustituye k por cada entero y suma.** De m a n hay n − m + 1 términos. La constante se suma en todos.',
      correcta: n(S), malas: [n(a * sk + b), n(xs[xs.length - 1]), n(S - xs[xs.length - 1])], relleno: () => n(S + nz(r, -9, 9)),
      pasos: [`Término a término: ${xs.map((v, i) => (i ? par(v) : n(v))).join(' + ')} = ${n(S)}.`, m === 1 ? `Con fórmula: ${a} · ${sk} ${b < 0 ? '−' : '+'} ${Math.abs(b)} · ${xs.length} = ${n(S)}.` : `Hay ${N} − ${m} + 1 = ${xs.length} términos.`] });
  }
  if (t === 'cuad') {
    const N = int(r, 3, 7), S = (N * (N + 1) * (2 * N + 1)) / 6, s1 = (N * (N + 1)) / 2;
    return mk(r, { enunciado: `§k = 1;${N}§ k^{2}`, pregunta: '¿Cuánto da?', regla: '**Σk² = n(n + 1)(2n + 1)/6**, solo si k empieza en 1.', correcta: n(S), malas: [n(s1 * s1), n(s1), n(N * N)], relleno: () => n(S + nz(r, -9, 9)),
      pasos: [`${Array.from({ length: N }, (_, i) => (i + 1) ** 2).join(' + ')} = ${S}.`, `Con fórmula: [[${N} · ${N + 1} · ${2 * N + 1}//6]] = ${S}.`] });
  }
  const c = int(r, 2, 9), m = int(r, 2, 6), N = m + int(r, 3, 8), k = N - m + 1;
  return mk(r, { enunciado: `§k = ${m};${N}§ ${c}`, pregunta: '¿Cuánto da?', regla: '**De m a n hay n − m + 1 términos**, porque el primero también cuenta.', correcta: n(c * k), malas: [n(c * (k - 1)), n(c), n(c * N)], relleno: () => n(c * int(r, 2, 20)),
    pasos: [`Términos: ${N} − ${m} + 1 = ${k}.`, `Sumas ${k} veces el ${c}: ${k} · ${c} = ${c * k}.`] });
};

const beneficio = (r: Rng): Pregunta => {
  const m = pick(r, [4, 5, 6, 8, 10, 12, 15, 20, 25]), v = int(r, 3, 30), p = v + m, cero = r() < 0.35, q = pick(r, [150, 200, 250, 300, 400, 500, 600, 800]);
  const F = cero ? m * q : pick(r, [500, 600, 900, 1000, 1500, 2000, 3000, 4000, 5000, 6000].filter((f) => f < m * q)), T = m * q - F, s = cero ? 'q = ' : 'q ≥ ';
  const cand = [T / m, (T + F) / p, F / m, (T + F) / v].map(Math.round).filter((c) => c > 0 && c !== q).map((c) => s + c);
  return mk(r, { texto: true, enunciado: `Precio **${p} €** · coste variable **${v} €** por unidad · costes fijos **${F} €**`, pregunta: cero ? '¿Cuántas unidades hacen falta para no perder dinero (B = 0)?' : `¿Cuántas unidades dan al menos ${T} € de beneficio?`,
    regla: '**B = p · q − (coste variable · q + coste fijo).** El menos afecta a todo el coste.', correcta: s + q, malas: cand, relleno: () => s + (q + 50 * nz(r, -2, 5)),
    pasos: [`B = ${p}q − (${v}q + ${F}) = ${m}q − ${F}.`, cero ? `${m}q − ${F} = 0, así que ${m}q = ${F}.` : `${m}q − ${F} ≥ ${T}, así que ${m}q ≥ ${T + F}.`, `${s}${T + F} : ${m} = ${q} unidades.`] });
};

// ── Tema 2 ───────────────────────────────────────────────────────────────────────────
const dominio = (r: Rng): Pregunta => {
  const t = pick(r, ['raiz', 'raiz', 'den', 'den2'] as const), k = nz(r, -8, 8), regla = '**Dos prohibiciones:** dividir entre 0 y la raíz cuadrada de un negativo.', pregunta = '¿Cuál es el dominio?';
  const sin = (a: number) => `(−∞, ${n(a)}) ∪ (${n(a)}, +∞)`;
  if (t === 'raiz') {
    const s = pick(r, [1, -1]), den = suma(s > 0 ? [[1, 'x'], [-k, '']] : [[k, ''], [-1, 'x']]), op: Op = s > 0 ? '≥' : '≤';
    return mk(r, { enunciado: `f(x) = √(${den})`, pregunta, regla, correcta: semi(op, k), malas: [semi(gira[op], k), semi(s > 0 ? '>' : '<', k), sin(k)], pasos: [`Lo de dentro tiene que ser ≥ 0: ${den} ≥ 0.`, `Despeja: x ${op} ${n(k)}. El ${n(k)} sí entra, porque √0 = 0.`] });
  }
  if (t === 'den') {
    let a = nz(r, -8, 8); while (a === -k || a === k) a = nz(r, -8, 8);
    return mk(r, { enunciado: `f(x) = [[${poly([[1, 1], [a, 0]])}//${poly([[1, 1], [-k, 0]])}]]`, pregunta, regla, correcta: sin(k), malas: [sin(-k), sin(-a), semi('>', k)], relleno: () => sin(nz(r, -9, 9)), pasos: [`El denominador no puede ser 0: ${poly([[1, 1], [-k, 0]])} = 0 cuando x = ${n(k)}.`, `Todos los números valen menos ${n(k)}. Que el de arriba sea 0 no es problema.`] });
  }
  const a = int(r, 1, 7), tres = `(−∞, −${a}) ∪ (−${a}, ${a}) ∪ (${a}, +∞)`;
  return mk(r, { enunciado: `f(x) = [[${int(r, 1, 9)}//x^{2} − ${a * a}]]`, pregunta, regla, correcta: tres, malas: [sin(a), entre(-a, a, false), fuera(-a, a, false)], pasos: [`x² − ${a * a} = 0 cuando x = ${a} o x = −${a}.`, `Se quitan esos dos puntos y vale todo lo demás.`] });
};

const PAR = 'Par (eje y)', IMPAR = 'Impar (origen)', NINGUNA = 'Sin simetría';
const simetria = (r: Rng): Pregunta => {
  const tipo = pick(r, ['par', 'impar', 'no'] as const); let f: string, menos: string;
  const a = nz(r, -5, 5), b = nz(r, -9, 9), c = nz(r, -9, 9);
  if (tipo === 'par') {
    if (r() < 0.25) { const k = int(r, 1, 9); f = menos = `[[${Math.abs(a)}//x^{2} + ${k}]]`; } else f = menos = poly([[a, pick(r, [4, 6])], [b, 2], ...(r() < 0.5 ? [[c, 0] as [number, number]] : [])]);
  } else if (tipo === 'impar') {
    if (r() < 0.25) { const k = int(r, 1, 9), m = Math.abs(a); f = `[[${mono(m, 1)}//x^{2} + ${k}]]`; menos = `−${f}`; } else { const e = pick(r, [3, 5]); f = poly([[a, e], [b, 1]]); menos = poly([[-a, e], [-b, 1]]); }
  } else { const e = pick(r, [[2, 1, 0], [3, 2, 1], [3, 1, 0], [4, 1, 0]]); f = poly([[a, e[0]], [b, e[1]], [c, e[2]]]); const s = (v: number, k: number) => (k % 2 ? -v : v); menos = poly([[s(a, e[0]), e[0]], [s(b, e[1]), e[1]], [s(c, e[2]), e[2]]]); }
  const ok = { par: PAR, impar: IMPAR, no: NINGUNA }[tipo];
  return mk(r, { enunciado: `f(x) = ${f}`, pregunta: '¿Qué simetría tiene?', regla: '**Calcula f(−x).** Si da f(x) es par; si da −f(x) es impar.', correcta: ok, malas: [PAR, IMPAR, NINGUNA], fijo: true,
    pasos: [`f(−x) = ${menos}.`, { par: 'Es igual que f(x): par, simétrica respecto al eje y.', impar: 'Han cambiado todos los signos, es −f(x): impar, simétrica respecto al origen.', no: 'Han cambiado unos signos sí y otros no: no es f(x) ni −f(x).' }[tipo]] });
};

const cortes = (r: Rng): Pregunta => {
  const regla = '**Eje x:** resuelve f(x) = 0. **Eje y:** calcula f(0).';
  if (r() < 0.2) { const a = int(r, 1, 6); return mk(r, { enunciado: `f(x) = x^{3} − ${a === 1 ? '' : a * a}x`, pregunta: '¿Dónde corta al eje x?', regla, correcta: `(−${a}, 0), (0, 0) y (${a}, 0)`, malas: [`(−${a}, 0) y (${a}, 0)`, a === 1 ? '(0, 0)' : `(−${a * a}, 0), (0, 0) y (${a * a}, 0)`, `(0, 0) y (${a}, 0)`], pasos: [`Factor común: x(x² − ${a * a}) = 0.`, `x = 0, x = ${a} y x = −${a}. No olvides el 0.`] }); }
  let p = nz(r, -8, 8), q = nz(r, -8, 8); while (Math.abs(p) === Math.abs(q)) { p = nz(r, -8, 8); q = nz(r, -8, 8); } if (p > q) [p, q] = [q, p];
  const f = poly([[1, 2], [-(p + q), 1], [p * q, 0]]), X = (a: number, b: number) => (a < b ? `(${n(a)}, 0) y (${n(b)}, 0)` : `(${n(b)}, 0) y (${n(a)}, 0)`);
  if (r() < 0.6) return mk(r, { enunciado: `f(x) = ${f}`, pregunta: '¿Dónde corta al eje x?', regla, correcta: X(p, q), malas: [X(-p, -q), `(0, ${n(p)}) y (0, ${n(q)})`, `(0, ${n(p * q)})`], pasos: [`${f} = 0.`, `Factoriza: ${facs(p, q)} = 0.`, `x = ${n(p)} y x = ${n(q)}, con y = 0.`] });
  return mk(r, { enunciado: `f(x) = ${f}`, pregunta: '¿Dónde corta al eje y?', regla, correcta: `(0, ${n(p * q)})`, malas: [`(${n(p * q)}, 0)`, `(0, ${n(-p * q)})`, X(p, q)], pasos: [`Pon x = 0: solo queda el número suelto, f(0) = ${n(p * q)}.`, 'El punto lleva el 0 en la x.'] });
};

// ── Tema 3 ───────────────────────────────────────────────────────────────────────────
const lim = (a: string) => `lím_{x→${a}}`;
const ceros = (r: Rng): Pregunta => {
  const a = nz(r, -5, 5); let p = nz(r, -8, 8); while (p === a) p = nz(r, -8, 8);
  const regla = '**Sustituye primero.** Si sale 0/0, factoriza, cancela y vuelve a sustituir.', num = poly([[1, 2], [-(a + p), 1], [a * p, 0]]);
  if (r() < 0.6) return mk(r, { enunciado: `${lim(n(a))} [[${num}//${poly([[1, 1], [-a, 0]])}]]`, pregunta: '¿Cuánto vale?', regla, correcta: n(a - p), malas: [n(a + p), '0', 'No existe'], relleno: () => n(nz(r, -12, 12)),
    pasos: [`Con x = ${n(a)} sale 0/0.`, `Arriba: ${fac(a)}${fac(p)}.`, `Se cancela ${fac(a)} y queda ${poly([[1, 1], [-p, 0]])}.`, `Sustituye otra vez: ${n(a)} ${p > 0 ? '−' : '+'} ${Math.abs(p)} = ${n(a - p)}.`] });
  let s = nz(r, -8, 8); while (s === a || s === p) s = nz(r, -8, 8);
  const N = a - p, D = a - s;
  return mk(r, { enunciado: `${lim(n(a))} [[${num}//${poly([[1, 2], [-(a + s), 1], [a * s, 0]])}]]`, pregunta: '¿Cuánto vale?', regla, correcta: fr(N, D), malas: [fr(D, N), '0', 'No existe', '1'].filter((m) => m !== fr(N, D)), relleno: () => fr(N + int(r, 1, 5), D),
    pasos: [`Con x = ${n(a)} sale 0/0.`, `Factoriza: [[${fac(a)}${fac(p)}//${fac(a)}${fac(s)}]].`, `Cancela y sustituye: [[${n(N)}//${n(D)}]]${fr(N, D) === `[[${n(N)}//${n(D)}]]` ? '' : ` = ${fr(N, D)}`}.`] });
};

const infinito = (r: Rng): Pregunta => {
  const p = int(r, 1, 3), q = int(r, 1, 3), A = nz(r, -9, 9); let B = int(r, 1, 9); while (B === Math.abs(A)) B = int(r, 1, 9);
  const sup = poly([[A, p], [nz(r, -9, 9), p - 1]]), inf = poly([[B, q], [nz(r, -9, 9), q - 1]]), ok = p === q ? fr(A, B) : p < q ? '0' : A > 0 ? '+∞' : '−∞';
  return mk(r, { enunciado: `${lim('+∞')} [[${sup}//${inf}]]`, pregunta: '¿Cuánto vale?', regla: '**Compara solo los grados mayores** de arriba y de abajo.', correcta: ok, malas: [fr(A, B), '0', A > 0 ? '+∞' : '−∞', fr(B, A)],
    pasos: [`Arriba manda ${mono(A, p)} (grado ${p}) y abajo ${mono(B, q)} (grado ${q}).`, p === q ? `Mismo grado: cociente de los coeficientes, ${fr(A, B)}.` : p < q ? 'Más grado abajo: el límite es 0.' : `Más grado arriba: se va a infinito, con el signo de ${n(A)}.`] });
};

const CONT = ['Continua', 'Discontinuidad evitable', 'Discontinuidad de salto', 'Discontinuidad infinita'];
const continuidad = (r: Rng): Pregunta => {
  const a = int(r, -4, 4), regla = '**Continua en a:** existe f(a), existe el límite y los dos coinciden.', t = pick(r, ['evitable', 'infinita', 'salto', 'continua', 'k', 'k'] as const), en = `En x = ${n(a)}, ¿cómo es f?`;
  if (t === 'evitable') { let p = nz(r, -6, 6); while (p === a) p = nz(r, -6, 6); return mk(r, { enunciado: `f(x) = [[${poly([[1, 2], [-(a + p), 1], [a * p, 0]])}//${poly([[1, 1], [-a, 0]])}]]`, pregunta: en, regla, correcta: CONT[1], malas: CONT, fijo: true, pasos: [`f(${n(a)}) no existe, porque el denominador es 0.`, `Pero el límite sí: al cancelar ${a === 0 ? 'x' : fac(a)} queda ${poly([[1, 1], [-p, 0]])}, que tiende a ${n(a - p)}.`, 'Solo falta un punto: es evitable.'] }); }
  if (t === 'infinita') { const k = int(r, 1, 9); return mk(r, { enunciado: `f(x) = [[${k}//${poly([[1, 1], [-a, 0]])}]]`, pregunta: en, regla, correcta: CONT[3], malas: CONT, fijo: true, pasos: [`Al acercarse a ${n(a)}, el denominador tiende a 0 y el numerador es ${k}.`, 'f se dispara a ±∞: hay asíntota vertical.'] }); }
  const m = pick(r, [1, 2, 3]), c = pick(r, [-2, -1, 2, 3].filter((v) => v !== m)), b = int(r, -5, 5), der = c * a + b;
  if (t === 'k') { const k = der - m * a; return mk(r, { enunciado: `f(x) = ${mono(m, 1)} + k si x < ${n(a)}\nf(x) = ${poly([[c, 1], [b, 0]])} si x ≥ ${n(a)}`, pregunta: `¿Qué k hace que f sea continua en x = ${n(a)}?`, regla, correcta: `k = ${n(k)}`, malas: [`k = ${n(-k)}`, `k = ${n(der)}`, `k = ${n(der + m * a)}`], relleno: () => `k = ${n(int(r, -15, 15))}`,
    pasos: [`Por la izquierda: ${m === 1 ? '' : `${m} · `}${par(a)} + k = ${n(m * a)} + k.`, `Por la derecha: ${n(der)}.`, `Iguala: k = ${n(der)} − ${par(m * a)} = ${n(k)}.`] }); }
  const salto = t === 'salto' ? nz(r, -4, 4) : 0, bi = der + salto - m * a;
  return mk(r, { enunciado: `f(x) = ${poly([[m, 1], [bi, 0]])} si x < ${n(a)}\nf(x) = ${poly([[c, 1], [b, 0]])} si x ≥ ${n(a)}`, pregunta: en, regla, correcta: salto ? CONT[2] : CONT[0], malas: CONT, fijo: true,
    pasos: [`Por la izquierda tiende a ${n(der + salto)}.`, `Por la derecha, y en el punto, vale ${n(der)}.`, salto ? 'Los laterales son distintos: hay un salto.' : 'Coinciden los laterales y f(a): es continua.'] });
};

// ── Tema 4 ───────────────────────────────────────────────────────────────────────────
const potencia = (r: Rng): Pregunta => {
  const t = pick(r, ['mono', 'mono', 'den', 'raiz', 'poli'] as const), regla = '**(xⁿ)′ = n · xⁿ⁻¹.** Baja el exponente delante y quítale 1.', pregunta = '¿Cuál es f′(x)?';
  if (t === 'mono') {
    const a = nz(r, -9, 9), e = int(r, 1, 6);
    return mk(r, { enunciado: `f(x) = ${mono(a, e)}`, pregunta, regla, correcta: mono(a * e, e - 1), malas: [mono(a * e, e), mono(a, e - 1), mono(a * e, e + 1), '0'], relleno: () => mono(nz(r, -30, 30), int(r, 0, 5)), pasos: [`Baja el exponente: ${n(a)} · ${e} = ${n(a * e)}.`, `Quita 1 al exponente: ${e} − 1 = ${e - 1}${e === 1 ? ', y x⁰ = 1' : ''}.`] });
  }
  if (t === 'den') {
    const a = int(r, 1, 9), e = int(r, 1, 4), x = pot('x', e);
    return mk(r, { enunciado: `f(x) = [[${a}//${x}]]`, pregunta, regla, correcta: `−[[${a * e}//${pot('x', e + 1)}]]`, malas: [`[[${a * e}//${pot('x', e + 1)}]]`, e === 1 ? `[[${a}//x^{3}]]` : `−[[${a * e}//${pot('x', e - 1)}]]`, `[[${a}//${mono(e, e - 1)}]]`], pasos: [`Reescribe: ${a === 1 ? '' : a}x^{−${e}}.`, `Baja el exponente: ${a} · (−${e}) = −${a * e}.`, `Quita 1: −${e} − 1 = −${e + 1}, que vuelve abajo como ${pot('x', e + 1)}.`] });
  }
  if (t === 'raiz') {
    const k = 2 * int(r, 1, 6);
    return mk(r, { enunciado: `f(x) = ${k}√(x)`, pregunta, regla, correcta: `[[${k / 2}//√(x)]]`, malas: [`[[${k}//√(x)]]`, `${k / 2 === 1 ? '' : k / 2}√(x)`, `−[[${k / 2}//√(x)]]`], pasos: [`Reescribe: ${k}x^{1/2}.`, `Baja el exponente: ${k} · 1/2 = ${k / 2}.`, `1/2 − 1 = −1/2, así que √x queda abajo.`] });
  }
  const [a, b, c] = [nz(r, -5, 5), nz(r, -6, 6), nz(r, -9, 9)], e = int(r, 3, 5);
  return mk(r, { enunciado: `f(x) = ${poly([[a, e], [b, 2], [c, 0]])}`, pregunta, regla, correcta: poly([[a * e, e - 1], [2 * b, 1]]), malas: [poly([[a * e, e - 1], [2 * b, 1], [c, 0]]), poly([[a * e, e - 1], [2 * b, 2]]), poly([[a, e - 1], [b, 1]])], pasos: [`${mono(a, e)} pasa a ${mono(a * e, e - 1)} y ${mono(b, 2)} pasa a ${mono(2 * b, 1)}.`, `El ${n(c)} es una constante: su derivada es 0 y desaparece.`] });
};

const reglas = (r: Rng): Pregunta => {
  const t = pick(r, ['prod', 'coc', 'cad'] as const), pregunta = '¿Cuál es f′(x)?';
  if (t === 'prod') {
    const a = nz(r, -5, 5), b = int(r, 2, 5), c = nz(r, -6, 6);
    return mk(r, { enunciado: `f(x) = (${poly([[1, 2], [a, 0]])})(${poly([[b, 1], [c, 0]])})`, pregunta, regla: '**Producto:** (u · v)′ = u′ · v + u · v′', correcta: poly([[3 * b, 2], [2 * c, 1], [a * b, 0]]), malas: [mono(2 * b, 1), poly([[b, 2], [2 * c, 1], [-a * b, 0]]), poly([[2 * b, 2], [2 * c, 1]])],
      pasos: [`u′ = 2x y v′ = ${b}.`, `2x(${poly([[b, 1], [c, 0]])}) + ${b}(${poly([[1, 2], [a, 0]])}).`, `Desarrolla: ${suma([[2 * b, 'x^{2}'], [2 * c, 'x'], [b, 'x^{2}'], [a * b, '']])} = ${poly([[3 * b, 2], [2 * c, 1], [a * b, 0]])}.`] });
  }
  if (t === 'coc') {
    const a = int(r, 1, 5), b = nz(r, -7, 7), c = nz(r, -7, 7), N = a * c - b; if (N === 0) return reglas(r);
    const d = poly([[1, 1], [c, 0]]), F = (k: number, den: string) => `${k < 0 ? '−' : ''}[[${Math.abs(k)}//${den}]]`;
    return mk(r, { enunciado: `f(x) = [[${poly([[a, 1], [b, 0]])}//${d}]]`, pregunta, regla: '**Cociente:** (u/v)′ = (u′ · v − u · v′)/v². El orden importa.', correcta: F(N, `(${d})^{2}`), malas: [F(-N, `(${d})^{2}`), n(a), F(N, d)],
      pasos: [`u′ = ${a} y v′ = 1.`, `Arriba: ${a === 1 ? '' : a}(${d}) − (${poly([[a, 1], [b, 0]])}) = ${n(N)}.`, `Abajo: (${d})².`] });
  }
  const a = int(r, 1, 4), b = nz(r, -7, 7), e = int(r, 2, 5), u = `(${poly([[a, 2], [b, 0]])})`;
  return mk(r, { enunciado: `f(x) = ${u}^{${e}}`, pregunta, regla: '**Cadena:** (uⁿ)′ = n · uⁿ⁻¹ · u′. No olvides la derivada de dentro.', correcta: `${2 * a * e}x${pot(u, e - 1)}`, malas: [`${e}${pot(u, e - 1)}`, `${2 * a * e}x${pot(u, e)}`, `${pot(`(${mono(2 * a, 1)})`, e)}`], pasos: [`De fuera: ${e}${pot(u, e - 1)}.`, `De dentro: ${mono(2 * a, 1)}.`, `Multiplica: ${e} · ${2 * a}x = ${2 * a * e}x.`] });
};

const tangente = (r: Rng): Pregunta => {
  const a = nz(r, -3, 4), b = int(r, -4, 4), c = int(r, -6, 6), m = 2 * a + b, y0 = a * a + b * a + c, k = y0 - m * a; if (m === 0) return tangente(r);
  const Y = (s: number, t: number) => `y = ${poly([[s, 1], [t, 0]])}`;
  return mk(r, { enunciado: `f(x) = ${poly([[1, 2], [b, 1], [c, 0]])}`, pregunta: `¿Cuál es la recta tangente en x = ${n(a)}?`, regla: '**y − f(a) = f′(a)(x − a).** La pendiente es la derivada en el punto.', correcta: Y(m, k), malas: [Y(m, y0), Y(m, -k), Y(y0, m), Y(-m, k)], relleno: () => Y(m, int(r, -20, 20)),
    pasos: [`f(${n(a)}) = ${n(y0)}.`, `f′(x) = ${poly([[2, 1], [b, 0]])}, así que f′(${n(a)}) = ${n(m)}.`, `y ${y0 < 0 ? '+' : '−'} ${Math.abs(y0)} = ${m === 1 ? '' : m === -1 ? '−' : n(m)}${fac(a)}, es decir, ${Y(m, k)}.`] });
};

const marginal = (r: Rng): Pregunta => {
  const q = pick(r, [5, 10, 20, 30, 50]), regla = '**Marginal = derivada.** El coste fijo no influye en el coste marginal.';
  if (r() < 0.6) {
    const a = int(r, 1, 4), b = int(r, 2, 20), F = 50 * int(r, 1, 10), cm = 2 * a * q + b, C = a * q * q + b * q + F;
    return mk(r, { enunciado: `c(q) = ${poly([[a, 2], [b, 1], [F, 0]], 'q')}`, pregunta: `¿Cuál es el coste marginal en q = ${q}?`, regla, correcta: `${cm} €`, malas: [`${C} €`, `${n(+(C / q).toFixed(2))} €`, `${cm + F} €`], relleno: () => `${cm + int(r, 1, 30)} €`, pasos: [`c′(q) = ${poly([[2 * a, 1], [b, 0]], 'q')}.`, `c′(${q}) = ${2 * a} · ${q} + ${b} = ${cm}. La unidad siguiente cuesta unos ${cm} €.`] });
  }
  const b = int(r, 1, 3), a = 2 * b * q + 10 * int(r, 1, 9), im = a - 2 * b * q;
  return mk(r, { enunciado: `p = ${poly([[a, 0], [-b, 1]], 'q')}`, pregunta: `¿Cuál es el ingreso marginal en q = ${q}?`, regla: '**Primero I = p · q y después deriva.** No derives el precio.', correcta: `${im} €`, malas: [`${n(-b)} €`, `${a - b * q} €`, `${(a - b * q) * q} €`], relleno: () => `${im + int(r, 1, 30)} €`, pasos: [`I = p · q = ${poly([[a, 1], [-b, 2]], 'q')}.`, `I′ = ${poly([[a, 0], [-2 * b, 1]], 'q')}.`, `I′(${q}) = ${a} − ${2 * b * q} = ${im}.`] });
};

// ── Tema 5 ───────────────────────────────────────────────────────────────────────────
const estudio = (r: Rng): Pregunta => {
  const s = pick(r, [1, 1, -1]), p = int(r, -4, 2), q = p + 2 * int(r, 1, 3), m = (p + q) / 2; // f′ = 3s(x − p)(x − q)
  const f = poly([[s, 3], [-3 * s * m, 2], [3 * s * p * q, 1], [int(r, -5, 5), 0]]), max = s > 0 ? p : q, min = s > 0 ? q : p, X = (v: number) => `x = ${n(v)}`, t = pick(r, ['max', 'min', 'inf', 'dec', 'cre'] as const);
  const d1 = `f′(x) = ${poly([[3 * s, 2], [-6 * s * m, 1], [3 * s * p * q, 0]])} = 0 en x = ${n(p)} y x = ${n(q)}.`, d2 = `f″(x) = ${poly([[6 * s, 1], [-6 * s * m, 0]])}`, v2 = (x: number) => n(6 * s * (x - m));
  const base = { enunciado: `f(x) = ${f}`, relleno: () => X(int(r, -8, 9)) };
  if (t === 'max') return mk(r, { ...base, pregunta: '¿Dónde está el máximo relativo?', regla: '**f′(a) = 0 y f″(a) < 0:** máximo.', correcta: X(max), malas: [X(min), X(m), X(-max)], pasos: [d1, `${d2}: f″(${n(max)}) = ${v2(max)} < 0 es máximo y f″(${n(min)}) = ${v2(min)} > 0 es mínimo.`] });
  if (t === 'min') return mk(r, { ...base, pregunta: '¿Dónde está el mínimo relativo?', regla: '**f′(a) = 0 y f″(a) > 0:** mínimo.', correcta: X(min), malas: [X(max), X(m), X(-min)], pasos: [d1, `${d2}: f″(${n(min)}) = ${v2(min)} > 0 es mínimo y f″(${n(max)}) = ${v2(max)} < 0 es máximo.`] });
  if (t === 'inf') return mk(r, { ...base, pregunta: '¿Dónde está el punto de inflexión?', regla: '**f″ = 0 y cambia de signo:** inflexión.', correcta: X(m), malas: [X(p), X(q), X(-m)], pasos: [`${d2} = 0.`, `x = ${n(m)}, y f″ cambia de signo ahí.`] });
  const dentro = entre(p, q, false), fu = fuera(p, q, false), dec = t === 'dec', ok = dec === s > 0 ? dentro : fu;
  return mk(r, { enunciado: base.enunciado, pregunta: dec ? '¿Dónde decrece?' : '¿Dónde crece?', regla: '**f′ > 0 crece y f′ < 0 decrece.** Prueba un número en cada tramo.', correcta: ok, malas: [ok === dentro ? fu : dentro, semi('<', m), semi('>', m)], pasos: [d1, `En el centro, f′(${n(m)}) = ${n(3 * s * (m - p) * (m - q))}: entre ${n(p)} y ${n(q)} ${s > 0 ? 'decrece' : 'crece'}, y fuera ${s > 0 ? 'crece' : 'decrece'}.`] });
};

const monopolista = (r: Rng): Pregunta => {
  const B = pick(r, [1, 2, 4]), q = 5 * int(r, 2, 6), C = 10 * int(r, 1, 5), A = C + 2 * B * q, F = 50 * int(r, 1, 6), p = A - B * q, ben = p * q - C * q - F, t = pick(r, ['q', 'p', 'b', 'i'] as const);
  const bt = `B = p · q − c = ${poly([[-B, 2], [A - C, 1], [-F, 0]], 'q')}.`, d = `B′ = ${poly([[-2 * B, 1], [A - C, 0]], 'q')} = 0, así que q = ${q}.`, base = { texto: true, enunciado: `Demanda **p = ${poly([[A, 0], [-B, 1]], 'q')}** · coste **c(q) = ${poly([[C, 1], [F, 0]], 'q')}**` };
  if (t === 'i') {
    const Ai = 2 * B * q, Bi = poly([[-B, 2]], 'q');
    return mk(r, { texto: true, enunciado: `Demanda **p = ${poly([[Ai, 0], [-B, 1]], 'q')}**`, pregunta: '¿Qué q da el ingreso máximo?', regla: '**I = p · q**, deriva, iguala a 0 y despeja.', correcta: `q = ${q}`, malas: [`q = ${2 * q}`, `q = ${B * q}`, `q = ${n(q / 2)}`], relleno: () => `q = ${5 * int(r, 1, 30)}`,
      pasos: [`I = p · q = ${mono(Ai, 1, 'q')} ${Bi.replace('−', '− ')}.`, `I′ = ${poly([[Ai, 0], [-2 * B, 1]], 'q')} = 0, así que q = ${q}.`, `I″ = −${2 * B} < 0: es un máximo.`] });
  }
  if (t === 'q') return mk(r, { ...base, pregunta: '¿Qué q da el beneficio máximo?', regla: '**B = p · q − c**, B′ = 0 y confirma con B″ < 0.', correcta: `q = ${q}`, malas: [`q = ${n(A / (2 * B))}`, `q = ${2 * q}`, `q = ${n((A + C) / (2 * B))}`], relleno: () => `q = ${5 * int(r, 1, 30)}`, pasos: [bt, d, `B″ = −${2 * B} < 0: es un máximo.`] });
  if (t === 'p') return mk(r, { ...base, pregunta: '¿Qué precio da el beneficio máximo?', regla: '**Primero q con B′ = 0.** Después sustituye q en la demanda.', correcta: `p = ${p} €`, malas: [`p = ${q} €`, `p = ${n(A / 2)} €`, `p = ${C} €`], relleno: () => `p = ${p + 5 * int(r, 1, 12)} €`, pasos: [bt, d, `p = ${A} − ${B === 1 ? '' : `${B} · `}${q} = ${p}.`] });
  return mk(r, { ...base, pregunta: '¿Cuál es el beneficio máximo?', regla: '**Halla q con B′ = 0** y sustituye en B, con el coste fijo incluido.', correcta: `B = ${n(ben)} €`, malas: [`B = ${n(ben + F)} €`, `B = ${n(p * q)} €`, `B = ${n(ben + 2 * F)} €`], relleno: () => `B = ${n(ben + 50 * nz(r, -5, 9))} €`, pasos: [bt, d, `B(${q}) = ${n(-B * q * q)} + ${(A - C) * q} − ${F} = ${n(ben)}.`] });
};

// ── Tema 6 ───────────────────────────────────────────────────────────────────────────
const primitivas = (r: Rng): Pregunta => {
  const t = pick(r, ['pot', 'pot', 'ln', 'e', 'inv', 'mix'] as const), regla = '**∫xⁿ dx = xⁿ⁺¹/(n + 1) + C.** Deriva el resultado para comprobar.', pregunta = '¿Cuál es la integral?', C = (s: string) => `${s} + C`, k = int(r, 1, 6), e = int(r, 1, 4);
  if (t === 'pot') { const a = k * (e + 1); return mk(r, { enunciado: `∫ ${mono(a, e)} dx`, pregunta, regla, correcta: C(mono(k, e + 1)), malas: [C(mono(a, e + 1)), C(mono(a * e, e - 1)), C(mono(a * (e + 1), e + 1))], relleno: () => C(mono(int(r, 1, 30), int(r, 1, 6))), pasos: [`Suma 1 al exponente: ${e + 1}.`, `Divide entre el exponente nuevo: ${a} : ${e + 1} = ${k}.`] }); }
  if (t === 'ln') { const a = int(r, 2, 9); return mk(r, { enunciado: `∫ [[${a}//x]] dx`, pregunta, regla: '**∫1/x dx = ln|x| + C.** Es el único caso en que no vale la regla de la potencia.', correcta: C(`${a}ln|x|`), malas: [C(`−[[${a}//x^{2}]]`), C(`[[${a}//x^{2}]]`), C(`ln|x|`)], pasos: [`Saca el ${a} fuera: ${a}∫[[1//x]] dx.`, 'La función cuya derivada es 1/x es ln|x|.'] }); }
  if (t === 'e') { const a = int(r, 2, 9); return mk(r, { enunciado: `∫ ${a}e^{x} dx`, pregunta, regla: '**∫eˣ dx = eˣ + C.** La exponencial no cambia.', correcta: C(`${a}e^{x}`), malas: [C(`${a}e^{x + 1}`), C(`[[${a}e^{x + 1}//x + 1]]`), C(`${a}xe^{x}`)], pasos: [`El ${a} sale fuera y eˣ se queda igual.`] }); }
  if (t === 'inv') { const a = int(r, 2, 9); return mk(r, { enunciado: `∫ [[${a}//x^{2}]] dx`, pregunta, regla: '**Reescribe como potencia** antes de integrar: 1/x² = x⁻².', correcta: C(`−[[${a}//x]]`), malas: [C(`[[${a}//x]]`), C(`${a}ln|x^{2}|`), C(`−[[${2 * a}//x^{3}]]`)], pasos: [`${a}x^{−2}: suma 1 al exponente, −2 + 1 = −1.`, `Divide entre −1: −${a}x^{−1} = −[[${a}//x]].`] }); }
  const b = nz(r, -9, 9), a = k * (e + 2);
  return mk(r, { enunciado: `∫ (${poly([[a, e + 1], [b, 0]])}) dx`, pregunta, regla, correcta: C(poly([[k, e + 2], [b, 1]])), malas: [C(poly([[k, e + 2]])), C(poly([[a, e + 2], [b, 1]])), C(poly([[k, e + 2], [b, 0]]))], pasos: [`${mono(a, e + 1)} da ${mono(k, e + 2)}.`, `La integral de ${n(b)} es ${mono(b, 1)}: no desaparece, como al derivar.`] });
};

const sustitucion = (r: Rng): Pregunta => {
  const a = nz(r, -7, 7), e = int(r, 2, 5), u = `(${poly([[1, 2], [a, 0]])})`, regla = '**u es lo de dentro.** Mira si su derivada está fuera, salvo un número.', pregunta = '¿Cuál es la integral?', t = pick(r, ['uno', 'dos', 'ln'] as const);
  if (t === 'ln') { const b = int(r, 1, 9), v = `x^{2} + ${b}`; return mk(r, { enunciado: `∫ [[2x//${v}]] dx`, pregunta, regla: '**∫u′/u dx = ln|u| + C.** Arriba está la derivada de lo de abajo.', correcta: `ln(${v}) + C`, malas: [`2ln(${v}) + C`, `[[x^{2}//${v}]] + C`, `−[[1//(${v})^{2}]] + C`], pasos: [`u = ${v}, du = 2x dx.`, `∫ [[1//u]] du = ln|u|. Como ${v} siempre es positivo, no hace falta el valor absoluto.`] }); }
  const D = t === 'uno' ? 2 * (e + 1) : e + 1, F = (ex: number, d: number) => `[[${pot(u, ex)}//${d}]] + C`;
  return mk(r, { enunciado: `∫ ${t === 'uno' ? '' : '2'}x${u}^{${e}} dx`, pregunta, regla, correcta: F(e + 1, D), malas: [F(e + 1, t === 'uno' ? e + 1 : 2 * (e + 1)), F(e, t === 'uno' ? 2 * e : e), `[[x^{2}${pot(u, e + 1)}//${D}]] + C`],
    pasos: [`u = ${poly([[1, 2], [a, 0]])}, du = 2x dx.`, t === 'uno' ? `x dx = [[du//2]]: queda [[1//2]] ∫ u^{${e}} du.` : `Queda ∫ u^{${e}} du.`, `Integra y deshaz el cambio: ${F(e + 1, D)}.`] });
};

const definida = (r: Rng): Pregunta => {
  if (r() < 0.35) {
    const k = pick(r, [2, 3, 4, 6, 9]), arriba = r() < 0.6, f = arriba ? `${k}x − x^{2}` : `x^{2} − ${k}x`;
    return mk(r, { enunciado: `y = ${f}`, pregunta: '¿Qué área encierra con el eje x?', regla: '**Primero los cortes, después el signo.** Un área nunca es negativa.', correcta: fr(k ** 3, 6), malas: [fr(-(k ** 3), 6), fr(k ** 3, 2), fr(k ** 3, 3)], pasos: [`Cortes: x = 0 y x = ${k}.`, `Primitiva: ${arriba ? `[[${k}x^{2}//2]] − [[x^{3}//3]]` : `[[x^{3}//3]] − [[${k}x^{2}//2]]`}, entre 0 y ${k}: ${fr((arriba ? 1 : -1) * k ** 3, 6)}.`, arriba ? 'La curva está por encima del eje: esa es el área.' : 'Sale negativo porque la curva está por debajo: toma el valor absoluto.'] });
  }
  const a = int(r, 0, 2), b = a + int(r, 1, 3), cuad = r() < 0.4, m = int(r, 1, 3), c = nz(r, -4, 6), F = (x: number) => (cuad ? m * x ** 3 : m * x * x) + c * x, val = F(b) - F(a), f = cuad ? poly([[3 * m, 2], [c, 0]]) : poly([[2 * m, 1], [c, 0]]), g = (x: number) => (cuad ? 3 * m * x * x : 2 * m * x) + c;
  return mk(r, { enunciado: `∫_{${a}}^{${b}} (${f}) dx`, pregunta: '¿Cuánto vale?', regla: '**∫ de a a b = F(b) − F(a)**, en ese orden.', correcta: n(val), malas: [n(F(b) + F(a)), n(g(b) - g(a)), n(-val), n(F(b))], relleno: () => n(val + nz(r, -9, 9)), pasos: [`F(x) = ${cuad ? poly([[m, 3], [c, 1]]) : poly([[m, 2], [c, 1]])}.`, `F(${b}) = ${n(F(b))} y F(${a}) = ${n(F(a))}.`, `${n(F(b))} − ${par(F(a))} = ${n(val)}.`] });
};

const costeTotal = (r: Rng): Pregunta => {
  const a = int(r, 1, 4), b = int(r, 2, 20), F = 50 * int(r, 1, 10), q = 10 * int(r, 1, 4), base = { texto: true, enunciado: `Coste marginal **c′(q) = ${poly([[2 * a, 1], [b, 0]], 'q')}** · coste fijo **${F} €**` }, c = `c(q) = ∫ c′(q) dq = ${poly([[a, 2], [b, 1]], 'q')} + C.`;
  if (r() < 0.5) return mk(r, { ...base, pregunta: '¿Cuál es el coste total?', regla: '**Integra el marginal.** La C es el coste fijo: c(0).', correcta: poly([[a, 2], [b, 1], [F, 0]], 'q'), malas: [poly([[a, 2], [b, 1]], 'q'), poly([[2 * a, 2], [b, 1], [F, 0]], 'q'), poly([[a, 2], [b + F, 0]], 'q')], pasos: [c, `c(0) = C = ${F}.`] });
  const T = a * q * q + b * q + F;
  return mk(r, { ...base, pregunta: `¿Cuánto cuesta producir ${q} unidades?`, regla: '**Integra el marginal**, añade el coste fijo y sustituye q.', correcta: `${T} €`, malas: [`${T - F} €`, `${2 * a * q + b} €`, `${2 * a * q + b + F} €`], relleno: () => `${T + 10 * int(r, 1, 20)} €`, pasos: [c, `C = ${F}.`, `c(${q}) = ${a * q * q} + ${b * q} + ${F} = ${T}.`] });
};

const excedentes = (r: Rng): Pregunta => {
  const q = 2 * int(r, 2, 10), B = int(r, 1, 3), D = int(r, 1, 3), C = 5 * int(r, 1, 6), A = C + (B + D) * q, p = A - B * q, EC = (B * q * q) / 2, EP = (D * q * q) / 2, t = pick(r, ['eq', 'ec', 'ep'] as const);
  const base = { texto: true, enunciado: `Demanda **p = ${poly([[A, 0], [-B, 1]], 'q')}** · oferta **p = ${poly([[C, 0], [D, 1]], 'q')}**` }, eq = `Equilibrio: ${poly([[A, 0], [-B, 1]], 'q')} = ${poly([[C, 0], [D, 1]], 'q')}, así que q₀ = ${q} y p₀ = ${p}.`, E = (a: number, b: number) => `q₀ = ${a}, p₀ = ${b}`;
  if (t === 'eq') return mk(r, { ...base, pregunta: '¿Cuál es el equilibrio?', regla: '**Equilibrio:** demanda = oferta.', correcta: E(q, p), malas: [E(p, q), E(q, C), E(q, A)], relleno: () => E(q + int(r, 1, 9), p), pasos: [`${B + D}q = ${A - C}, así que q₀ = ${q}.`, `p₀ = ${A} − ${B * q} = ${p}.`] });
  const ec = t === 'ec', ok = ec ? EC : EP;
  return mk(r, { ...base, pregunta: ec ? '¿Cuál es el excedente de los consumidores?' : '¿Cuál es el excedente de los productores?', regla: ec ? '**EC = ∫ (demanda − p₀) dq**, entre 0 y q₀.' : '**EP = ∫ (p₀ − oferta) dq**, entre 0 y q₀.', correcta: `${ok} €`, malas: [`${ec ? EP : EC} €`, `${2 * ok} €`, `${p * q} €`], relleno: () => `${ok + 2 * int(r, 1, 40)} €`,
    pasos: [eq, `${ec ? 'Demanda − p₀' : 'p₀ − oferta'} = ${poly([[(ec ? B : D) * q, 0], [-(ec ? B : D), 1]], 'q')}.`, `La integral entre 0 y ${q} da ${ok}. Comprobación: es el triángulo de base ${q} y altura ${(ec ? B : D) * q}.`] });
};

// ── Tema 7 ───────────────────────────────────────────────────────────────────────────
const parciales = (r: Rng): Pregunta => {
  const m = int(r, 2, 4), k = int(r, 2, 3), a = int(r, 1, 5), b = nz(r, -6, 6), c = nz(r, -7, 7), v = (i: number, j: number) => pot('x', i) + pot('y', j), porX = r() < 0.5, enY = r() < 0.5;
  const suelto: [number, string] = enY ? [c, 'y'] : [c, 'x'], f = suma([[a, v(m, k)], [b, 'xy'], suelto]);
  const fx = (con: boolean) => suma([[a * m, v(m - 1, k)], [b, 'y'], [!enY || con ? c : 0, enY ? 'y' : '']]), fy = (con: boolean) => suma([[a * k, v(m, k - 1)], [b, 'x'], [enY || con ? c : 0, enY ? '' : 'x']]);
  return mk(r, { enunciado: `f(x, y) = ${f}`, pregunta: porX ? '¿Cuál es f_{x}?' : '¿Cuál es f_{y}?', regla: porX ? '**Respecto de x:** trata la y como si fuera un número.' : '**Respecto de y:** trata la x como si fuera un número.', correcta: porX ? fx(false) : fy(false),
    malas: [porX ? fy(false) : fx(false), suma([[a * m * k, v(m - 1, k - 1)], [b, '']]), porX ? fx(true) : fy(true), suma([[porX ? a * m : a * k, porX ? v(m - 1, k) : v(m, k - 1)], [b, 'xy']])],
    pasos: [`${suma([[a, v(m, k)]])} pasa a ${porX ? suma([[a * m, v(m - 1, k)]]) : suma([[a * k, v(m, k - 1)]])}.`, `${suma([[b, 'xy']])} pasa a ${suma([[b, porX ? 'y' : 'x']])}.`, `${suma([suelto])} ${porX === enY ? `no lleva ${porX ? 'x' : 'y'}: su derivada es 0.` : `pasa a ${n(c)}.`}`] });
};

const HES = ['Mínimo relativo', 'Máximo relativo', 'Punto silla', 'La prueba no decide'];
const hessiana = (r: Rng): Pregunta => {
  const t = pick(r, [0, 1, 2, 2, 3]); let A: number, B: number, C: number, D: number;
  do {
    if (t === 3) { const s = pick(r, [1, -1]), i = int(r, 1, 3), j = int(r, 1, 3); A = s * i * i; C = s * j * j; B = pick(r, [1, -1]) * i * j; } else { A = nz(r, -8, 8); C = nz(r, -8, 8); B = int(r, -5, 5); }
    D = A * C - B * B;
  } while ((t === 0 && !(D > 0 && A > 0)) || (t === 1 && !(D > 0 && A < 0)) || (t === 2 && !(D < 0)) || (t === 3 && D !== 0));
  return mk(r, { enunciado: `f_{xx} = ${n(A)}, f_{yy} = ${n(C)}, f_{xy} = ${n(B)}`, pregunta: 'En un punto crítico salen estos valores. ¿Qué es?', regla: '**D = f_{xx} · f_{yy} − (f_{xy})².** Si D > 0, mira el signo de f_{xx}.', correcta: HES[t], malas: HES, fijo: true,
    pasos: [`D = ${par(A)} · ${par(C)} − ${par(B)}² = ${n(A * C)} − ${B * B} = ${n(D)}.`, [`D > 0 y f_{xx} = ${n(A)} > 0: mínimo.`, `D > 0 y f_{xx} = ${n(A)} < 0: máximo.`, 'D < 0: punto silla, sin mirar f_{xx}.', 'D = 0: hay que estudiarlo de otra forma.'][t]] });
};

const lagrange = (r: Rng): Pregunta => {
  const a = int(r, 2, 6); let b = int(r, 2, 6); while (b === a) b = int(r, 2, 6);
  const l = int(r, 1, 6), x = b * l, y = a * l, M = 2 * a * b * l, P = (u: number, v: number) => `x = ${u}, y = ${v}`;
  return mk(r, { texto: true, enunciado: `Maximiza **U = xy** con la restricción **${a}x + ${b}y = ${M}**`, pregunta: '¿Qué punto cumple las condiciones de Lagrange?', regla: '**f_{x} = λ · g_{x} y f_{y} = λ · g_{y}.** Despeja y sustituye en la restricción.', correcta: P(x, y), malas: [P(y, x), P(2 * x, 2 * y), P(a * 2, b * 2)], relleno: () => P(x + int(r, 1, 5), y + int(r, 1, 5)),
    pasos: [`y = ${a}λ y x = ${b}λ.`, `Sustituye: ${a} · ${b}λ + ${b} · ${a}λ = ${2 * a * b}λ = ${M}, así que λ = ${l}.`, `x = ${x}, y = ${y}. Comprueba: ${a * x} + ${b * y} = ${M}.`] });
};

// ── Tema 8 ───────────────────────────────────────────────────────────────────────────
const det2 = (a: number, b: number, c: number, d: number) => a * d - b * c;
const determinante = (r: Rng): Pregunta => {
  if (r() < 0.6) {
    const [a, b, c, d] = [nz(r, -6, 7), nz(r, -6, 7), nz(r, -6, 7), nz(r, -6, 7)], D = det2(a, b, c, d);
    return mk(r, { enunciado: `det ${mat([[a, b], [c, d]])}`, pregunta: '¿Cuánto vale?', regla: '**Diagonal principal menos la otra diagonal:** ad − bc.', correcta: n(D), malas: [n(a * d + b * c), n(-D), n(a * b - c * d)], relleno: () => n(D + nz(r, -9, 9)), pasos: [`ad = ${par(a)} · ${par(d)} = ${n(a * d)}.`, `bc = ${par(b)} · ${par(c)} = ${n(b * c)}.`, `${n(a * d)} − ${par(b * c)} = ${n(D)}.`] });
  }
  const M = [0, 1, 2].map(() => [0, 1, 2].map(() => int(r, -2, 3))), [[a, b, c], [d, e, f], [g, h, i]] = M, mas = [a * e * i, b * f * g, c * d * h], men = [c * e * g, b * d * i, a * f * h], S = (v: number[]) => v.reduce((u, w) => u + w, 0), D = S(mas) - S(men);
  return mk(r, { enunciado: `det ${mat(M)}`, pregunta: '¿Cuánto vale?', regla: '**Sarrus:** tres productos hacia abajo menos tres hacia arriba. Escribe los seis antes de sumar.', correcta: n(D), malas: [n(S(mas) + S(men)), n(-D), n(S(mas))], relleno: () => n(D + nz(r, -9, 9)), pasos: [`Con más: ${mas.map((v, j) => (j ? par(v) : n(v))).join(' + ')} = ${n(S(mas))}.`, `Con menos: ${men.map((v, j) => (j ? par(v) : n(v))).join(' + ')} = ${n(S(men))}.`, `${n(S(mas))} − ${par(S(men))} = ${n(D)}.`] });
};

const cramer = (r: Rng): Pregunta => {
  let a = 0, b = 0, c = 0, d = 0, D = 0; while (D === 0 || Math.abs(D) > 12) { [a, b, c, d] = [nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5)]; D = det2(a, b, c, d); }
  const x = nz(r, -5, 6); let y = nz(r, -5, 6); while (y === x) y = nz(r, -5, 6);
  const e = a * x + b * y, f = c * x + d * y, L = (u: number, v: number, w: number) => `${suma([[u, 'x'], [v, 'y']])} = ${n(w)}`, P = (u: number, v: number) => `x = ${n(u)}, y = ${n(v)}`;
  return mk(r, { enunciado: `${L(a, b, e)}\n${L(c, d, f)}`, pregunta: 'Resuelve por Cramer', regla: '**x = det(A_{x})/det(A).** En A_{x}, la columna de x se cambia por los términos independientes.', correcta: P(x, y), malas: [P(y, x), P(-x, -y), P(x, -y)], relleno: () => P(nz(r, -6, 7), nz(r, -6, 7)),
    pasos: [`det(A) = ${n(a * d)} − ${par(b * c)} = ${n(D)}.`, `det(A_{x}) = det ${mat([[e, b], [f, d]])} = ${n(det2(e, b, f, d))} y det(A_{y}) = det ${mat([[a, e], [c, f]])} = ${n(det2(a, e, c, f))}.`, `x = ${n(det2(e, b, f, d))} : ${par(D)} = ${n(x)}, y = ${n(det2(a, e, c, f))} : ${par(D)} = ${n(y)}.`] });
};

const inversa = (r: Rng): Pregunta => {
  let a = 0, b = 0, c = 0, d = 0; while (Math.abs(det2(a, b, c, d)) !== 1 || a === d) [a, b, c, d] = [nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7)];
  const D = det2(a, b, c, d), I = [[D * d, -D * b], [-D * c, D * a]];
  return mk(r, { enunciado: `A = ${mat([[a, b], [c, d]])}`, pregunta: '¿Cuál es A^{−1}?', regla: '**Divide entre det(A)**, intercambia la diagonal principal y cambia el signo de la otra.', correcta: mat(I), malas: [mat([[D * a, -D * b], [-D * c, D * d]]), mat([[D * d, D * b], [D * c, D * a]]), mat([[-D * d, D * b], [D * c, -D * a]])],
    pasos: [`det(A) = ${n(a * d)} − ${par(b * c)} = ${n(D)}.`, `Intercambia y cambia signos: ${mat([[d, -b], [-c, a]])}.`, D === 1 ? 'Entre 1 no cambia nada.' : 'Entre −1 cambian todos los signos.', 'Comprueba con A · A⁻¹ = I.'] });
};

// ── catalogue ────────────────────────────────────────────────────────────────────────
export type JuegoEP = { id: string; tema: number; titulo: string; resumen: string; gen: (r: Rng) => Pregunta };
export const juegosEP: JuegoEP[] = [
  { id: 'signos', tema: 1, titulo: 'Caza el signo', resumen: 'Quita paréntesis sin perder un menos.', gen: signos },
  { id: 'fracciones', tema: 1, titulo: 'Fracciones al vuelo', resumen: 'Suma, divide y cancela solo lo que se puede.', gen: fracciones },
  { id: 'potencias', tema: 1, titulo: 'Exponentes', resumen: 'Potencias, raíces y exponentes negativos.', gen: potencias },
  { id: 'factorizar', tema: 1, titulo: 'Rompe el polinomio', resumen: 'Encuentra los factores.', gen: factorizar },
  { id: 'ecuaciones', tema: 1, titulo: 'Halla la x', resumen: 'Ecuaciones lineales y cuadráticas.', gen: ecuaciones },
  { id: 'desigualdades', tema: 1, titulo: 'Gira el signo', resumen: 'De la desigualdad al intervalo.', gen: desigualdades },
  { id: 'sumatorias', tema: 1, titulo: 'Suma Σ', resumen: 'Calcula sumatorias sin perder términos.', gen: sumatorias },
  { id: 'beneficio', tema: 1, titulo: 'Cuadra el beneficio', resumen: 'Unidades para ganar o no perder.', gen: beneficio },
  { id: 'dominio', tema: 2, titulo: '¿Dónde existe?', resumen: 'Dominio de raíces y cocientes.', gen: dominio },
  { id: 'simetria', tema: 2, titulo: 'Par o impar', resumen: 'Calcula f(−x) y decide.', gen: simetria },
  { id: 'cortes', tema: 2, titulo: 'Cortes con los ejes', resumen: 'Puntos con el eje x y con el eje y.', gen: cortes },
  { id: 'ceros', tema: 3, titulo: 'Límites 0/0', resumen: 'Factoriza, cancela y sustituye.', gen: ceros },
  { id: 'infinito', tema: 3, titulo: 'El grado manda', resumen: 'Límites cuando x → ∞.', gen: infinito },
  { id: 'continuidad', tema: 3, titulo: '¿Se rompe?', resumen: 'Clasifica la discontinuidad o halla k.', gen: continuidad },
  { id: 'potencia', tema: 4, titulo: 'Baja el exponente', resumen: 'Regla de la potencia, raíces y fracciones.', gen: potencia },
  { id: 'reglas', tema: 4, titulo: 'Producto, cociente o cadena', resumen: 'Elige la regla y deriva.', gen: reglas },
  { id: 'tangente', tema: 4, titulo: 'Recta tangente', resumen: 'Pendiente y punto.', gen: tangente },
  { id: 'marginal', tema: 4, titulo: 'La unidad siguiente', resumen: 'Coste e ingreso marginal.', gen: marginal },
  { id: 'estudio', tema: 5, titulo: 'Cimas y valles', resumen: 'Máximos, mínimos, inflexión y crecimiento.', gen: estudio },
  { id: 'monopolista', tema: 5, titulo: 'El monopolista', resumen: 'q, p y beneficio máximos.', gen: monopolista },
  { id: 'primitivas', tema: 6, titulo: 'Deriva al revés', resumen: 'Integrales inmediatas.', gen: primitivas },
  { id: 'sustitucion', tema: 6, titulo: 'Encuentra la u', resumen: 'Integrales por sustitución.', gen: sustitucion },
  { id: 'definida', tema: 6, titulo: 'Del a al b', resumen: 'Integral definida y áreas.', gen: definida },
  { id: 'coste', tema: 6, titulo: 'Del marginal al total', resumen: 'Recupera el coste, con su parte fija.', gen: costeTotal },
  { id: 'excedentes', tema: 6, titulo: 'Excedentes', resumen: 'Equilibrio, consumidores y productores.', gen: excedentes },
  { id: 'parciales', tema: 7, titulo: 'Congela la otra', resumen: 'Derivadas parciales.', gen: parciales },
  { id: 'hessiana', tema: 7, titulo: 'Veredicto Hessiana', resumen: 'Máximo, mínimo o silla.', gen: hessiana },
  { id: 'lagrange', tema: 7, titulo: 'Con presupuesto', resumen: 'Lagrange con una restricción.', gen: lagrange },
  { id: 'determinante', tema: 8, titulo: 'Determinantes', resumen: '2 × 2 y Sarrus.', gen: determinante },
  { id: 'cramer', tema: 8, titulo: 'Cramer', resumen: 'Resuelve el sistema.', gen: cramer },
  { id: 'inversa', tema: 8, titulo: 'Dale la vuelta', resumen: 'Inversa de una matriz 2 × 2.', gen: inversa },
];
export const RONDAS = 8;
export const DOMINADO = 7; // right answers out of RONDAS that count as "dominado"
export const deTema = (t: number) => juegosEP.filter((j) => j.tema === t);

export type Ronda = { juego: JuegoEP; q: Pregunta };
/** The rounds of one game. `mezcla` draws from every tema; `diagnostico` asks one question per Tema 1 block, in order. */
export function partida(id: string, r: Rng): Ronda[] {
  if (id === 'diagnostico') return deTema(1).map((juego) => ({ juego, q: juego.gen(r) }));
  if (id === 'mezcla') return shuffle(r, [1, 2, 3, 4, 5, 6, 7, 8]).map((t) => { const juego = pick(r, deTema(t)); return { juego, q: juego.gen(r) }; });
  const juego = juegosEP.find((j) => j.id === id)!, vistos = new Set<string>(), out: Ronda[] = [];
  for (let g = 0; out.length < RONDAS; g++) { const q = juego.gen(r), k = q.enunciado + q.pregunta; if (vistos.has(k) && g < 60) continue; vistos.add(k); out.push({ juego, q }); }
  return out;
}

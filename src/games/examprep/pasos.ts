// "Paso a paso": whole exam-type exercises with new numbers each time. The symbols are printed; the student fills ⟦boxes⟧.
// A step is either a line with boxes or a choice between a few verdicts.
import { int, pick, shuffle, type Rng } from '@/games/gen';
import { entre, fac, mat, mcd, mono, n, nz, par, poly, pot, suma } from './texto';

export type Paso = { que: string; pista: string } & ({ linea: string } | { opciones: string[]; ok: number });
export type Guiado = { enunciado: string; pide: string; texto?: boolean; pasos: Paso[] };
export type TipoGuiado = { id: string; tema: number; titulo: string; inf?: boolean; gen: (r: Rng) => Guiado };

/** Box at the start of an expression, box in the middle of a sum, and box with a fraction. */
const H = (v: number) => `⟦${n(v)}⟧`;
const M = (v: number) => `⟦±${n(v)}⟧`;
const F = (a: number, b: number) => { const g = mcd(a, b) || 1, s = b < 0 ? -1 : 1, p = (s * a) / g, q = (s * b) / g; return `⟦${n(p)}${q === 1 ? '' : `/${q}`}⟧`; };
const elige = (que: string, pista: string, opciones: string[], ok: string): Paso => ({ que, pista, opciones, ok: opciones.indexOf(ok) });
const det2 = (a: number, b: number, c: number, d: number) => a * d - b * c;
const det3 = ([[a, b, c], [d, e, f], [g, h, i]]: number[][]) => a * e * i + b * f * g + c * d * h - c * e * g - b * d * i - a * f * h;

// ── Tema 1 ──────────────────────────────────────────────────────────────────────────
const cuadratica = (r: Rng): Guiado => {
  const a = pick(r, [1, 1, 2, 3]); let p = nz(r, -7, 7), q = nz(r, -6, 6); // roots p/a and q
  while (mcd(p, a) !== 1 || p === a * q || p + a * q === 0) { p = nz(r, -7, 7); q = nz(r, -6, 6); }
  const b = -(p + a * q), c = p * q, D = b * b - 4 * a * c, R = Math.sqrt(D);
  return { enunciado: `${poly([[a, 2], [b, 1], [c, 0]])} = 0`, pide: 'Resuelve con la fórmula', pasos: [
    { que: 'Coeficientes', linea: `a = ${H(a)}, b = ${H(b)}, c = ${H(c)}`, pista: 'b y c se copian con su signo.' },
    { que: 'Discriminante', linea: `D = b^{2} − 4ac = ${H(D)}`, pista: `D = ${par(b)}² − 4 · ${a} · ${par(c)}` },
    { que: 'Su raíz cuadrada', linea: `√(${D}) = ${H(R)}`, pista: `¿Qué número por sí mismo da ${D}?` },
    { que: 'Soluciones', linea: `x = ${F(p, a)} y x = ${F(q, 1)}`, pista: `x = [[${n(-b)} ± ${R}//${2 * a}]]. Una con + y otra con −.` },
  ] };
};
const sumatoria = (r: Rng): Guiado => {
  const a = int(r, 2, 7), b = nz(r, -6, 8), N = int(r, 5, 20), S = (N * (N + 1)) / 2;
  return { enunciado: `§k = 1;${N}§ (${poly([[a, 1], [b, 0]], 'k')})`, pide: 'Calcula con las fórmulas', pasos: [
    { que: 'Suma de las k', linea: `§k = 1;${N}§ k = ${H(S)}`, pista: `[[n(n + 1)//2]] = [[${N} · ${N + 1}//2]]` },
    { que: 'Multiplícala por su número', linea: `${a} · ${S} = ${H(a * S)}`, pista: `El ${a} sale fuera de la suma.` },
    { que: 'Suma de la constante', linea: `§k = 1;${N}§ ${par(b)} = ${H(b * N)}`, pista: `La constante se suma ${N} veces: ${N} · ${par(b)}.` },
    { que: 'Total', linea: `${a * S} ${b < 0 ? '−' : '+'} ${Math.abs(b * N)} = ${H(a * S + b * N)}`, pista: 'Junta las dos partes.' },
  ] };
};
const beneficio = (r: Rng): Guiado => {
  const m = pick(r, [4, 5, 8, 10, 12, 15, 20]), v = int(r, 5, 40), p = v + m, q = 50 * int(r, 3, 14), Fi = 100 * int(r, 1, Math.max(1, Math.floor((m * q) / 100) - 1)), T = m * q - Fi;
  return { texto: true, enunciado: `Vendes a **${p} €**. Cada unidad cuesta **${v} €** y los costes fijos son **${Fi} €**.`, pide: `¿Cuántas unidades dan ${T} € de beneficio?`, pasos: [
    { que: 'Ingreso', linea: `I = ${H(p)}q`, pista: 'Precio por cantidad.' },
    { que: 'Coste', linea: `C = ${H(v)}q ${M(Fi)}`, pista: 'Coste variable por q, más el coste fijo.' },
    { que: 'Beneficio', linea: `B = I − C = ${H(m)}q ${M(-Fi)}`, pista: `${p}q − (${v}q + ${Fi}). El menos cambia los dos signos.` },
    { que: `Iguala a ${T} y despeja`, linea: `${m}q = ${H(T + Fi)}`, pista: `Pasa el ${Fi} sumando al otro lado.` },
    { que: 'Solución', linea: `q = ${H(q)} unidades`, pista: `${T + Fi} : ${m}` },
  ] };
};
const absoluto = (r: Rng): Guiado => {
  const a = pick(r, [2, 3, 4]), lo = int(r, -6, 3), hi = lo + 2 * int(r, 1, 4), s = (a * (lo + hi)) / 2, d = (a * (hi - lo)) / 2; if (s === 0) return absoluto(r);
  const e = poly([[a, 1], [-s, 0]]);
  return { enunciado: `|${e}| ≤ ${d}`, pide: 'Resuelve', pasos: [
    { que: 'Quita el valor absoluto', linea: `${H(-d)} ≤ ${e} ≤ ${H(d)}`, pista: '|u| ≤ d significa −d ≤ u ≤ d.' },
    { que: `${s > 0 ? 'Suma' : 'Resta'} ${Math.abs(s)} en las tres partes`, linea: `${H(-d + s)} ≤ ${a}x ≤ ${H(d + s)}`, pista: `−${d} ${s > 0 ? '+' : '−'} ${Math.abs(s)} y ${d} ${s > 0 ? '+' : '−'} ${Math.abs(s)}` },
    { que: `Divide entre ${a}`, linea: `${H(lo)} ≤ x ≤ ${H(hi)}`, pista: `${a} es positivo: los signos no se giran.` },
    elige('En intervalo', 'Con ≤ los extremos entran: corchetes.', [entre(lo, hi, true), entre(lo, hi, false), `(−∞, ${n(lo)}] ∪ [${n(hi)}, +∞)`], entre(lo, hi, true)),
  ] };
};
const fraccion = (r: Rng): Guiado => {
  let p = nz(r, -6, 6), q = nz(r, -7, 7), s = nz(r, -7, 7); while (new Set([p, q, s]).size < 3 || p + q === 0 || p + s === 0) { p = nz(r, -6, 6); q = nz(r, -7, 7); s = nz(r, -7, 7); }
  const f = (u: number, v: number) => poly([[1, 2], [u + v, 1], [u * v, 0]]), pistaDos = (u: number, v: number) => `Dos números que multiplicados den ${n(u * v)} y sumados den ${n(u + v)}.`;
  return { enunciado: `[[${f(p, q)}//${f(p, s)}]]`, pide: 'Simplifica', pasos: [
    { que: 'Factoriza arriba', linea: `(x ${M(p)})(x ${M(q)})`, pista: pistaDos(p, q) },
    { que: 'Factoriza abajo', linea: `(x ${M(p)})(x ${M(s)})`, pista: pistaDos(p, s) },
    { que: 'Cancela el factor repetido', linea: `[[x ${M(q)}//x ${M(s)}]]`, pista: `Se va ${fac(-p)}, que multiplica arriba y abajo.` },
  ] };
};

// ── Tema 2 ──────────────────────────────────────────────────────────────────────────
const SIM = ['Par', 'Impar', 'Sin simetría'];
const parabola = (r: Rng): Guiado => {
  let p = nz(r, -7, 7), q = nz(r, -7, 7); while (p === q || p + q === 0) { p = nz(r, -7, 7); q = nz(r, -7, 7); }
  const b = -(p + q), c = p * q, D = b * b - 4 * c;
  return { enunciado: `f(x) = ${poly([[1, 2], [b, 1], [c, 0]])}`, pide: 'Cortes con los ejes y simetría', pasos: [
    { que: 'Corte con el eje y', linea: `f(0) = ${H(c)}`, pista: 'Sustituye x por 0.' },
    { que: 'Para el eje x, f(x) = 0. Discriminante', linea: `D = ${H(D)}`, pista: `D = ${par(b)}² − 4 · 1 · ${par(c)}` },
    { que: 'Cortes con el eje x', linea: `(${H(p)}, 0) y (${H(q)}, 0)`, pista: `x = [[${n(-b)} ± ${Math.sqrt(D)}//2]]` },
    { que: 'Calcula f(−x)', linea: `f(−x) = x^{2} ${M(-b)}x ${M(c)}`, pista: '(−x)² = x². El término con x cambia de signo.' },
    elige('¿Qué simetría tiene?', 'Compara f(−x) con f(x) y con −f(x).', SIM, 'Sin simetría'),
  ] };
};
const cubica = (r: Rng): Guiado => {
  const a = int(r, 2, 7), k = int(r, 1, 3), A = k * a * a;
  return { enunciado: `f(x) = ${poly([[k, 3], [-A, 1]])}`, pide: 'Simetría y cortes con el eje x', pasos: [
    { que: 'Calcula f(−x)', linea: `f(−x) = ${H(-k)}x^{3} ${M(A)}x`, pista: '(−x)³ = −x³, y −x cambia el signo del otro término.' },
    elige('¿Qué simetría tiene?', 'Han cambiado todos los signos: f(−x) = −f(x).', SIM, 'Impar'),
    { que: 'Saca factor común', linea: `${k === 1 ? '' : k}x(x^{2} ${M(-a * a)}) = 0`, pista: k === 1 ? 'Divide cada término entre x.' : `Divide cada término entre ${k}x.` },
    { que: 'Cortes con el eje x', linea: `(${H(-a)}, 0), (${H(0)}, 0) y (${H(a)}, 0)`, pista: `x = 0, o bien x² = ${a * a}.` },
  ] };
};
const dominio = (r: Rng): Guiado => {
  const a = int(r, 1, 4), k = int(r, -6, 4), c = k + int(r, 1, 7), d = poly([[1, 1], [-c, 0]]); if (k === 0 || c === 0) return dominio(r);
  const s = `(${n(c)}, +∞)`, ok = `[${n(k)}, ${n(c)}) ∪ ${s}`;
  return { enunciado: `f(x) = [[√(${poly([[a, 1], [-a * k, 0]])})//${d}]]`, pide: 'Halla el dominio', pasos: [
    { que: 'Lo de dentro de la raíz tiene que ser ≥ 0', linea: `x ≥ ${H(k)}`, pista: `${poly([[a, 1], [-a * k, 0]])} ≥ 0. Despeja x.` },
    { que: 'El denominador no puede ser 0', linea: `x ≠ ${H(c)}`, pista: `${d} = 0. Despeja x.` },
    elige('Dominio', `El ${n(k)} entra, porque √0 = 0. El ${n(c)} no.`, shuffle(r, [ok, `(${n(k)}, ${n(c)}) ∪ ${s}`, `[${n(k)}, +∞)`, s]), ok),
  ] };
};
const inversaF = (r: Rng): Guiado => {
  const a = int(r, 2, 6), b = nz(r, -9, 9), c = int(r, 2, 5), y = nz(r, -4, 5), xx = (c * y - b) / a;
  if (mcd(a, mcd(b, c)) !== 1 || !Number.isInteger(xx)) return inversaF(r);
  return { enunciado: `f(x) = [[${poly([[a, 1], [b, 0]])}//${c}]]`, pide: 'Halla la inversa', pasos: [
    { que: `Escribe y = f(x) y multiplica por ${c}`, linea: `${H(c)}y = ${a}x ${b < 0 ? '−' : '+'} ${Math.abs(b)}`, pista: 'El denominador pasa multiplicando.' },
    { que: 'Despeja x', linea: `x = [[${c}y ${M(-b)}//${H(a)}]]`, pista: `Pasa el ${n(b)} con el signo cambiado y divide entre ${a}.` },
    { que: `Comprueba con f(${n(xx)})`, linea: `f(${n(xx)}) = ${H(y)}`, pista: `[[${a} · ${par(xx)} ${b < 0 ? '−' : '+'} ${Math.abs(b)}//${c}]]` },
    { que: `La inversa tiene que devolver ${n(xx)}`, linea: `f^{−1}(${n(y)}) = ${H(xx)}`, pista: 'Si f(a) = b, entonces f⁻¹(b) = a.' },
  ] };
};

// ── Tema 3 ──────────────────────────────────────────────────────────────────────────
const ceros = (r: Rng): Guiado => {
  const a = nz(r, -5, 5); let s = nz(r, -7, 7); while (s === a || s === -a) s = nz(r, -7, 7);
  return { enunciado: `lím_{x→${n(a)}} [[${poly([[1, 2], [-(a + s), 1], [a * s, 0]])}//x^{2} − ${a * a}]]`, pide: 'Calcula el límite', pasos: [
    { que: `Sustituye x = ${n(a)} arriba y abajo`, linea: `[[${H(0)}//${H(0)}]]`, pista: 'Calcula cada parte por separado.' },
    { que: 'Factoriza arriba', linea: `(x ${M(-a)})(x ${M(-s)})`, pista: `Uno de los factores es ${fac(a)}, porque ${n(a)} da 0.` },
    { que: 'Factoriza abajo', linea: `(x ${M(-a)})(x ${M(a)})`, pista: 'Es una diferencia de cuadrados.' },
    { que: `Cancela ${fac(a)}`, linea: `[[x ${M(-s)}//x ${M(a)}]]`, pista: 'Quita el factor que está arriba y abajo.' },
    { que: `Sustituye otra vez x = ${n(a)}`, linea: `lím = ${F(a - s, 2 * a)}`, pista: `[[${n(a)} ${-s < 0 ? '−' : '+'} ${Math.abs(s)}//${n(a)} ${a < 0 ? '−' : '+'} ${Math.abs(a)}]]` },
  ] };
};
const trozos = (r: Rng): Guiado => {
  const a = nz(r, -4, 4), b = nz(r, -6, 6), m = nz(r, -4, 5), I = a * a + b, k = I - m * a; if (Math.abs(m) === 1) return trozos(r);
  return { enunciado: `f(x) = x^{2} ${b < 0 ? '−' : '+'} ${Math.abs(b)} si x ≤ ${n(a)}\nf(x) = ${mono(m, 1)} + k si x > ${n(a)}`, pide: `Halla k para que f sea continua en x = ${n(a)}`, pasos: [
    { que: 'Por la izquierda', linea: `lím_{x→${n(a)}⁻} f(x) = ${H(I)}`, pista: `${par(a)}² ${b < 0 ? '−' : '+'} ${Math.abs(b)}` },
    { que: 'Por la derecha', linea: `lím_{x→${n(a)}⁺} f(x) = ${H(m * a)} + k`, pista: `${n(m)} · ${par(a)}` },
    { que: 'Iguala los dos lados', linea: `k = ${H(k)}`, pista: `${n(m * a)} + k = ${n(I)}` },
  ] };
};
const infinito = (r: Rng): Guiado => {
  const g = int(r, 1, 3), h = pick(r, [g, g, int(r, 1, 3)]), A = nz(r, -9, 9), B = int(r, 2, 9), b = nz(r, -9, 9), d = nz(r, -9, 9), caso = g === h ? 0 : g < h ? 1 : 2, casos = ['Mismo grado', 'Más grado abajo', 'Más grado arriba'];
  return { enunciado: `lím_{x→∞} [[${poly([[A, g], [b, 0]])}//${poly([[B, h], [d, 0]])}]]`, pide: 'Calcula el límite', pasos: [
    { que: 'Grados', linea: `arriba ${H(g)}, abajo ${H(h)}`, pista: 'El exponente más alto de cada parte.' },
    elige('Compara', 'Manda la parte con el exponente más alto.', casos, casos[caso]),
    { que: 'Límite', linea: `lím = ${caso === 0 ? F(A, B) : caso === 1 ? H(0) : `⟦${A > 0 ? '+' : '−'}∞⟧`}`, pista: ['Divide los coeficientes principales.', 'El de abajo crece más: tiende a 0.', 'El de arriba crece más: ∞, con el signo de su coeficiente.'][caso] },
  ] };
};
const discontinuidades = (r: Rng): Guiado => {
  const p = nz(r, -5, 5); let q = nz(r, -6, 6); while (q === p || q === -p) q = nz(r, -6, 6);
  const D = ['Evitable', 'De salto', 'Infinita'];
  return { enunciado: `f(x) = [[${poly([[1, 1], [-p, 0]])}//${poly([[1, 2], [-(p + q), 1], [p * q, 0]])}]]`, pide: 'Halla y clasifica las discontinuidades', pasos: [
    { que: 'El denominador es 0 en', linea: `x = ${H(p)} y x = ${H(q)}`, pista: `Dos números que multiplicados den ${n(p * q)} y sumados den ${n(p + q)}.` },
    { que: `Cancela ${fac(p)}`, linea: `f(x) = [[1//x ${M(-q)}]]`, pista: `Abajo está ${fac(p)}${fac(q)}.` },
    { que: `Límite en x = ${n(p)}`, linea: `lím_{x→${n(p)}} f(x) = ${F(1, p - q)}`, pista: `Sustituye x = ${n(p)} en lo que queda.` },
    elige(`En x = ${n(p)} es`, 'El límite existe, pero f no está definida ahí.', D, 'Evitable'),
    elige(`En x = ${n(q)} es`, 'Sale 1 entre algo que tiende a 0.', D, 'Infinita'),
  ] };
};

// ── Tema 4 ──────────────────────────────────────────────────────────────────────────
const tangente = (r: Rng): Guiado => {
  const e = pick(r, [2, 3]), a = nz(r, -2, 3), b = nz(r, -6, 6), c = nz(r, -7, 7), y0 = a ** e + b * a + c, m = e * a ** (e - 1) + b, k = y0 - m * a; if (m === 0 || k === 0) return tangente(r);
  return { enunciado: `f(x) = ${poly([[1, e], [b, 1], [c, 0]])}`, pide: `Recta tangente en x = ${n(a)}`, pasos: [
    { que: 'Altura del punto', linea: `f(${n(a)}) = ${H(y0)}`, pista: `Sustituye x = ${n(a)} en f.` },
    { que: 'Deriva', linea: `f′(x) = ${H(e)}${pot('x', e - 1)} ${M(b)}`, pista: 'Baja el exponente y réstale 1. La constante desaparece.' },
    { que: 'Pendiente', linea: `f′(${n(a)}) = ${H(m)}`, pista: `Sustituye x = ${n(a)} en f′.` },
    { que: 'Recta', linea: `y = ${H(m)}x ${M(k)}`, pista: `y − ${par(y0)} = ${n(m)}(x − ${par(a)})` },
  ] };
};
const producto = (r: Rng): Guiado => {
  const a = nz(r, -6, 6), b = int(r, 2, 6), c = nz(r, -7, 7);
  return { enunciado: `f(x) = (${poly([[1, 2], [a, 0]])})(${poly([[b, 1], [c, 0]])})`, pide: 'Deriva con la regla del producto', pasos: [
    { que: 'Deriva cada factor', linea: `u′ = ${H(2)}x, v′ = ${H(b)}`, pista: `u = ${poly([[1, 2], [a, 0]])} y v = ${poly([[b, 1], [c, 0]])}` },
    { que: 'u′ · v', linea: `2x(${poly([[b, 1], [c, 0]])}) = ${H(2 * b)}x^{2} ${M(2 * c)}x`, pista: 'Multiplica 2x por los dos términos.' },
    { que: 'u · v′', linea: `${b}(${poly([[1, 2], [a, 0]])}) = ${H(b)}x^{2} ${M(a * b)}`, pista: `Multiplica ${b} por los dos términos.` },
    { que: 'Suma', linea: `f′(x) = ${H(3 * b)}x^{2} ${M(2 * c)}x ${M(a * b)}`, pista: 'Junta los términos con x².' },
  ] };
};
const cociente = (r: Rng): Guiado => {
  const a = int(r, 2, 6), b = nz(r, -7, 7), c = nz(r, -7, 7), N = a * c - b; if (N === 0) return cociente(r);
  const v = poly([[1, 1], [c, 0]]);
  return { enunciado: `f(x) = [[${poly([[a, 1], [b, 0]])}//${v}]]`, pide: 'Deriva con la regla del cociente', pasos: [
    { que: 'Deriva arriba y abajo', linea: `u′ = ${H(a)}, v′ = ${H(1)}`, pista: `u = ${poly([[a, 1], [b, 0]])} y v = ${v}` },
    { que: 'u′ · v', linea: `${a}(${v}) = ${H(a)}x ${M(a * c)}`, pista: `Multiplica ${a} por los dos términos.` },
    { que: 'u′ · v − u · v′', linea: `${poly([[a, 1], [a * c, 0]])} − (${poly([[a, 1], [b, 0]])}) = ${H(N)}`, pista: 'El menos cambia los dos signos. Las x se van.' },
    { que: 'Entre v²', linea: `f′(x) = [[${H(N)}//(${v})^{${H(2)}}]]`, pista: '(u/v)′ = (u′v − uv′)/v²' },
  ] };
};
const cadena = (r: Rng): Guiado => {
  const a = int(r, 1, 5), b = nz(r, -8, 8), e = int(r, 3, 6), u = poly([[a, 2], [b, 0]]);
  return { enunciado: `f(x) = (${u})^{${e}}`, pide: 'Deriva con la regla de la cadena', pasos: [
    { que: 'Derivada de dentro', linea: `u = ${u}, u′ = ${H(2 * a)}x`, pista: 'Deriva solo lo que hay en el paréntesis.' },
    { que: 'Derivada de fuera', linea: `(u^{${e}})′ = ${H(e)}u^{${H(e - 1)}} · u′`, pista: 'Baja el exponente y réstale 1. Dentro no se toca.' },
    { que: 'Multiplica las dos', linea: `f′(x) = ${H(2 * a * e)}x(${u})^{${H(e - 1)}}`, pista: `${e} · ${2 * a}x` },
  ] };
};
const medioMarginal = (r: Rng): Guiado => {
  const a = int(r, 1, 5), b = int(r, 2, 30), Fi = 50 * int(r, 2, 20), q = 5 * int(r, 1, 10);
  return { enunciado: `Coste medio = ${poly([[a, 1], [b, 0]], 'q')} + [[${Fi}//q]]`, pide: `Halla el coste marginal en q = ${q}`, pasos: [
    { que: 'Coste total: multiplica el medio por q', linea: `c(q) = ${H(a)}q^{2} ${M(b)}q ${M(Fi)}`, pista: 'Multiplica cada término por q.' },
    { que: 'Deriva', linea: `c′(q) = ${H(2 * a)}q ${M(b)}`, pista: 'El coste fijo desaparece.' },
    { que: `Sustituye q = ${q}`, linea: `c′(${q}) = ${H(2 * a * q + b)} €`, pista: `${2 * a} · ${q} + ${b}` },
  ] };
};

// ── Tema 5 ──────────────────────────────────────────────────────────────────────────
const estudio = (r: Rng): Guiado => {
  const p = int(r, -3, 2), q = p + 2 * int(r, 1, 2), m = (p + q) / 2, c = int(r, -5, 6), f = (x: number) => x ** 3 - 3 * m * x * x + 3 * p * q * x + c; if (m === 0 || p * q === 0) return estudio(r);
  return { enunciado: `f(x) = ${poly([[1, 3], [-3 * m, 2], [3 * p * q, 1], [c, 0]])}`, pide: 'Extremos relativos e inflexión', pasos: [
    { que: 'Primera derivada', linea: `f′(x) = ${H(3)}x^{2} ${M(-6 * m)}x ${M(3 * p * q)}`, pista: 'Deriva término a término.' },
    { que: 'Puntos críticos: f′(x) = 0', linea: `x = ${H(p)} y x = ${H(q)}`, pista: `Divide entre 3: ${poly([[1, 2], [-2 * m, 1], [p * q, 0]])} = 0.` },
    { que: 'Segunda derivada', linea: `f″(x) = ${H(6)}x ${M(-6 * m)}`, pista: 'Deriva f′.' },
    { que: 'Su valor en cada punto crítico', linea: `f″(${n(p)}) = ${H(6 * (p - m))}, f″(${n(q)}) = ${H(6 * (q - m))}`, pista: 'Sustituye en f″. Solo importa el signo.' },
    elige(`En x = ${n(p)} hay`, 'f″ < 0: máximo. f″ > 0: mínimo.', ['Un máximo', 'Un mínimo'], 'Un máximo'),
    { que: 'Alturas', linea: `f(${n(p)}) = ${H(f(p))}, f(${n(q)}) = ${H(f(q))}`, pista: 'Sustituye en f, no en la derivada.' },
    { que: 'Inflexión: f″(x) = 0', linea: `x = ${H(m)}`, pista: `6x ${-6 * m < 0 ? '−' : '+'} ${Math.abs(6 * m)} = 0` },
  ] };
};
const monopolista = (r: Rng): Guiado => {
  const B = pick(r, [1, 1, 2, 3]), D = pick(r, [0, 0, 1, 2]), q = 5 * int(r, 2, 7), C = 10 * int(r, 1, 4), A = C + 2 * (B + D) * q, max = (B + D) * q * q, Fi = 50 * int(r, 1, Math.max(1, Math.min(8, Math.floor(max / 50) - 1))), p = A - B * q, ben = max - Fi, s = B + D;
  const dem = poly([[A, 0], [-B, 1]], 'q'), cos = poly([[D, 2], [C, 1], [Fi, 0]], 'q');
  return { texto: true, enunciado: `Un monopolista tiene demanda **p = ${dem}** y coste **c(q) = ${cos}**.`, pide: 'Halla q, p y B para el beneficio máximo', pasos: [
    { que: 'Ingreso', linea: `I = p · q = ${H(A)}q ${M(-B)}q^{2}`, pista: `Multiplica ${dem} por q.` },
    { que: 'Beneficio', linea: `B = I − c = ${H(-s)}q^{2} ${M(A - C)}q ${M(-Fi)}`, pista: 'Resta todo el coste: cambian todos sus signos.' },
    { que: 'Deriva', linea: `B′ = ${H(-2 * s)}q ${M(A - C)}`, pista: 'El coste fijo desaparece.' },
    { que: 'B′ = 0', linea: `q = ${H(q)}`, pista: `${2 * s}q = ${A - C}` },
    { que: 'Precio: sustituye en la demanda', linea: `p = ${H(p)} €`, pista: `${A} − ${B === 1 ? '' : `${B} · `}${q}` },
    { que: 'Beneficio máximo', linea: `B = ${H(ben)} €`, pista: `−${s} · ${q}² + ${A - C} · ${q} − ${Fi}` },
    { que: 'Confirma que es un máximo', linea: `B″ = ${H(-2 * s)}`, pista: 'Deriva B′. Si es negativo, es un máximo.' },
  ] };
};
const medioMinimo = (r: Rng): Guiado => {
  const a = pick(r, [1, 2, 3, 4, 5]), q = 5 * int(r, 1, 8), Fi = a * q * q, b = int(r, 2, 40);
  return { enunciado: `c(q) = ${poly([[a, 2], [b, 1], [Fi, 0]], 'q')}`, pide: 'Producción con el coste medio mínimo', pasos: [
    { que: 'Coste medio: divide entre q', linea: `[[c(q)//q]] = ${H(a)}q ${M(b)} + [[${H(Fi)}//q]]`, pista: 'Divide cada término entre q.' },
    { que: 'Deriva', linea: `(c/q)′ = ${H(a)} − [[${H(Fi)}//q^{2}]]`, pista: '(1/q)′ = −1/q²' },
    { que: 'Iguala a 0', linea: `q^{2} = ${H(q * q)}`, pista: `${a === 1 ? '' : a}q² = ${Fi}` },
    { que: 'Producción', linea: `q = ${H(q)}`, pista: 'La cantidad es positiva.' },
    { que: 'Coste medio mínimo', linea: `[[c(${q})//${q}]] = ${H(2 * a * q + b)} €`, pista: `${a} · ${q} + ${b} + [[${Fi}//${q}]]` },
  ] };
};
const absolutos = (r: Rng): Guiado => {
  const a = int(r, 1, 3), lo = -a - int(r, 1, 2), hi = a + int(r, 1, 3), c = int(r, -4, 6), f = (x: number) => x ** 3 - 3 * a * a * x + c, v = [lo, -a, a, hi].map(f);
  return { enunciado: `f(x) = ${poly([[1, 3], [-3 * a * a, 1], [c, 0]])} en [${n(lo)}, ${n(hi)}]`, pide: 'Máximo y mínimo absolutos', pasos: [
    { que: 'Deriva', linea: `f′(x) = ${H(3)}x^{2} ${M(-3 * a * a)}`, pista: 'Deriva término a término.' },
    { que: 'Puntos críticos', linea: `x = ${H(-a)} y x = ${H(a)}`, pista: `x² = ${a * a}` },
    { que: 'Altura en los puntos críticos', linea: `f(${n(-a)}) = ${H(v[1])}, f(${a}) = ${H(v[2])}`, pista: 'Sustituye en f.' },
    { que: 'Altura en los extremos del intervalo', linea: `f(${n(lo)}) = ${H(v[0])}, f(${n(hi)}) = ${H(v[3])}`, pista: 'Los extremos también cuentan.' },
    { que: 'Compara las cuatro', linea: `máximo = ${H(Math.max(...v))}, mínimo = ${H(Math.min(...v))}`, pista: 'La mayor y la menor de las cuatro alturas.' },
  ] };
};

// ── Tema 6 ──────────────────────────────────────────────────────────────────────────
const definida = (r: Rng): Guiado => {
  const a = int(r, 0, 2), b = a + int(r, 1, 3), m = int(r, 1, 3), k = nz(r, -4, 5), c = nz(r, -6, 7), P = (x: number) => m * x ** 3 + k * x * x + c * x;
  return { enunciado: `∫_{${a}}^{${b}} (${poly([[3 * m, 2], [2 * k, 1], [c, 0]])}) dx`, pide: 'Calcula la integral', pasos: [
    { que: 'Primitiva', linea: `F(x) = ${H(m)}x^{3} ${M(k)}x^{2} ${M(c)}x`, pista: 'Suma 1 al exponente y divide entre el nuevo.' },
    { que: 'Límite de arriba', linea: `F(${b}) = ${H(P(b))}`, pista: `Sustituye x = ${b}.` },
    { que: 'Límite de abajo', linea: `F(${a}) = ${H(P(a))}`, pista: `Sustituye x = ${a}.` },
    { que: 'Resta', linea: `F(${b}) − F(${a}) = ${H(P(b) - P(a))}`, pista: `${n(P(b))} − ${par(P(a))}` },
  ] };
};
const area = (r: Rng): Guiado => {
  const h = int(r, 1, 5), k = 2 * h, arriba = r() < 0.5, A = [k ** 3, 6] as const, s = arriba ? 1 : -1;
  return { enunciado: `y = ${arriba ? `${k}x − x^{2}` : `x^{2} − ${k}x`}`, pide: 'Área entre la curva y el eje x', pasos: [
    { que: 'Cortes con el eje x', linea: `x = ${H(0)} y x = ${H(k)}`, pista: 'Saca factor común x.' },
    elige('Entre los cortes, la curva está', `Prueba con x = ${h}: y = ${n(s * h * h)}.`, ['Encima del eje', 'Debajo del eje'], arriba ? 'Encima del eje' : 'Debajo del eje'),
    { que: 'Primitiva', linea: arriba ? `F(x) = ${H(h)}x^{2} − [[x^{3}//${H(3)}]]` : `F(x) = [[x^{3}//${H(3)}]] ${M(-h)}x^{2}`, pista: 'Suma 1 al exponente y divide entre el nuevo.' },
    { que: 'Integral', linea: `F(${k}) − F(0) = ${F(s * A[0], A[1])}`, pista: arriba ? `${h * k * k} − [[${k ** 3}//3]]` : `[[${k ** 3}//3]] − ${h * k * k}` },
    { que: 'Área', linea: `A = ${F(A[0], A[1])}`, pista: 'Un área nunca es negativa.' },
  ] };
};
const costeTotal = (r: Rng): Guiado => {
  const a = int(r, 1, 5), b = int(r, 2, 30), Fi = 50 * int(r, 1, 20), q = 10 * int(r, 1, 6), T = a * q * q + b * q + Fi;
  return { texto: true, enunciado: `Coste marginal **c′(q) = ${poly([[2 * a, 1], [b, 0]], 'q')}** y coste fijo **${Fi} €**.`, pide: `Halla c(q) y el coste de producir ${q} unidades`, pasos: [
    { que: 'Integra el marginal', linea: `c(q) = ${H(a)}q^{2} ${M(b)}q + C`, pista: 'Suma 1 al exponente y divide entre el nuevo.' },
    { que: 'Constante: c(0) es el coste fijo', linea: `C = ${H(Fi)}`, pista: 'Con q = 0 solo queda la C.' },
    { que: `Sustituye q = ${q}`, linea: `c(${q}) = ${H(T)} €`, pista: `${a} · ${q}² + ${b} · ${q} + ${Fi}` },
  ] };
};
const excedentes = (r: Rng): Guiado => {
  const q = 2 * int(r, 2, 12), B = int(r, 1, 3), D = int(r, 1, 3), C = 5 * int(r, 1, 6), A = C + (B + D) * q, p = A - B * q;
  return { texto: true, enunciado: `Demanda **p = ${poly([[A, 0], [-B, 1]], 'q')}** y oferta **p = ${poly([[C, 0], [D, 1]], 'q')}**.`, pide: 'Equilibrio y excedentes', pasos: [
    { que: 'Demanda = oferta', linea: `q₀ = ${H(q)}`, pista: `${B + D}q = ${A - C}` },
    { que: 'Precio de equilibrio', linea: `p₀ = ${H(p)}`, pista: `Sustituye q = ${q} en la demanda o en la oferta.` },
    { que: 'Demanda − p₀', linea: `${poly([[A, 0], [-B, 1]], 'q')} − ${p} = ${H(B * q)} ${M(-B)}q`, pista: 'Resta los números.' },
    { que: `EC: intégralo entre 0 y ${q}`, linea: `EC = ${H((B * q * q) / 2)} €`, pista: `F(q) = ${suma([[B * q, 'q'], [-B / 2, 'q²']])}. Sustituye q = ${q}.` },
    { que: 'p₀ − oferta', linea: `${p} − (${poly([[C, 0], [D, 1]], 'q')}) = ${H(D * q)} ${M(-D)}q`, pista: 'El menos cambia los dos signos de la oferta.' },
    { que: `EP: intégralo entre 0 y ${q}`, linea: `EP = ${H((D * q * q) / 2)} €`, pista: `F(q) = ${suma([[D * q, 'q'], [-D / 2, 'q²']])}. Sustituye q = ${q}.` },
  ] };
};
const sustitucion = (r: Rng): Guiado => {
  const e = int(r, 2, 5), c = int(r, 1, 3), k = 2 * c * (e + 1), a = nz(r, -8, 8), u = poly([[1, 2], [a, 0]]);
  return { enunciado: `∫ ${k}x(${u})^{${e}} dx`, pide: 'Integra por sustitución', pasos: [
    { que: `Llama u = ${u} y deriva`, linea: `du = ${H(2)}x dx`, pista: 'La derivada de x² es 2x.' },
    { que: 'Escribe la integral con u', linea: `∫ ${H(k / 2)}u^{${e}} du`, pista: `${k}x dx es ${k / 2} veces 2x dx.` },
    { que: 'Integra', linea: `${H(c)}u^{${H(e + 1)}} + C`, pista: `Suma 1 al exponente y divide: ${k / 2} : ${e + 1}` },
    { que: 'Deshaz el cambio', linea: `${H(c)}(x^{2} ${M(a)})^{${H(e + 1)}} + C`, pista: 'Pon otra vez lo que valía u.' },
  ] };
};
const demanda = (r: Rng): Guiado => {
  const B = int(r, 1, 6), A = 10 * int(r, 5, 40);
  return { enunciado: `I′(q) = ${poly([[A, 0], [-2 * B, 1]], 'q')}`, pide: 'Halla el ingreso y la función de demanda', pasos: [
    { que: 'Integra', linea: `I(q) = ${H(A)}q ${M(-B)}q^{2} + C`, pista: 'La integral de un número es ese número por q.' },
    { que: 'Sin ventas no hay ingreso: I(0) = 0', linea: `C = ${H(0)}`, pista: 'Sustituye q = 0.' },
    { que: 'Demanda: divide el ingreso entre q', linea: `p = [[I(q)//q]] = ${H(A)} ${M(-B)}q`, pista: 'I = p · q, así que p = I/q.' },
  ] };
};

// ── Tema 7 ──────────────────────────────────────────────────────────────────────────
const HES = ['Mínimo relativo', 'Máximo relativo', 'Punto silla'];
const critico = (r: Rng): Guiado => {
  const a = pick(r, [-2, -1, 1, 2, 3]), b = pick(r, [-2, -1, 1, 2, 3]), c = pick(r, [-3, -2, -1, 1, 2, 3]), X = int(r, -3, 4), Y = int(r, -3, 4), d = -(2 * a * X + c * Y), e = -(2 * b * Y + c * X), D = 4 * a * b - c * c;
  if (D === 0 || d === 0 || e === 0) return critico(r);
  return { enunciado: `f(x, y) = ${suma([[a, 'x^{2}'], [b, 'y^{2}'], [c, 'xy'], [d, 'x'], [e, 'y']])}`, pide: 'Halla y clasifica el punto crítico', pasos: [
    { que: 'Parcial respecto de x', linea: `f_{x} = ${H(2 * a)}x ${M(c)}y ${M(d)}`, pista: 'La y se trata como un número.' },
    { que: 'Parcial respecto de y', linea: `f_{y} = ${H(c)}x ${M(2 * b)}y ${M(e)}`, pista: 'La x se trata como un número.' },
    { que: 'Las dos iguales a 0', linea: `x = ${H(X)}, y = ${H(Y)}`, pista: 'Despeja una letra en una ecuación y sustitúyela en la otra.' },
    { que: 'Segundas parciales', linea: `f_{xx} = ${H(2 * a)}, f_{yy} = ${H(2 * b)}, f_{xy} = ${H(c)}`, pista: 'Deriva otra vez f_{x} y f_{y}.' },
    { que: 'Discriminante', linea: `D = f_{xx} · f_{yy} − (f_{xy})^{2} = ${H(D)}`, pista: `${par(2 * a)} · ${par(2 * b)} − ${par(c)}²` },
    elige('Es un', 'D < 0: silla. D > 0: mira el signo de f_{xx}.', HES, HES[D < 0 ? 2 : a > 0 ? 0 : 1]),
  ] };
};
const lagrange = (r: Rng): Guiado => {
  const a = int(r, 2, 8); let b = int(r, 2, 8); while (b === a) b = int(r, 2, 8);
  const l = int(r, 2, 9), X = b * l, Y = a * l, T = 2 * a * b * l;
  return { texto: true, enunciado: `Maximiza **U = xy** con la restricción **${a}x + ${b}y = ${T}**.`, pide: 'Usa multiplicadores de Lagrange', pasos: [
    { que: 'U_{x} = λ · g_{x}', linea: `y = ${H(a)}λ`, pista: `U_{x} = y, y g_{x} es el número que acompaña a x.` },
    { que: 'U_{y} = λ · g_{y}', linea: `x = ${H(b)}λ`, pista: `U_{y} = x, y g_{y} es el número que acompaña a y.` },
    { que: 'Sustituye en la restricción', linea: `${H(2 * a * b)}λ = ${T}`, pista: `${a} · ${b}λ + ${b} · ${a}λ` },
    { que: 'Despeja λ', linea: `λ = ${H(l)}`, pista: `${T} : ${2 * a * b}` },
    { que: 'Punto', linea: `x = ${H(X)}, y = ${H(Y)}`, pista: `x = ${b}λ e y = ${a}λ, con λ = ${l}.` },
    { que: 'Valor máximo', linea: `U = ${H(X * Y)}`, pista: `${X} · ${Y}` },
  ] };
};
const parciales = (r: Rng): Guiado => {
  const a = int(r, 1, 4), m = int(r, 2, 3), k = int(r, 2, 3), b = nz(r, -5, 5), c = nz(r, -7, 7), X = pick(r, [1, 2, -1]), Y = pick(r, [1, 2, -1, -2]), v = (i: number, j: number) => pot('x', i) + pot('y', j);
  return { enunciado: `f(x, y) = ${suma([[a, v(m, k)], [b, 'xy'], [c, 'x']])}`, pide: `Halla f_{x} y f_{y} en (${n(X)}, ${n(Y)})`, pasos: [
    { que: 'Parcial respecto de x', linea: `f_{x} = ${H(a * m)}${v(m - 1, k)} ${M(b)}y ${M(c)}`, pista: 'La y se trata como un número.' },
    { que: 'Sustituye el punto', linea: `f_{x}(${n(X)}, ${n(Y)}) = ${H(a * m * X ** (m - 1) * Y ** k + b * Y + c)}`, pista: `x = ${n(X)} e y = ${n(Y)}. Cuidado con los signos de las potencias.` },
    { que: 'Parcial respecto de y', linea: `f_{y} = ${H(a * k)}${v(m, k - 1)} ${M(b)}x`, pista: `El término ${mono(c, 1)} no lleva y: su derivada es 0.` },
    { que: 'Sustituye el punto', linea: `f_{y}(${n(X)}, ${n(Y)}) = ${H(a * k * X ** m * Y ** (k - 1) + b * X)}`, pista: `x = ${n(X)} e y = ${n(Y)}.` },
  ] };
};

// ── Tema 8 ──────────────────────────────────────────────────────────────────────────
const ec = (cs: number[], t: number) => `${suma(cs.map((c, i) => [c, 'xyz'[i]] as [number, string]))} = ${n(t)}`;
const cramer2 = (r: Rng): Guiado => {
  let [a, b, c, d, D] = [0, 0, 0, 0, 0]; while (D === 0 || Math.abs(D) > 15) { [a, b, c, d] = [nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5)]; D = det2(a, b, c, d); }
  const x = nz(r, -5, 6); let y = nz(r, -5, 6); while (y === x) y = nz(r, -5, 6);
  const e = a * x + b * y, f = c * x + d * y;
  return { enunciado: `${ec([a, b], e)}\n${ec([c, d], f)}`, pide: 'Resuelve por Cramer', pasos: [
    { que: 'Determinante del sistema', linea: `det(A) = det ${mat([[a, b], [c, d]])} = ${H(D)}`, pista: `${par(a)} · ${par(d)} − ${par(b)} · ${par(c)}` },
    { que: 'Cambia la columna de x', linea: `det(A_{x}) = det ‖${H(e)},${n(b)};${H(f)},${n(d)}‖`, pista: 'Pon los términos independientes en la primera columna.' },
    { que: 'Calcúlalo', linea: `det(A_{x}) = ${H(D * x)}`, pista: `${par(e)} · ${par(d)} − ${par(b)} · ${par(f)}` },
    { que: 'Cambia la columna de y', linea: `det(A_{y}) = det ‖${n(a)},${H(e)};${n(c)},${H(f)}‖ = ${H(D * y)}`, pista: `${par(a)} · ${par(f)} − ${par(e)} · ${par(c)}` },
    { que: `Divide entre ${n(D)}`, linea: `x = ${H(x)}, y = ${H(y)}`, pista: 'x = det(A_{x})/det(A), y = det(A_{y})/det(A)' },
  ] };
};
const sarrus = (r: Rng): Guiado => {
  const A = [0, 1, 2].map(() => [0, 1, 2].map(() => int(r, -2, 4))), [[a, b, c], [d, e, f], [g, h, i]] = A, mas = [[a, e, i], [b, f, g], [c, d, h]], men = [[c, e, g], [b, d, i], [a, f, h]], S = (t: number[][]) => t.reduce((s, v) => s + v[0] * v[1] * v[2], 0), t = (v: number[][]) => v.map((w) => w.map(par).join(' · ')).join(' + ');
  if (A.flat().filter((v) => v === 0).length > 2) return sarrus(r);
  return { enunciado: `det ${mat(A)}`, pide: 'Calcula con Sarrus', pasos: [
    { que: 'Suma de los tres productos hacia abajo', linea: `${H(S(mas))}`, pista: t(mas) },
    { que: 'Suma de los tres productos hacia arriba', linea: `${H(S(men))}`, pista: t(men) },
    { que: 'Resta', linea: `det = ${H(S(mas) - S(men))}`, pista: `${n(S(mas))} − ${par(S(men))}` },
  ] };
};
const inversa = (r: Rng): Guiado => {
  let [a, b, c, d] = [0, 0, 0, 0]; while (![1, 2].includes(Math.abs(det2(a, b, c, d))) || a === d) [a, b, c, d] = [nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7)];
  const D = det2(a, b, c, d);
  return { enunciado: `A = ${mat([[a, b], [c, d]])}`, pide: 'Halla la inversa', pasos: [
    { que: 'Determinante', linea: `det(A) = ${H(D)}`, pista: `${par(a)} · ${par(d)} − ${par(b)} · ${par(c)}` },
    { que: 'Intercambia la diagonal principal y cambia el signo de la otra', linea: `‖${H(d)},${H(-b)};${H(-c)},${H(a)}‖`, pista: 'd y a cambian de sitio. b y c cambian de signo.' },
    { que: `Divide entre ${n(D)}`, linea: `A^{−1} = ‖${F(d, D)},${F(-b, D)};${F(-c, D)},${F(a, D)}‖`, pista: D === 1 ? 'Entre 1 no cambia nada.' : D === -1 ? 'Entre −1 cambian todos los signos.' : 'Puedes escribir fracciones, como 3/2.' },
  ] };
};
const cramer3 = (r: Rng): Guiado => {
  let A: number[][] = [], D = 0; while (D === 0 || Math.abs(D) > 9) { A = [0, 1, 2].map(() => [0, 1, 2].map(() => int(r, -2, 3))); D = A.flat().filter((v) => v === 0).length > 1 ? 0 : det3(A); }
  const s = [nz(r, -3, 4), nz(r, -3, 4), nz(r, -3, 4)], b = A.map((f) => f.reduce((u, v, j) => u + v * s[j], 0)), con = (j: number) => A.map((f, i) => f.map((v, k) => (k === j ? b[i] : v)));
  const paso = (j: number): Paso => ({ que: `Cambia la columna de ${'xyz'[j]} por los términos independientes`, linea: `det(A_{${'xyz'[j]}}) = det ${mat(con(j))} = ${H(D * s[j])}`, pista: 'Sarrus: tres productos hacia abajo menos tres hacia arriba.' });
  return { enunciado: A.map((f, i) => ec(f, b[i])).join('\n'), pide: 'Resuelve por Cramer', pasos: [
    { que: 'Determinante del sistema', linea: `det(A) = det ${mat(A)} = ${H(D)}`, pista: 'Sarrus: tres productos hacia abajo menos tres hacia arriba.' }, paso(0), paso(1), paso(2),
    { que: `Divide entre ${n(D)}`, linea: `x = ${H(s[0])}, y = ${H(s[1])}, z = ${H(s[2])}`, pista: 'Cada determinante entre det(A).' },
  ] };
};
const gauss = (r: Rng): Guiado => {
  const a = nz(r, -4, 5), c = nz(r, -4, 5), x = nz(r, -5, 6), y = nz(r, -5, 6); let k = nz(r, -4, 5); while (Math.abs(k) === 1) k = nz(r, -4, 5);
  const d = k + c * a, e = x + a * y, f = c * x + d * y; if (d === 0) return gauss(r);
  return { enunciado: `${ec([1, a], e)}\n${ec([c, d], f)}`, pide: 'Resuelve por Gauss', pasos: [
    { que: 'Matriz ampliada', linea: `‖1,${H(a)},${H(e)};${H(c)},${H(d)},${H(f)}‖`, pista: 'Los coeficientes de x, los de y y los términos independientes.' },
    { que: `Haz un 0 debajo del 1`, linea: `F₂ ← F₂ ${M(-c)} · F₁`, pista: `${n(c)} más ¿cuántas veces 1 da 0?` },
    { que: 'Fila nueva', linea: `0 ${M(k)}y = ${H(k * y)}`, pista: `${n(d)} − ${par(c)} · ${par(a)} y ${n(f)} − ${par(c)} · ${par(e)}` },
    { que: 'Despeja y', linea: `y = ${H(y)}`, pista: `${n(k * y)} : ${par(k)}` },
    { que: 'Sustituye en la primera', linea: `x = ${H(x)}`, pista: `x ${a < 0 ? '−' : '+'} ${Math.abs(a) === 1 ? '' : `${Math.abs(a)} · `}${par(y)} = ${n(e)}` },
  ] };
};

export const guiados: TipoGuiado[] = [
  { id: 'cuadratica', tema: 1, titulo: 'Ecuación cuadrática', gen: cuadratica }, { id: 'sumatoria', tema: 1, titulo: 'Sumatoria', gen: sumatoria }, { id: 'unidades', tema: 1, titulo: 'Beneficio de una empresa', gen: beneficio }, { id: 'absoluto', tema: 1, titulo: 'Valor absoluto', gen: absoluto }, { id: 'fraccion', tema: 1, titulo: 'Fracción algebraica', gen: fraccion },
  { id: 'parabola', tema: 2, titulo: 'Cortes y simetría', gen: parabola }, { id: 'cubica', tema: 2, titulo: 'Función impar', gen: cubica }, { id: 'dominio', tema: 2, titulo: 'Dominio con raíz y cociente', gen: dominio }, { id: 'inversa-f', tema: 2, titulo: 'Función inversa', gen: inversaF },
  { id: 'cero-cero', tema: 3, titulo: 'Límite 0/0', gen: ceros }, { id: 'trozos', tema: 3, titulo: 'Función a trozos', gen: trozos }, { id: 'al-infinito', tema: 3, titulo: 'Límite en el infinito', inf: true, gen: infinito }, { id: 'discontinuidades', tema: 3, titulo: 'Discontinuidades', gen: discontinuidades },
  { id: 'recta', tema: 4, titulo: 'Recta tangente', gen: tangente }, { id: 'producto', tema: 4, titulo: 'Producto', gen: producto }, { id: 'cociente', tema: 4, titulo: 'Cociente', gen: cociente }, { id: 'cadena', tema: 4, titulo: 'Cadena', gen: cadena }, { id: 'medio', tema: 4, titulo: 'Del coste medio al marginal', gen: medioMarginal },
  { id: 'completo', tema: 5, titulo: 'Estudio de una función', gen: estudio }, { id: 'maximo-b', tema: 5, titulo: 'Monopolista', gen: monopolista }, { id: 'medio-min', tema: 5, titulo: 'Coste medio mínimo', gen: medioMinimo }, { id: 'absolutos', tema: 5, titulo: 'Extremos absolutos', gen: absolutos },
  { id: 'integral', tema: 6, titulo: 'Integral definida', gen: definida }, { id: 'area-eje', tema: 6, titulo: 'Área con el eje x', gen: area }, { id: 'coste-total', tema: 6, titulo: 'Coste total', gen: costeTotal }, { id: 'los-dos', tema: 6, titulo: 'Equilibrio y excedentes', gen: excedentes }, { id: 'cambio-u', tema: 6, titulo: 'Sustitución', gen: sustitucion }, { id: 'demanda', tema: 6, titulo: 'Del ingreso marginal a la demanda', gen: demanda },
  { id: 'critico', tema: 7, titulo: 'Punto crítico y tipo', gen: critico }, { id: 'multiplicador', tema: 7, titulo: 'Lagrange', gen: lagrange }, { id: 'en-un-punto', tema: 7, titulo: 'Parciales en un punto', gen: parciales },
  { id: 'cramer-2', tema: 8, titulo: 'Cramer 2 × 2', gen: cramer2 }, { id: 'cramer-3', tema: 8, titulo: 'Cramer 3 × 3', gen: cramer3 }, { id: 'sarrus', tema: 8, titulo: 'Sarrus', gen: sarrus }, { id: 'inversa-2', tema: 8, titulo: 'Matriz inversa', gen: inversa }, { id: 'gauss-2', tema: 8, titulo: 'Gauss 2 × 2', gen: gauss },
];

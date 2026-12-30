// Worked solutions with new numbers each time. Two games use them: "Caza el error" shows a version with one mistake
// (and everything after it follows from the mistake), and "Ordena los pasos" shuffles the right one.
import { int, pick, type Rng } from '@/games/gen';
import { fac, facs, fr, mat, mcd, mono, n, nz, par, poly, pot, semi, suma } from './texto';

/** `en`: index of the wrong line. `lineas`: that line and the ones after it, as someone making the mistake writes them. */
export type Fallo = { en: number; lineas: string[]; porque: string };
export type Resuelto = { enunciado: string; pide: string; texto?: boolean; lineas: string[]; fallos: Fallo[] };
/** `antes[i]`: lines that must come before line i, for the game that orders them. `true`: each one needs the previous. */
export type TipoResuelto = { id: string; tema: number; antes?: true | number[][]; gen: (r: Rng) => Resuelto };
export const previas = (t: TipoResuelto, i: number): number[] => (t.antes === true ? (i ? [i - 1] : []) : t.antes?.[i] ?? []);

const mas = (v: number) => `${v < 0 ? '−' : '+'} ${n(Math.abs(v))}`;
const dos = (a: string, b: string) => `x = ${a} y x = ${b}`;

// ── Tema 1 ──────────────────────────────────────────────────────────────────────────
const cuadratica = (r: Rng): Resuelto => {
  const a = pick(r, [1, 1, 2]); let p = nz(r, -7, 7), q = nz(r, -6, 6); while (mcd(p, a) !== 1 || p === a * q || p + a * q === 0) { p = nz(r, -7, 7); q = nz(r, -6, 6); }
  const b = -(p + a * q), c = p * q, D = b * b - 4 * a * c, R = Math.sqrt(D), sol = (B: number, d: number) => { const u = [(B + R) / d, (B - R) / d], t = [fr(B + R, d), fr(B - R, d)]; return u[0] < u[1] ? dos(t[0], t[1]) : dos(t[1], t[0]); };
  const l3 = (B: number, d: number) => `x = [[${n(B)} ± ${R}//${d}]]`, ac = 4 * a * c;
  const fallos: Fallo[] = [{ en: 2, lineas: [l3(b, 2 * a), sol(b, 2 * a)], porque: `La fórmula empieza por −b. Aquí b = ${n(b)}, así que −b = ${n(-b)}.` }];
  if (a > 1) fallos.push({ en: 2, lineas: [l3(-b, a), sol(-b, a)], porque: `Se divide entre 2a = ${2 * a}, no entre a.` });
  if (c < 0) { const M = b * b + ac; fallos.push({ en: 1, lineas: [`D = ${b * b} − ${-ac} = ${n(M)}`, ...(M < 0 ? ['D < 0', 'No tiene solución real'] : [`x = [[${n(-b)} ± √(${M})//${2 * a}]]`])], porque: `c es negativo, así que −4ac = +${-ac}.` }); }
  return { enunciado: `${poly([[a, 2], [b, 1], [c, 0]])} = 0`, pide: 'Resuelve', lineas: [`a = ${a}, b = ${n(b)}, c = ${n(c)}`, `D = ${b * b} ${mas(-ac)} = ${D}`, l3(-b, 2 * a), sol(-b, 2 * a)], fallos };
};
const factorX = (r: Rng): Resuelto => {
  const k = int(r, 2, 9), a = int(r, 2, 5);
  return { enunciado: `${a}x^{2} = ${a * k}x`, pide: 'Resuelve', lineas: [`${a}x^{2} − ${a * k}x = 0`, `${a}x(x − ${k}) = 0`, `${a}x = 0 o bien x − ${k} = 0`, dos('0', String(k))],
    fallos: [{ en: 3, lineas: [`x = ${k}`], porque: `De ${a}x = 0 sale x = 0, que también es solución.` }, { en: 3, lineas: [dos(n(-k), '0')], porque: `x − ${k} = 0 da x = ${k}: el signo cambia al pasar.` }, { en: 1, lineas: [`${a}x(x − ${a * k}) = 0`, `${a}x = 0 o bien x − ${a * k} = 0`, dos('0', String(a * k))], porque: `${a * k}x entre ${a}x es ${k}.` }] };
};
const desigualdad = (r: Rng): Resuelto => {
  const b = int(r, 2, 6), s = nz(r, -7, 7), a = nz(r, -9, 9), c = a - b * s, l1 = (v: number) => `−${b}x ≥ ${n(v)}`;
  const fallos: Fallo[] = [{ en: 1, lineas: [`x ≥ ${n(s)}`, semi('≥', s)], porque: `Al dividir entre −${b}, que es negativo, el signo se gira.` }, { en: 2, lineas: [semi('<', s)], porque: `Con ≤ el ${n(s)} está incluido: corchete.` }];
  if (Number.isInteger((c + a) / b)) fallos.push({ en: 0, lineas: [l1(c + a), `x ≤ ${n(-(c + a) / b)}`, semi('≤', -(c + a) / b)], porque: `El ${n(a)} pasa al otro lado con el signo cambiado.` });
  return { enunciado: `${n(a)} − ${b}x ≥ ${n(c)}`, pide: 'Resuelve', lineas: [l1(c - a), `x ≤ ${n(s)}`, semi('≤', s)], fallos };
};
const sumatoria = (r: Rng): Resuelto => {
  const a = int(r, 2, 6), b = int(r, 1, 9), N = int(r, 5, 12), S = (N * (N + 1)) / 2;
  const l = (k: number, c: number): string[] => [`${a} · ${k} + ${c} = ${a * k + c}`];
  return { enunciado: `§k = 1;${N}§ (${a}k + ${b})`, pide: 'Calcula', lineas: [`${a} · §k = 1;${N}§ k + §k = 1;${N}§ ${b}`, `§k = 1;${N}§ k = [[${N} · ${N + 1}//2]] = ${S}`, `§k = 1;${N}§ ${b} = ${N} · ${b} = ${N * b}`, ...l(S, N * b)],
    fallos: [{ en: 2, lineas: [`§k = 1;${N}§ ${b} = ${b}`, ...l(S, b)], porque: `La constante se suma ${N} veces, una por término.` }, { en: 1, lineas: [`§k = 1;${N}§ k = [[${N} · ${N - 1}//2]] = ${(N * (N - 1)) / 2}`, `§k = 1;${N}§ ${b} = ${N} · ${b} = ${N * b}`, ...l((N * (N - 1)) / 2, N * b)], porque: `La fórmula es n(n + 1)/2, con ${N + 1}.` }, { en: 3, lineas: [`${S} + ${N * b} = ${S + N * b}`], porque: `Falta multiplicar la suma de las k por ${a}.` }] };
};
const empresa = (r: Rng): Resuelto => {
  const m = pick(r, [5, 8, 10, 20]), v = m * int(r, 1, 4), p = v + m, q = 10 * int(r, 10, 60), Fi = m * 10 * int(r, 2, 8), T = m * q - Fi; if (T <= Fi) return empresa(r);
  const fin = (d: number, k = m): string[] => [`${k}q = ${d}`, `q = ${d / k}`];
  return { texto: true, enunciado: `Precio **${p} €**, coste variable **${v} €**, costes fijos **${Fi} €**.`, pide: `¿Cuántas unidades dan ${T} € de beneficio?`, lineas: [`B = ${p}q − (${v}q + ${Fi})`, `B = ${m}q − ${Fi}`, `${m}q − ${Fi} = ${T}`, ...fin(T + Fi)],
    fallos: [{ en: 1, lineas: [`B = ${m}q + ${Fi}`, `${m}q + ${Fi} = ${T}`, ...fin(T - Fi)], porque: 'El menos delante del paréntesis también cambia el signo del coste fijo.' }, { en: 3, lineas: fin(T - Fi), porque: `−${Fi} pasa al otro lado sumando.` }] };
};
const algebraica = (r: Rng): Resuelto => {
  const a = int(r, 2, 9);
  return { enunciado: `[[x^{2} − ${a * a}//x^{2} + ${a}x]]`, pide: 'Simplifica', lineas: [`x^{2} − ${a * a} = (x + ${a})(x − ${a})`, `x^{2} + ${a}x = x(x + ${a})`, `[[(x + ${a})(x − ${a})//x(x + ${a})]] = [[x − ${a}//x]]`],
    fallos: [{ en: 0, lineas: [`x^{2} − ${a * a} = (x − ${a})^{2}`, `x^{2} + ${a}x = x(x + ${a})`, `[[(x − ${a})^{2}//x(x + ${a})]]`], porque: `(x − ${a})² tiene un término en x que aquí no está.` }, { en: 2, lineas: [`[[(x + ${a})(x − ${a})//x(x + ${a})]] = [[x − ${a}//x]] = −${a}`], porque: 'La x de arriba está restando, no multiplicando: no se puede cancelar.' }, { en: 1, lineas: [`x^{2} + ${a}x = x(x + ${a * a})`, `[[(x + ${a})(x − ${a})//x(x + ${a * a})]]`], porque: `${a}x entre x es ${a}.` }] };
};

// ── Tema 2 ──────────────────────────────────────────────────────────────────────────
const simetria = (r: Rng): Resuelto => {
  const a = int(r, 1, 4), b = nz(r, -9, 9), im = 'f(−x) = −f(x): es impar', no = 'No es f(x) ni −f(x): sin simetría';
  return { enunciado: `f(x) = ${poly([[a, 3], [b, 1]])}`, pide: '¿Qué simetría tiene?', lineas: [`f(−x) = ${a === 1 ? '' : a}(−x)^{3} ${b < 0 ? '−' : '+'} ${Math.abs(b) === 1 ? '' : Math.abs(b)}(−x)`, '(−x)^{3} = −x^{3}', `f(−x) = ${poly([[-a, 3], [-b, 1]])}`, im],
    fallos: [{ en: 1, lineas: ['(−x)^{3} = x^{3}', `f(−x) = ${poly([[a, 3], [-b, 1]])}`, no], porque: 'Un negativo elevado a un número impar es negativo.' }, { en: 2, lineas: [`f(−x) = ${poly([[-a, 3], [b, 1]])}`, no], porque: `Al cambiar x por −x también cambia el signo de ${mono(b, 1)}.` }, { en: 3, lineas: ['f(−x) = −f(x): es par'], porque: 'Par es f(−x) = f(x). Si da −f(x), es impar.' }] };
};
const dominio = (r: Rng): Resuelto => {
  const k = nz(r, -8, 8), b = int(r, 2, 5), c = k * b;
  return { enunciado: `f(x) = √(${suma([[c, ''], [-b, 'x']])})`, pide: 'Halla el dominio', lineas: [`${suma([[c, ''], [-b, 'x']])} ≥ 0`, `−${b}x ≥ ${n(-c)}`, `x ≤ ${n(k)}`, semi('≤', k)],
    fallos: [{ en: 2, lineas: [`x ≥ ${n(k)}`, semi('≥', k)], porque: `Al dividir entre −${b} el signo se gira.` }, { en: 0, lineas: [`${suma([[c, ''], [-b, 'x']])} > 0`, `−${b}x > ${n(-c)}`, `x < ${n(k)}`, semi('<', k)], porque: '√0 = 0 existe: lo de dentro puede ser 0.' }, { en: 1, lineas: [`−${b}x ≥ ${n(c)}`, `x ≤ ${n(-k)}`, semi('≤', -k)], porque: `El ${n(c)} pasa al otro lado con el signo cambiado.` }] };
};
const cortes = (r: Rng): Resuelto => {
  let p = nz(r, -7, 7), q = nz(r, -7, 7); while (p >= q || p + q === 0) { p = nz(r, -7, 7); q = nz(r, -7, 7); }
  const f = poly([[1, 2], [-(p + q), 1], [p * q, 0]]), X = (a: number, b: number) => (a < b ? `(${n(a)}, 0) y (${n(b)}, 0)` : `(${n(b)}, 0) y (${n(a)}, 0)`), s = (a: number, b: number) => (a < b ? dos(n(a), n(b)) : dos(n(b), n(a)));
  return { enunciado: `f(x) = ${f}`, pide: 'Halla los cortes con el eje x', lineas: [`${f} = 0`, `${facs(p, q)} = 0`, s(p, q), X(p, q)],
    fallos: [{ en: 2, lineas: [s(-p, -q), X(-p, -q)], porque: `De ${fac(p)} = 0 sale x = ${n(p)}: el signo cambia.` }, { en: 1, lineas: [`${facs(-p, -q)} = 0`, s(-p, -q), X(-p, -q)], porque: `Los números tienen que sumar ${n(-(p + q))}, y así suman ${n(p + q)}.` }, { en: 3, lineas: [`(0, ${n(p)}) y (0, ${n(q)})`], porque: 'En el eje x la altura es 0: el 0 va en segundo lugar.' }] };
};

// ── Tema 3 ──────────────────────────────────────────────────────────────────────────
const cero = (r: Rng): Resuelto => {
  const a = nz(r, -6, 6); let s = nz(r, -7, 7); while (s === a || s === -a) s = nz(r, -7, 7);
  const den = poly([[1, 1], [-a, 0]]), num = poly([[1, 2], [-(a + s), 1], [a * s, 0]]);
  return { enunciado: `lím_{x→${n(a)}} [[${num}//${den}]]`, pide: 'Calcula', lineas: [`Con x = ${n(a)} sale [[0//0]]: factoriza`, `${num} = ${fac(a)}${fac(s)}`, `[[${fac(a)}${fac(s)}//${den}]] = ${poly([[1, 1], [-s, 0]])}`, `lím = ${n(a)} ${mas(-s)} = ${n(a - s)}`],
    fallos: [{ en: 1, lineas: [`${num} = ${fac(a)}${fac(-s)}`, `[[${fac(a)}${fac(-s)}//${den}]] = ${poly([[1, 1], [s, 0]])}`, `lím = ${n(a)} ${mas(s)} = ${n(a + s)}`], porque: `Multiplica de vuelta: el último término saldría ${n(-a * s)} en vez de ${n(a * s)}.` }, { en: 3, lineas: ['Sale [[0//0]], así que no hay límite'], porque: 'La fracción ya está simplificada: basta con sustituir.' }, { en: 3, lineas: [`lím = ${n(-a)} ${mas(-s)} = ${n(-a - s)}`], porque: `x tiende a ${n(a)}, no a ${n(-a)}.` }] };
};
const grado = (r: Rng): Resuelto => {
  const g = int(r, 2, 3), A = int(r, 2, 9), b = nz(r, -9, 9), d = nz(r, -9, 9); let B = int(r, 2, 9); while (B === A) B = int(r, 2, 9);
  const l3 = (u: number, v: number) => `lím = ${fr(u, v)}`;
  return { enunciado: `lím_{x→∞} [[${poly([[A, g], [b, 1]])}//${poly([[B, g], [d, 0]])}]]`, pide: 'Calcula', lineas: [`Término principal arriba: ${mono(A, g)}. Abajo: ${mono(B, g)}`, 'Mismo grado arriba y abajo', `El límite es el cociente de los coeficientes principales`, l3(A, B)],
    fallos: [{ en: 3, lineas: [l3(B, A)], porque: `El de arriba va arriba: ${A} entre ${B}.` }, { en: 2, lineas: ['∞ entre ∞ es 1', 'lím = 1'], porque: '∞/∞ no vale 1: hay que comparar los términos principales.' }, { en: 0, lineas: [`Término principal arriba: ${mono(b, 1)}. Abajo: ${n(d)}`, 'Más grado arriba', 'El de arriba crece más', `lím = ${b * d > 0 ? '+' : '−'}∞`], porque: 'El término principal es el de mayor exponente.' }] };
};
const continuidad = (r: Rng): Resuelto => {
  const a = int(r, 2, 8), d = `x − ${a}`;
  return { enunciado: `f(x) = [[x^{2} − ${a * a}//${d}]]`, pide: `Estudia la continuidad en x = ${a}`, lineas: [`f(${a}) no existe: sale [[0//0]]`, `[[(x + ${a})(x − ${a})//${d}]] = x + ${a}`, `lím_{x→${a}} f(x) = ${2 * a}`, 'Hay límite pero no f(a): discontinuidad evitable'],
    fallos: [{ en: 3, lineas: ['No existe f(a): discontinuidad infinita'], porque: `El límite es un número, ${2 * a}. Sería infinita si el límite diera ∞.` }, { en: 1, lineas: [`[[(x + ${a})(x − ${a})//${d}]] = x − ${a}`, `lím_{x→${a}} f(x) = 0`, 'Hay límite pero no f(a): discontinuidad evitable'], porque: `Se cancela x − ${a}, así que queda x + ${a}.` }, { en: 0, lineas: [`f(${a}) = [[0//0]] = 0`, `[[(x + ${a})(x − ${a})//${d}]] = x + ${a}`, `lím_{x→${a}} f(x) = ${2 * a}`, 'f(a) y el límite no coinciden: discontinuidad evitable'], porque: '0/0 no es 0: la función no está definida en ese punto.' }] };
};
const constante = (r: Rng): Resuelto => {
  const a = int(r, 2, 4), b = nz(r, -6, 6), m = int(r, 2, 5), I = a * a + b, k = I - m * a; if (I === 0 || k === 0) return constante(r);
  return { enunciado: `f(x) = x^{2} ${mas(b)} si x ≤ ${a}\nf(x) = ${m}x + k si x > ${a}`, pide: `Halla k para que sea continua en x = ${a}`, lineas: [`Por la izquierda: ${a}^{2} ${mas(b)} = ${n(I)}`, `Por la derecha: ${m} · ${a} + k = ${m * a} + k`, `${m * a} + k = ${n(I)}`, `k = ${n(k)}`],
    fallos: [{ en: 3, lineas: [`k = ${n(I + m * a)}`], porque: `El ${m * a} pasa al otro lado restando.` }, { en: 2, lineas: [`${m * a} + k = 0`, `k = ${n(-m * a)}`], porque: 'Los dos lados tienen que ser iguales entre sí, no iguales a 0.' }] };
};

// ── Tema 4 ──────────────────────────────────────────────────────────────────────────
const cadena = (r: Rng): Resuelto => {
  const a = int(r, 1, 4), b = nz(r, -7, 7), e = int(r, 3, 5), u = `(${poly([[a, 2], [b, 0]])})`;
  return { enunciado: `f(x) = ${u}^{${e}}`, pide: 'Deriva', lineas: [`u = ${u.slice(1, -1)}`, `u′ = ${2 * a}x`, `f′(x) = ${e}${pot(u, e - 1)} · ${2 * a}x`, `f′(x) = ${2 * a * e}x${pot(u, e - 1)}`],
    fallos: [{ en: 2, lineas: [`f′(x) = ${e}${pot(u, e - 1)}`], porque: `Falta multiplicar por la derivada de dentro, ${2 * a}x.` }, { en: 1, lineas: [`u′ = ${2 * a}x ${mas(b)}`, `f′(x) = ${e}${pot(u, e - 1)} · (${2 * a}x ${mas(b)})`], porque: `La derivada de la constante ${n(b)} es 0.` }, { en: 2, lineas: [`f′(x) = ${e}${pot(u, e)} · ${2 * a}x`, `f′(x) = ${2 * a * e}x${pot(u, e)}`], porque: `El exponente baja y se le resta 1: queda ${e - 1}.` }] };
};
const producto = (r: Rng): Resuelto => {
  const a = nz(r, -6, 6), b = int(r, 2, 5), c = nz(r, -7, 7), u = poly([[1, 2], [a, 0]]), v = poly([[b, 1], [c, 0]]);
  return { enunciado: `f(x) = (${u})(${v})`, pide: 'Deriva', lineas: [`u′ = 2x y v′ = ${b}`, `f′(x) = 2x(${v}) + ${b}(${u})`, `f′(x) = ${suma([[2 * b, 'x^{2}'], [2 * c, 'x'], [b, 'x^{2}'], [a * b, '']])}`, `f′(x) = ${poly([[3 * b, 2], [2 * c, 1], [a * b, 0]])}`],
    fallos: [{ en: 1, lineas: [`f′(x) = 2x · ${b}`, `f′(x) = ${2 * b}x`], porque: 'La derivada de un producto no es el producto de las derivadas: es u′v + uv′.' }, { en: 2, lineas: [`f′(x) = ${suma([[2 * b, 'x^{2}'], [2 * c, 'x'], [b, 'x^{2}'], [a, '']])}`, `f′(x) = ${poly([[3 * b, 2], [2 * c, 1], [a, 0]])}`], porque: `El ${b} multiplica a los dos términos: ${b} · ${par(a)} = ${n(a * b)}.` }] };
};
const cociente = (r: Rng): Resuelto => {
  const a = int(r, 2, 6), b = nz(r, -7, 7), c = nz(r, -7, 7), N = a * c - b, v = poly([[1, 1], [c, 0]]), u = poly([[a, 1], [b, 0]]), Q = (k: number) => `f′(x) = ${k < 0 ? '−' : ''}[[${Math.abs(k)}//(${v})^{2}]]`; if (N === 0 || a * c + b === 0) return cociente(r);
  return { enunciado: `f(x) = [[${u}//${v}]]`, pide: 'Deriva', lineas: [`u′ = ${a} y v′ = 1`, `f′(x) = [[${a}(${v}) − (${u})//(${v})^{2}]]`, `Numerador: ${suma([[a, 'x'], [a * c, ''], [-a, 'x'], [-b, '']])} = ${n(N)}`, Q(N)],
    fallos: [{ en: 1, lineas: [`f′(x) = [[(${u}) − ${a}(${v})//(${v})^{2}]]`, `Numerador: ${suma([[a, 'x'], [b, ''], [-a, 'x'], [-a * c, '']])} = ${n(-N)}`, Q(-N)], porque: 'El orden es u′v − uv′. Al revés cambia el signo.' }, { en: 2, lineas: [`Numerador: ${suma([[a, 'x'], [a * c, ''], [-a, 'x'], [b, '']])} = ${n(a * c + b)}`, Q(a * c + b)], porque: `El menos cambia los dos signos: queda ${mas(-b)}.` }] };
};
const negativa = (r: Rng): Resuelto => {
  const a = int(r, 2, 9), e = int(r, 2, 4), F = (k: number, x: number) => `f′(x) = ${k < 0 ? '−' : ''}[[${Math.abs(k)}//${pot('x', x)}]]`;
  return { enunciado: `f(x) = [[${a}//x^{${e}}]]`, pide: 'Deriva', lineas: [`f(x) = ${a}x^{−${e}}`, `f′(x) = ${a} · (−${e}) · x^{−${e} − 1}`, `f′(x) = −${a * e}x^{−${e + 1}}`, F(-a * e, e + 1)],
    fallos: [{ en: 2, lineas: [`f′(x) = −${a * e}${pot('x', -(e - 1))}`, F(-a * e, e - 1)], porque: `−${e} − 1 es −${e + 1}, no −${e - 1}.` }, { en: 0, lineas: [`f(x) = −${a}x^{${e}}`, `f′(x) = −${a} · ${e} · x^{${e} − 1}`, `f′(x) = −${a * e}${pot('x', e - 1)}`], porque: 'Al subir la x cambia el signo del exponente, no el del número.' }, { en: 3, lineas: [F(a * e, e + 1)], porque: 'Solo baja la x. El signo menos del número se queda.' }] };
};
const tangente = (r: Rng): Resuelto => {
  const a = nz(r, -3, 4), b = nz(r, -5, 5), c = nz(r, -6, 6), y0 = a * a + b * a + c, m = 2 * a + b, k = y0 - m * a; if (m === 0 || k === 0 || y0 === 0 || y0 === m || m * a === 0 || Math.abs(m) === 1 || Math.abs(y0) === 1) return tangente(r);
  const R = (p: number, h: number) => `y ${mas(-h)} = ${n(p)}${fac(a)}`, Y = (p: number, h: number) => `y = ${poly([[p, 1], [h - p * a, 0]])}`;
  return { enunciado: `f(x) = ${poly([[1, 2], [b, 1], [c, 0]])}`, pide: `Recta tangente en x = ${n(a)}`, lineas: [`Altura: f(${n(a)}) = ${n(y0)}`, `Derivada: f′(x) = ${poly([[2, 1], [b, 0]])}`, `Pendiente: f′(${n(a)}) = ${n(m)}`, R(m, y0), Y(m, y0)],
    fallos: [{ en: 3, lineas: [R(y0, m), Y(y0, m)], porque: 'La pendiente es f′(a) y la altura es f(a). Están intercambiadas.' }, { en: 4, lineas: [`y = ${poly([[m, 1], [y0 + m * a, 0]])}`], porque: `${n(m)} por ${n(-a)} es ${n(-m * a)}.` }] };
};

// ── Tema 5 ──────────────────────────────────────────────────────────────────────────
const monopolista = (r: Rng): Resuelto => {
  const B = pick(r, [1, 2, 4]), q = 10 * int(r, 1, 4), C = 10 * int(r, 1, 4), A = C + 2 * B * q, Fi = 50 * int(r, 1, 4), p = A - B * q, bq = B === 1 ? '' : `${B} · `, l2 = (a: number) => `B = ${suma([[-B, 'q^{2}'], [a, 'q'], [-Fi, '']])}`, l3 = (a: number) => `B′ = ${suma([[-2 * B, 'q'], [a, '']])} = 0`;
  const cal = (a: number) => { const u = a / (2 * B); return [l3(a), `q = ${n(u)}`, `p = ${A} − ${bq}${n(u)} = ${n(A - B * u)}`]; };
  return { texto: true, enunciado: `Demanda **p = ${suma([[A, ''], [-B, 'q']])}** y coste **c = ${C}q + ${Fi}**.`, pide: 'q y p para el beneficio máximo', lineas: [`B = p · q − c = (${suma([[A, ''], [-B, 'q']])})q − (${C}q + ${Fi})`, l2(A - C), ...cal(A - C)],
    fallos: [{ en: 1, lineas: [`B = ${suma([[-B, 'q^{2}'], [A + C, 'q'], [-Fi, '']])}`, ...cal(A + C)], porque: `El menos cambia el signo de ${C}q: ${A}q − ${C}q = ${A - C}q.` }, { en: 3, lineas: [`q = ${n((A - C) / B)}`, `p = ${A} − ${bq}${n((A - C) / B)} = ${n(A - (A - C))}`], porque: `Se divide entre ${2 * B}, no entre ${B}.` }, { en: 4, lineas: [`p = ${q}`], porque: `${q} es la cantidad. El precio sale de la demanda: ${A} − ${bq}${q} = ${p}.` }] };
};
const extremos = (r: Rng): Resuelto => {
  const p = int(r, -3, 2), q = p + 2 * int(r, 1, 3), m = (p + q) / 2, c = nz(r, -5, 6); if (m === 0 || p * q === 0) return extremos(r);
  const tipo = (a: string, b: string) => `x = ${n(p)} es un ${a} y x = ${n(q)} es un ${b}`, v = `f″(${n(p)}) = ${n(6 * (p - m))} y f″(${n(q)}) = ${n(6 * (q - m))}`, f2 = `f″(x) = ${poly([[6, 1], [-6 * m, 0]])}`, d2 = 9 * m * m - 9 * p * q - 3 * c; // f′ with the constant kept: no exact roots, so the wrong version stops at D
  return { enunciado: `f(x) = ${poly([[1, 3], [-3 * m, 2], [3 * p * q, 1], [c, 0]])}`, pide: 'Halla y clasifica los extremos relativos', lineas: [`f′(x) = ${poly([[3, 2], [-6 * m, 1], [3 * p * q, 0]])}`, `f′(x) = 0 en ${dos(n(p), n(q))}`, f2, v, tipo('máximo', 'mínimo')],
    fallos: [{ en: 4, lineas: [tipo('mínimo', 'máximo')], porque: 'f″ negativa es un máximo y f″ positiva es un mínimo.' }, { en: 0, lineas: [`f′(x) = ${poly([[3, 2], [-6 * m, 1], [3 * p * q, 0]])} ${mas(c)}`, `f′(x) = ${poly([[3, 2], [-6 * m, 1], [3 * p * q + c, 0]])}`, `D = ${n(36 * m * m)} ${mas(-12 * (3 * p * q + c))} = ${n(4 * d2)}`], porque: `La derivada de la constante ${n(c)} es 0.` }, { en: 2, lineas: [`f″(x) = ${poly([[6, 1], [-6 * m, 0], [3 * p * q, 0]])}`], porque: `${n(3 * p * q)} es una constante: al derivar otra vez desaparece.` }] };
};
const ingreso = (r: Rng): Resuelto => {
  const B = pick(r, [2, 4, 5]), q = 10 * int(r, 1, 6), A = 2 * B * q, l4 = (u: number) => `Ingreso: (${A} − ${B} · ${u}) · ${u} = ${(A - B * u) * u}`;
  return { texto: true, enunciado: `La demanda es **p = ${A} − ${B}q**.`, pide: 'Halla el ingreso máximo', lineas: [`I = p · q = ${A}q − ${B}q^{2}`, `I′ = ${A} − ${2 * B}q`, `I′ = 0 en q = ${q}`, l4(q)],
    fallos: [{ en: 1, lineas: [`I′ = ${A} − ${B}q`, `I′ = 0 en q = ${2 * q}`, l4(2 * q)], porque: `La derivada de ${B}q² es ${2 * B}q.` }, { en: 0, lineas: [`I = p = ${A} − ${B}q`, `I′ = −${B}`, 'I′ = 0 no tiene solución'], porque: 'El ingreso es p por q, no el precio.' }] };
};

// ── Tema 6 ──────────────────────────────────────────────────────────────────────────
const definida = (r: Rng): Resuelto => {
  const a = int(r, 1, 2), b = a + int(r, 1, 3), m = int(r, 1, 4), c = int(r, 2, 8), P = (x: number) => m * x * x + c * x, f = `${2 * m}x + ${c}`, fin = (u: number, v: number) => `${n(u)} − ${par(v)} = ${n(u - v)}`;
  return { enunciado: `∫_{${a}}^{${b}} (${f}) dx`, pide: 'Calcula', lineas: [`F(x) = ${poly([[m, 2], [c, 1]])}`, `F(${b}) = ${P(b)}`, `F(${a}) = ${P(a)}`, fin(P(b), P(a))],
    fallos: [{ en: 3, lineas: [`${P(b)} + ${P(a)} = ${P(b) + P(a)}`], porque: 'Es F(b) − F(a): los dos valores se restan.' }, { en: 0, lineas: [`F(x) = ${poly([[2 * m, 2], [c, 1]])}`, `F(${b}) = ${2 * m * b * b + c * b}`, `F(${a}) = ${2 * m * a * a + c * a}`, fin(2 * m * b * b + c * b, 2 * m * a * a + c * a)], porque: `Falta dividir entre el exponente nuevo: ${2 * m} : 2 = ${m}.` }, { en: 0, lineas: [`F(x) = ${poly([[m, 2], [c, 0]])}`, `F(${b}) = ${m * b * b + c}`, `F(${a}) = ${m * a * a + c}`, fin(m * b * b + c, m * a * a + c)], porque: `La integral de ${c} es ${c}x.` }] };
};
const area = (r: Rng): Resuelto => {
  const h = int(r, 1, 4), k = 2 * h, v = [h * k * k, k ** 3];
  return { enunciado: `y = x^{2} − ${k}x`, pide: 'Área entre la curva y el eje x', lineas: [`x(x − ${k}) = 0: cortes en 0 y ${k}`, `F(x) = [[x^{3}//3]] − ${mono(h, 2)}`, `F(${k}) − F(0) = ${fr(v[1] - 3 * v[0], 3)}`, `La curva está debajo del eje: el área es ${fr(3 * v[0] - v[1], 3)}`],
    fallos: [{ en: 3, lineas: [`El área es ${fr(v[1] - 3 * v[0], 3)}`], porque: 'Un área nunca es negativa: toma el valor absoluto.' }, { en: 1, lineas: [`F(x) = 2x − ${k}`, `F(${k}) − F(0) = ${2 * k}`, `El área es ${2 * k}`], porque: 'Eso es derivar. Para integrar se suma 1 al exponente.' }] };
};
const coste = (r: Rng): Resuelto => {
  const a = int(r, 1, 4), b = int(r, 2, 15), Fi = 50 * int(r, 2, 12), q = 10 * int(r, 1, 4), T = a * q * q + b * q, c = poly([[a, 2], [b, 1]], 'q');
  return { texto: true, enunciado: `Coste marginal **c′(q) = ${2 * a}q + ${b}** y coste fijo **${Fi} €**.`, pide: `Coste de producir ${q} unidades`, lineas: [`c(q) = ${c} + C`, `C = c(0) = ${Fi}`, `c(q) = ${c} + ${Fi}`, `c(${q}) = ${a * q * q} + ${b * q} + ${Fi} = ${T + Fi} €`],
    fallos: [{ en: 1, lineas: ['C = 0', `c(q) = ${c}`, `c(${q}) = ${a * q * q} + ${b * q} = ${T} €`], porque: 'La constante es el coste fijo, lo que cuesta producir 0 unidades.' }, { en: 0, lineas: [`c(q) = ${poly([[2 * a, 2], [b, 1]], 'q')} + C`, `C = c(0) = ${Fi}`, `c(q) = ${poly([[2 * a, 2], [b, 1]], 'q')} + ${Fi}`, `c(${q}) = ${2 * a * q * q} + ${b * q} + ${Fi} = ${2 * a * q * q + b * q + Fi} €`], porque: `Falta dividir entre el exponente nuevo: ${2 * a} : 2 = ${a}.` }] };
};
const excedente = (r: Rng): Resuelto => {
  const q = 2 * int(r, 2, 8), B = int(r, 1, 3), D = pick(r, [1, 2, 3].filter((v) => v !== B)), C = 5 * int(r, 1, 5), A = C + (B + D) * q, p = A - B * q, EC = (B * q * q) / 2, d = suma([[A, ''], [-B, 'q']]), o = suma([[C, ''], [D, 'q']]);
  return { texto: true, enunciado: `Demanda **p = ${d}** y oferta **p = ${o}**.`, pide: 'Excedente de los consumidores', lineas: [`${d} = ${o}, así que q₀ = ${q}`, `p₀ = ${A} − ${B * q} = ${p}`, `EC = ∫_{0}^{${q}} (${d} − ${p}) dq = ∫_{0}^{${q}} (${suma([[B * q, ''], [-B, 'q']])}) dq`, `EC = ${B * q * q} − ${EC} = ${EC} €`],
    fallos: [{ en: 2, lineas: [`EC = ∫_{0}^{${q}} (${d}) dq`, `EC = ${A * q} − ${EC} = ${A * q - EC} €`], porque: 'Falta restar p₀: el excedente es lo que queda por encima del precio.' }, { en: 2, lineas: [`EC = ∫_{0}^{${q}} (${p} − (${o})) dq = ∫_{0}^{${q}} (${suma([[D * q, ''], [-D, 'q']])}) dq`, `EC = ${D * q * q} − ${(D * q * q) / 2} = ${(D * q * q) / 2} €`], porque: 'Eso es p₀ − oferta, el excedente de los productores.' }] };
};

// ── Tema 7 ──────────────────────────────────────────────────────────────────────────
const parcial = (r: Rng): Resuelto => {
  const a = int(r, 2, 5), m = int(r, 2, 4), b = int(r, 2, 6), c = int(r, 2, 9), T1 = [a * m, `${pot('x', m - 1)}y^{2}`] as [number, string];
  const l = (x: number, y: number): string[] => [`En (${x}, ${y}): ${suma([[a * m * x ** (m - 1) * y * y, ''], [b * y, '']])} = ${a * m * x ** (m - 1) * y * y + b * y}`];
  return { enunciado: `f(x, y) = ${suma([[a, `${pot('x', m)}y^{2}`], [b, 'xy'], [c, 'y']])}`, pide: 'Halla f_{x} en (1, 3)', lineas: [`${a}${pot('x', m)}y^{2} pasa a ${suma([T1])}`, `${b}xy pasa a ${b}y`, `${c}y no lleva x: pasa a 0`, `f_{x} = ${suma([T1, [b, 'y']])}`, ...l(1, 3)],
    fallos: [{ en: 2, lineas: [`${c}y pasa a ${c}`, `f_{x} = ${suma([T1, [b, 'y'], [c, '']])}`, `En (1, 3): ${a * m * 9} + ${b * 3} + ${c} = ${a * m * 9 + b * 3 + c}`], porque: 'Al derivar respecto de x, la y es un número: la derivada de un término sin x es 0.' }, { en: 0, lineas: [`${a}${pot('x', m)}y^{2} pasa a ${2 * a * m}${pot('x', m - 1)}y`, `${b}xy pasa a ${b}y`, `${c}y no lleva x: pasa a 0`, `f_{x} = ${suma([[2 * a * m, `${pot('x', m - 1)}y`], [b, 'y']])}`, `En (1, 3): ${2 * a * m * 3} + ${b * 3} = ${2 * a * m * 3 + b * 3}`], porque: 'Solo se deriva la x. La y² se queda como está.' }] };
};
const hessiana = (r: Rng): Resuelto => {
  let A = 0, C = 0, B = 0; while (A * C - B * B <= 0 || B === 0) { A = nz(r, -8, 8); C = nz(r, -8, 8); B = nz(r, -4, 4); }
  const D = A * C - B * B, t = (min: boolean) => `Es un ${min ? 'mínimo' : 'máximo'} relativo`, sg = `f_{xx} = ${n(A)} ${A > 0 ? '> 0' : '< 0'}`;
  return { enunciado: `f_{xx} = ${n(A)}, f_{yy} = ${n(C)}, f_{xy} = ${n(B)}`, pide: 'Clasifica el punto crítico', lineas: ['D = f_{xx} · f_{yy} − (f_{xy})^{2}', `D = ${n(A * C)} − ${B * B} = ${D}`, 'D > 0: es un extremo. Mira f_{xx}', sg, t(A > 0)],
    fallos: [{ en: 4, lineas: [t(A < 0)], porque: `f_{xx} ${A > 0 ? '> 0: la superficie se abre hacia arriba, mínimo' : '< 0: la superficie se abre hacia abajo, máximo'}.` }, { en: 1, lineas: [`D = ${n(A * C)} + ${B * B} = ${n(A * C + B * B)}`, 'D > 0: es un extremo. Mira f_{xx}', sg, t(A > 0)], porque: 'En la fórmula, (f_{xy})² va restando.' }, { en: 2, lineas: ['D > 0: es un punto silla'], porque: 'El punto silla es con D < 0.' }] };
};
const lagrange = (r: Rng): Resuelto => {
  const a = int(r, 2, 6); let b = int(r, 2, 6); while (b === a) b = int(r, 2, 6);
  const l = int(r, 2, 7), T = 2 * a * b * l, P = (x: number, y: number) => `x = ${n(x)}, y = ${n(y)}`;
  return { texto: true, enunciado: `Maximiza **U = xy** con **${a}x + ${b}y = ${T}**.`, pide: 'Usa Lagrange', lineas: [`y = ${a}λ y x = ${b}λ`, `${a} · ${b}λ + ${b} · ${a}λ = ${T}`, `${2 * a * b}λ = ${T}, así que λ = ${l}`, P(b * l, a * l)],
    fallos: [{ en: 3, lineas: [P(a * l, b * l)], porque: `x = ${b}λ e y = ${a}λ: están intercambiadas.` }, { en: 2, lineas: [`${a * b}λ = ${T}, así que λ = ${2 * l}`, P(2 * b * l, 2 * a * l)], porque: `Son dos sumandos de ${a * b}λ: en total ${2 * a * b}λ.` }] };
};

// ── Tema 8 ──────────────────────────────────────────────────────────────────────────
const determinante = (r: Rng): Resuelto => {
  const [a, b, c, d] = [nz(r, 2, 7), nz(r, -6, 6), nz(r, -6, 6), nz(r, -6, 7)], D = a * d - b * c;
  return { enunciado: `det ${mat([[a, b], [c, d]])}`, pide: 'Calcula', lineas: [`Diagonal principal: ${par(a)} · ${par(d)} = ${n(a * d)}`, `La otra diagonal: ${par(b)} · ${par(c)} = ${n(b * c)}`, `det = ${n(a * d)} − ${par(b * c)} = ${n(D)}`],
    fallos: [{ en: 2, lineas: [`det = ${n(a * d)} + ${par(b * c)} = ${n(a * d + b * c)}`], porque: 'La segunda diagonal se resta.' }, { en: 1, lineas: [`La otra diagonal: ${par(b)} · ${par(c)} = ${n(-b * c)}`, `det = ${n(a * d)} − ${par(-b * c)} = ${n(a * d + b * c)}`], porque: `${par(b)} · ${par(c)} es ${n(b * c)}: ${b < 0 === c < 0 ? 'signos iguales dan +' : 'signos distintos dan −'}.` }] };
};
const cramer = (r: Rng): Resuelto => {
  let [a, b, c, d, D] = [0, 0, 0, 0, 0]; while (D === 0 || Math.abs(D) > 9 || Math.abs(D) === 1) { [a, b, c, d] = [nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5), nz(r, -4, 5)]; D = a * d - b * c; }
  const x = pick(r, [-4, -3, -2, 2, 3, 4, 5]), y = nz(r, -4, 5), e = a * x + b * y, f = c * x + d * y, L = (u: number, v: number, w: number) => `${suma([[u, 'x'], [v, 'y']])} = ${n(w)}`, l2 = (M: number[][], v: number) => `det(A_{x}) = det ${mat(M)} = ${n(v)}`, l3 = (v: number) => `x = [[det(A_{x})//det(A)]] = ${fr(v, D)}`, mal = a * f - e * c; if (mal === D * x) return cramer(r);
  return { enunciado: `${L(a, b, e)}\n${L(c, d, f)}`, pide: 'Halla x por Cramer', lineas: [`det(A) = det ${mat([[a, b], [c, d]])} = ${n(D)}`, 'Cambia la primera columna de A por los términos independientes', l2([[e, b], [f, d]], D * x), l3(D * x)],
    fallos: [{ en: 1, lineas: ['Cambia la segunda columna de A por los términos independientes', l2([[a, e], [c, f]], mal), l3(mal)], porque: 'Para x se cambia la columna de x, que es la primera.' }, { en: 3, lineas: [`x = [[det(A)//det(A_{x})]] = ${fr(D, D * x)}`], porque: 'El determinante del sistema, det(A), va abajo.' }] };
};
const inversa = (r: Rng): Resuelto => {
  let [a, b, c, d] = [0, 0, 0, 0]; while (Math.abs(a * d - b * c) !== 1 || a === d) [a, b, c, d] = [nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7), nz(r, -5, 7)];
  const D = a * d - b * c, k = (M: number[][]) => M.map((f) => f.map((v) => v * D || 0)), A1 = [[d, b], [c, a]], A2 = [[d, -b], [-c, a]];
  return { enunciado: `A = ${mat([[a, b], [c, d]])}`, pide: 'Halla la inversa', lineas: [`det(A) = ${n(a * d)} − ${par(b * c)} = ${n(D)}`, `Intercambia la diagonal principal: ${mat(A1)}`, `Cambia el signo de la otra: ${mat(A2)}`, `Divide entre ${n(D)}: A^{−1} = ${mat(k(A2))}`],
    fallos: [{ en: 2, lineas: [`Cambia el signo de la principal: ${mat([[-d, b], [c, -a]])}`, `Divide entre ${n(D)}: A^{−1} = ${mat(k([[-d, b], [c, -a]]))}`], porque: 'La principal se intercambia. El signo se cambia en la otra diagonal.' }, ...(D === -1 ? [{ en: 3, lineas: [`A^{−1} = ${mat(A2)}`], porque: 'Falta dividir entre det(A) = −1: cambian todos los signos.' }] : (a * d + b * c === 0 ? [] : [{ en: 0, lineas: [`det(A) = ${n(a * d)} + ${par(b * c)} = ${n(a * d + b * c)}`, `Intercambia la diagonal principal: ${mat(A1)}`, `Cambia el signo de la otra: ${mat(A2)}`, `Divide entre ${n(a * d + b * c)}`], porque: 'El determinante es ad − bc.' }]))] };
};

export const resueltos: TipoResuelto[] = [
  { id: 'cuadratica', tema: 1, antes: true, gen: cuadratica }, { id: 'factor-x', tema: 1, antes: true, gen: factorX }, { id: 'desigualdad', tema: 1, gen: desigualdad }, { id: 'sumatoria', tema: 1, antes: [[], [0], [0], [1, 2]], gen: sumatoria }, { id: 'empresa', tema: 1, antes: true, gen: empresa }, { id: 'algebraica', tema: 1, gen: algebraica },
  { id: 'simetria', tema: 2, antes: [[], [], [0, 1], [2]], gen: simetria }, { id: 'dominio', tema: 2, antes: true, gen: dominio }, { id: 'cortes', tema: 2, antes: true, gen: cortes },
  { id: 'cero', tema: 3, antes: true, gen: cero }, { id: 'grado', tema: 3, antes: true, gen: grado }, { id: 'continuidad', tema: 3, antes: [[], [], [1], [0, 2]], gen: continuidad }, { id: 'constante', tema: 3, antes: [[], [], [0, 1], [2]], gen: constante },
  { id: 'cadena', tema: 4, antes: true, gen: cadena }, { id: 'producto', tema: 4, antes: true, gen: producto }, { id: 'cociente', tema: 4, antes: true, gen: cociente }, { id: 'negativa', tema: 4, antes: true, gen: negativa }, { id: 'tangente', tema: 4, antes: [[], [], [1], [0, 2], [3]], gen: tangente },
  { id: 'monopolista', tema: 5, antes: true, gen: monopolista }, { id: 'extremos', tema: 5, antes: [[], [0], [0], [1, 2], [3]], gen: extremos }, { id: 'ingreso', tema: 5, antes: true, gen: ingreso },
  { id: 'definida', tema: 6, antes: [[], [0], [0], [1, 2]], gen: definida }, { id: 'area', tema: 6, antes: [[], [], [0, 1], [2]], gen: area }, { id: 'coste', tema: 6, antes: true, gen: coste }, { id: 'excedente', tema: 6, antes: true, gen: excedente },
  { id: 'parcial', tema: 7, antes: [[], [], [], [0, 1, 2], [3]], gen: parcial }, { id: 'hessiana', tema: 7, antes: true, gen: hessiana }, { id: 'lagrange', tema: 7, antes: true, gen: lagrange },
  { id: 'determinante', tema: 8, gen: determinante }, { id: 'cramer', tema: 8, antes: [[], [], [1], [0, 2]], gen: cramer }, { id: 'inversa', tema: 8, antes: [[], [], [1], [0, 2]], gen: inversa },
];

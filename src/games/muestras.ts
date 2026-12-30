// What the cards of /juegos/ show. Only that page uses it, when it is built.
import type { Tipo } from './examprep/catalogo';

/** A question of each game, as short as it can be, in the markup of examprep/Mates.tsx. */
export const muestras: Record<string, string> = {
  signos: '6 − 4(x − 2)',
  fracciones: '[[1//4]] − [[1//6]]',
  potencias: '(2x^{4})^{2}',
  factorizar: 'x^{2} + 5x + 6',
  ecuaciones: 'x^{2} − 9x + 18 = 0',
  desigualdades: '3 − 5x ≥ −22',
  sumatorias: '§k = 1;6§ (3k − 2)',
  beneficio: '8q > 4q + 900',
  dominio: 'f(x) = √(x + 3)',
  simetria: 'f(x) = x^{3} − x',
  cortes: 'y = x^{2} + 3x − 10',
  ceros: 'lím_{x→2} [[x^{2} − 4//x − 2]]',
  infinito: 'lím_{x→+∞} [[9x − 2//7x − 1]]',
  continuidad: '2x + k si x < 1\n3x − 3 si x ≥ 1',
  potencia: 'f(x) = [[5//x^{3}]]',
  reglas: 'f(x) = (x^{2} − 5)^{4}',
  tangente: 'y = x^{2} + 1\nen x = 2',
  marginal: 'c(q) = 3q^{2} + 4q',
  estudio: 'f(x) = x^{3} − 3x',
  monopolista: 'p = 110 − 2q\nc = 30q + 50',
  primitivas: '∫ (6x^{2} + 4) dx',
  sustitucion: '∫ x(x^{2} + 4)^{3} dx',
  definida: '∫_{1}^{4} (2x − 3) dx',
  coste: 'c′(q) = 6q + 8',
  excedentes: 'p = 45 − q\np = 5 + q',
  parciales: 'z = x^{3}y^{2} + 5y',
  hessiana: 'f_{xx}·f_{yy} − (f_{xy})^{2}',
  lagrange: 'U = xy\n5x + 2y = 80',
  determinante: 'det ‖2,6;1,5‖',
  cramer: 'x + y = 6\n2x + y = 11',
  inversa: '‖2,1;5,3‖^{−1}',
};

/** Icons of the games that take a whole tema: lines on a 32 × 32 square. */
export const iconos: Record<Tipo, string> = {
  quiz: 'M11 11.5a5 5 0 1 1 7.4 4.4c-1.6.9-2.4 2-2.4 3.6v.5M16 25v.1',
  paso: 'M4 27h6v-6h6v-6h6V9h6',
  error: 'M5 8h22M5 16h9M5 24h22M20 12.5l7 7M27 12.5l-7 7',
  orden: 'M15 8h13M15 16h13M15 24h13M7 6v20M3.5 9.5 7 6l3.5 3.5M3.5 22.5 7 26l3.5-3.5',
  parejas: 'M3 10h9v12H3zM20 10h9v12h-9zM12 16h8',
  crono: 'M16 9a9.5 9.5 0 1 0 .01 0M16 13v5.5l3.5 2M12.5 4h7M16 4v5',
  cartas: 'M11 10h16v18H11zM11 22H5V4h16v6',
};

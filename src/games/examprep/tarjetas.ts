// Formula cards: the question on the front, the formula on the back. They cover the "Fórmulas de memoria" list of each
// tema (src/data/examprep.ts), which is what the exam asks for without notes.
export type Carta = { tema: number; frente: string; dorso: string };
const T = (tema: number, cs: [string, string][]): Carta[] => cs.map(([frente, dorso]) => ({ tema, frente, dorso }));

export const cartas: Carta[] = [
  ...T(1, [
    ['(a + b)^{2}', 'a^{2} + 2ab + b^{2}'], ['(a − b)^{2}', 'a^{2} − 2ab + b^{2}'], ['a^{2} − b^{2}', '(a + b)(a − b)'],
    ['Soluciones de ax^{2} + bx + c = 0', 'x = [[−b ± √(b^{2} − 4ac)//2a]]'], ['D = b^{2} − 4ac. ¿Cuántas soluciones hay?', 'D > 0: dos\nD = 0: una doble\nD < 0: ninguna real'],
    ['a^{m} · a^{n}', 'a^{m + n}'], ['[[a^{m}//a^{n}]]', 'a^{m − n}'], ['(a^{m})^{n}', 'a^{mn}'], ['a^{−n}', '[[1//a^{n}]]'], ['√(x) como potencia', 'x^{1/2}'],
    ['[[a//b]] + [[c//d]]', '[[ad + bc//bd]]'], ['[[a//b]] : [[c//d]]', '[[ad//bc]]'],
    ['§k = 1;n§ c, con c constante', 'n · c'], ['§k = 1;n§ k', '[[n(n + 1)//2]]'], ['§k = 1;n§ k^{2}', '[[n(n + 1)(2n + 1)//6]]'], ['¿Cuántos términos hay de k = m a n?', 'n − m + 1'],
    ['|x| < d', '−d < x < d'], ['|x| > d', 'x < −d o bien x > d'], ['Al dividir una desigualdad entre un negativo', 'El signo se gira'], ['Beneficio B(q)', 'p · q − (coste variable · q + coste fijo)'],
  ]),
  ...T(2, [
    ['f es par si', 'f(−x) = f(x)\nSimetría con el eje y'], ['f es impar si', 'f(−x) = −f(x)\nSimetría con el origen'], ['Cortes con el eje x', 'Resuelve f(x) = 0'], ['Corte con el eje y', 'Calcula f(0)'],
    ['Dominio de un cociente', 'Todos los números menos los que hacen 0 el denominador'], ['Dominio de una raíz cuadrada', 'Lo de dentro ≥ 0'], ['(f∘g)(x)', 'f(g(x))'], ['Si f(a) = b, ¿cuánto es f^{−1}(b)?', 'a'],
  ]),
  ...T(3, [
    ['¿Cuándo existe lím_{x→a} f(x)?', 'Cuando los dos límites laterales existen y coinciden'], ['Límite de un polinomio en a', 'f(a): sustituye'], ['Sale [[0//0]]', 'Factoriza, cancela y sustituye otra vez'],
    ['x → ∞, mismo grado arriba y abajo', 'Cociente de los coeficientes principales'], ['x → ∞, más grado abajo', '0'], ['x → ∞, más grado arriba', '+∞ o −∞'], ['lím_{x→∞} [[1//x^{p}]], con p > 0', '0'],
    ['Un número distinto de 0 entre algo que tiende a 0', '±∞\nHay asíntota vertical'], ['f es continua en a si', 'Existe f(a), existe el límite y son iguales'],
    ['Existe el límite, pero no coincide con f(a)', 'Discontinuidad evitable'], ['Los laterales son dos números distintos', 'Discontinuidad de salto'], ['Un lateral da ±∞', 'Discontinuidad infinita'],
  ]),
  ...T(4, [
    ['Definición de f′(x)', 'lím_{h→0} [[f(x + h) − f(x)//h]]'], ['(x^{n})′', 'n · x^{n − 1}'], ['([[1//x]])′', '−[[1//x^{2}]]'], ['(√(x))′', '[[1//2√(x)]]'], ['(e^{x})′', 'e^{x}'], ['(ln x)′', '[[1//x]]'],
    ['(u · v)′', 'u′ · v + u · v′'], ['([[u//v]])′', '[[u′ · v − u · v′//v^{2}]]'], ['(u^{n})′', 'n · u^{n − 1} · u′'],
    ['Recta tangente en x = a', 'y − f(a) = f′(a)(x − a)'], ['Coste marginal', 'c′(q)'], ['Ingreso marginal', 'I′(q), con I = p · q'], ['Te dan el coste medio. ¿Y el total?', 'c(q) = coste medio · q'], ['Razón de cambio relativa', '[[f′(x)//f(x)]]'],
  ]),
  ...T(5, [
    ['f′ > 0', 'f crece'], ['f′ < 0', 'f decrece'], ['f″ > 0', 'Cóncava hacia arriba'], ['f″ < 0', 'Cóncava hacia abajo'], ['Valor crítico', 'f′(a) = 0 o f′(a) no existe'],
    ['f′(a) = 0 y f″(a) < 0', 'Máximo relativo'], ['f′(a) = 0 y f″(a) > 0', 'Mínimo relativo'], ['f′(a) = 0 y f″(a) = 0', 'No decide: mira el signo de f′'], ['Punto de inflexión', 'f″(a) = 0 y f″ cambia de signo'],
    ['Ingreso I(q)', 'p · q'], ['Beneficio máximo', 'B′(q) = 0, es decir, I′(q) = C′(q)\nCon B″ < 0'], ['Extremos absolutos en [a, b]', 'Compara f en los valores críticos, f(a) y f(b)'],
  ]),
  ...T(6, [
    ['∫ x^{n} dx, con n ≠ −1', '[[x^{n + 1}//n + 1]] + C'], ['∫ [[1//x]] dx', 'ln|x| + C'], ['∫ e^{x} dx', 'e^{x} + C'], ['∫ u^{n} · u′ dx', '[[u^{n + 1}//n + 1]] + C'], ['∫ [[u′//u]] dx', 'ln|u| + C'], ['∫ k · f(x) dx', 'k · ∫ f(x) dx'],
    ['∫_{a}^{b} f(x) dx', 'F(b) − F(a)'], ['∫_{b}^{a} f(x) dx', '−∫_{a}^{b} f(x) dx'], ['Área entre dos curvas', '∫_{a}^{b} (arriba − abajo) dx'],
    ['Coste total a partir del marginal', 'c(q) = ∫ c′(q) dq\nLa C es el coste fijo'], ['Demanda a partir del ingreso', 'p = [[I(q)//q]]'], ['Equilibrio de mercado', 'Demanda = oferta'],
    ['Excedente de los consumidores', '∫_{0}^{q₀} (demanda − p₀) dq'], ['Excedente de los productores', '∫_{0}^{q₀} (p₀ − oferta) dq'],
  ]),
  ...T(7, [
    ['Para calcular f_{x}', 'La y se trata como un número'], ['Punto crítico de f(x, y)', 'f_{x} = 0 y f_{y} = 0 a la vez'], ['D (Hessiana)', 'f_{xx} · f_{yy} − (f_{xy})^{2}'],
    ['D > 0 y f_{xx} > 0', 'Mínimo relativo'], ['D > 0 y f_{xx} < 0', 'Máximo relativo'], ['D < 0', 'Punto silla'], ['D = 0', 'La prueba no decide'],
    ['Función de Lagrange', 'L = f(x, y) − λ[g(x, y) − c]'], ['Condiciones de Lagrange', 'f_{x} = λg_{x}\nf_{y} = λg_{y}\ng(x, y) = c'],
  ]),
  ...T(8, [
    ['det ‖a,b;c,d‖', 'ad − bc'], ['det ‖a,b,c;d,e,f;g,h,i‖', 'aei + bfg + cdh − ceg − bdi − afh'], ['Inversa de ‖a,b;c,d‖', '[[1//ad − bc]] ‖d,−b;−c,a‖'], ['Cramer: x_{i}', '[[det(A_{i})//det(A)]]'], ['¿Qué es A_{i}?', 'A con la columna i cambiada por los términos independientes'],
    ['A · A^{−1}', 'I, la identidad'], ['Sistema Ax = b con la inversa', 'x = A^{−1} · b'], ['det(A) = 0', 'No hay inversa y Cramer no sirve'], ['Gauss: sale una fila 0 = 5', 'No hay solución'], ['Gauss: sale una fila 0 = 0 y ninguna contradictoria', 'Infinitas soluciones, si quedan menos ecuaciones que incógnitas'],
  ]),
];
export const mazo = (t: number) => cartas.filter((c) => c.tema === t);
/** Cards in the deck that mixes the temas. */
export const MEZCLA_CARTAS = 16;

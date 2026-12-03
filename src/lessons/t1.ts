import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t1: Leccion[] = [
  {
    tema: 1, slug: 'repaso-algebra', sesion: 1, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '0.1–0.8',
    titulo: 'Repaso de álgebra',
    subtitulo: 'Números reales, exponentes, factorización, fracciones y ecuaciones: las herramientas que sostienen todo el curso.',
    libroBase: `${HAE} Capítulo 0, secciones 0.1–0.8, pp. 1–46.`,
    objetivos: ['Clasificar números en ℕ, ℤ, ℚ y ℝ.', 'Aplicar las leyes de los exponentes y simplificar radicales.', 'Factorizar: factor común, diferencia de cuadrados y trinomios.', 'Simplificar fracciones algebraicas indicando las restricciones.', 'Resolver ecuaciones lineales, también con fracciones.', 'Resolver ecuaciones cuadráticas por factorización y con la fórmula general.'],
    paraEmpezar: '¿Por qué (−2)² no es lo mismo que −2²?',
    introduccion: 'El Tema 1 del profesor es una **actividad evaluable en parejas**: resolver a mano los ejercicios impares 1, 3, 5, 7 y 9 de cada sección 0.1–0.8 y 1.1–1.5 del libro. Esta lección propuesta explica el álgebra que necesitas para hacerla bien y para el resto del curso. No contiene soluciones de la actividad.',
    pregunta: '¿Qué reglas del álgebra usaremos constantemente, y dónde se suelen cometer los errores?',
    bloques: [
      {
        titulo: 'Exponentes y radicales', promesa: 'Las leyes que convierten raíces en potencias.',
        items: [
          { k: 'caja', etiqueta: 'Propiedad', titulo: 'Leyes de los exponentes', t: ['$a^m a^n = a^{m+n}$ · $\\dfrac{a^m}{a^n} = a^{m-n}$ · $(a^m)^n = a^{mn}$', '$a^{-n} = \\dfrac{1}{a^n}$ · $a^{1/n} = \\sqrt[n]{a}$ · $a^{m/n} = \\sqrt[n]{a^m}$'] },
          { k: 'viz', id: 'leyes-exponentes' },
          { k: 'ejemplo', desde: 'E1.1', titulo: 'Simplificar con exponentes negativos', economica: false },
          { k: 'ejemplo', desde: 'E1.2', titulo: 'Simplificar radicales', economica: false },
          { k: 'adv', t: '$(-2)^2 = 4$, pero $-2^2 = -4$: el exponente afecta solo a lo que tiene inmediatamente debajo.' },
        ],
      },
      {
        titulo: 'Factorización y fracciones', promesa: 'Factorizar es encontrar el rectángulo.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Orden para factorizar', t: ['1. Factor común.', '2. Diferencia de cuadrados: $a^2 - b^2 = (a - b)(a + b)$.', '3. Trinomio $x^2 + bx + c = (x + m)(x + n)$ con $mn = c$ y $m + n = b$ (método «× a c, + a b» para $ax^2 + bx + c$).'] },
          { k: 'viz', id: 'factorizar-area' },
          { k: 'ejemplo', desde: 'E1.3', titulo: 'Factorizar completamente', economica: false },
          { k: 'ejemplo', desde: 'E1.4', titulo: 'Simplificar una fracción algebraica', economica: false },
          { k: 'adv', t: 'Solo se simplifican **factores**, nunca sumandos: $\\dfrac{x + 4}{8} \\neq \\dfrac{x + 1}{2}$.' },
        ],
      },
      {
        titulo: 'Ecuaciones', promesa: 'Lo que haces a un lado, lo haces al otro.',
        items: [
          { k: 'ejemplo', desde: 'E1.5', titulo: 'Ecuación lineal con fracciones', economica: false, otrasVias: [{ titulo: 'Multiplicación cruzada', pasos: [{ expr: '$\\dfrac{x + 1}{3} - \\dfrac{x - 2}{4} = 2 \\Rightarrow \\dfrac{4(x + 1) - 3(x - 2)}{12} = 2$' }, { expr: '$x + 10 = 24 \\Rightarrow x = 14$ ✓' }] }] },
          { k: 'viz', id: 'cuadratica-discriminante' },
          { k: 'ejemplo', desde: 'E1.6', titulo: 'Ecuación cuadrática por dos vías', economica: false },
          { k: 'casio', ruta: 'MENU → Ecuación → Polinómica → grado 2: introduce a, b, c y comprueba las raíces.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Simplifica $(2x^2y)^3$.', correccion: '$8x^6y^3$.' },
      { enunciado: '2. Factoriza $x^2 - 7x + 12$.', correccion: 'Dos números con producto 12 y suma −7: −3 y −4. $(x - 3)(x - 4)$.' },
      { enunciado: '3. Resuelve $\\dfrac{2x}{3} + 1 = x - 2$.', correccion: 'Multiplica por 3: $2x + 3 = 3x - 6 \\Rightarrow x = 9$.' },
    ],
    consolidacion: { repaso: ['Comprueba la actividad: ejercicios **1, 3, 5, 7 y 9** de cada sección (65 en total), a mano, con el procedimiento visible.', 'Un único PDF con portada y los dos nombres, subido a Blackboard antes del primer parcial.'], debate: ['¿Qué sección del capítulo 0 os ha costado más y por qué?'] },
    mapa: [{ concepto: 'Producto de potencias', formula: '$a^m a^n = a^{m+n}$' }, { concepto: 'Exponente negativo', formula: '$a^{-n} = 1/a^n$' }, { concepto: 'Raíz', formula: '$a^{1/n} = \\sqrt[n]{a}$' }, { concepto: 'Diferencia de cuadrados', formula: '$a^2 - b^2 = (a-b)(a+b)$' }, { concepto: 'Fórmula cuadrática', formula: '$x = \\dfrac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}$' }],
    caso: { empresa: 'Glovo', titulo: '¿Cuántos pedidos para cubrir costes?', modelo: 'Margen de 2.50 € por pedido y 15 000 € de costes fijos al mes en una ciudad.', decision: 'Punto muerto: $2.5q = 15\\,000 \\Rightarrow q = 6000$ pedidos al mes.', pregunta: 'Si el margen baja a 2 €, ¿cuántos pedidos más hacen falta?' },
    aplicacion: [{ pregunta: '¿Para qué sirve el álgebra en la gestión?', respuesta: 'Para despejar la incógnita que importa (precio, cantidad, plazo) de cualquier modelo.' }],
    curiosidad: { titulo: 'El cero que llegó tarde', t: 'El cero como número lo trató Brahmagupta en la India del siglo VII. Llegó a Europa a través de al-Juarismi y del *Liber Abaci* de Fibonacci (1202). Por eso «dividir entre cero no está definido» tiene historia: durante siglos ni siquiera existía el cero.' },
    errores: [
      { error: 'Confundir $(-2)^2$ con $-2^2$.', porque: 'No se respeta el alcance del exponente.', evitar: 'Usa paréntesis cuando el número negativo es la base.' },
      { error: '$-(x + 3) = -x + 3$.', porque: 'El signo menos no se distribuye a todos los términos.', evitar: '$-(x + 3) = -x - 3$.' },
      { error: 'Simplificar sumandos en una fracción ($4/8$ «se convierte» en 2).', porque: 'Se tachan números que no son factores comunes.', evitar: 'Factoriza numerador y denominador antes de simplificar.' },
    ],
    resumen: ['Leyes de los exponentes y raíces como potencias.', 'Factorizar en orden: común, diferencia de cuadrados, trinomio.', 'Solo se simplifican factores.', 'Cuadráticas: factorización o fórmula general.'],
    proxima: { titulo: 'Aplicaciones, desigualdades, valor absoluto y sumatoria', href: '/temas/1/aplicaciones-desigualdades/', descripcion: 'El capítulo 1: plantear y resolver problemas de empresa.' },
    verify: ['L1.1.p1', 'L1.1.p2', 'L1.1.p3', 'L1.1.caso'],
  },
  {
    tema: 1, slug: 'aplicaciones-desigualdades', sesion: 2, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '1.1–1.5',
    titulo: 'Aplicaciones, desigualdades, valor absoluto y sumatoria',
    subtitulo: 'Plantear problemas de empresa, resolver desigualdades sin equivocarse con el signo, y medir tolerancias con el valor absoluto.',
    libroBase: `${HAE} Capítulo 1, secciones 1.1–1.5, pp. 47–69.`,
    objetivos: ['Plantear ecuaciones a partir de problemas de ingreso, coste y beneficio.', 'Resolver desigualdades lineales y expresar la solución como intervalo.', 'Entender por qué se invierte la desigualdad al multiplicar por un negativo.', 'Resolver ecuaciones y desigualdades con valor absoluto.', 'Usar la notación de sumatoria.'],
    paraEmpezar: '¿Cuántas unidades hay que vender para ganar al menos 3000 €?',
    introduccion: 'Las preguntas de empresa rara vez piden «un valor»: piden «al menos», «como mucho», «entre». Eso son desigualdades.',
    pregunta: '¿Cómo se traduce «al menos» a matemáticas, y por qué a veces se da la vuelta el signo?',
    bloques: [
      {
        titulo: 'Aplicaciones: punto muerto', promesa: 'Beneficio = ingreso − coste.',
        items: [
          { k: 'viz', id: 'punto-muerto' },
          { k: 'ejemplo', desde: 'E1.7', titulo: 'Punto muerto y beneficio objetivo' },
        ],
      },
      {
        titulo: 'Desigualdades lineales', promesa: 'Multiplicar por −1 es reflejar la recta.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Desigualdades', t: ['Se puede sumar o restar lo mismo a ambos lados.', 'Al multiplicar o dividir por un número **negativo**, la desigualdad **se invierte**.'] },
          { k: 'viz', id: 'desigualdad-espejo' },
          { k: 'ejemplo', desde: 'E1.8', titulo: 'Desigualdad lineal e intervalo', economica: false },
        ],
      },
      {
        titulo: 'Valor absoluto y sumatoria', promesa: 'Distancias y sumas abreviadas.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Valor absoluto', t: ['$|x|$ es la distancia de $x$ a 0.', '$|x - a| \\leq d \\iff a - d \\leq x \\leq a + d$ · $|x - a| > d \\iff x < a - d$ o $x > a + d$.'] },
          { k: 'viz', id: 'valor-absoluto-distancia' },
          { k: 'ejemplo', desde: 'E1.9', titulo: 'Tolerancias con valor absoluto' },
          { k: 'ejemplo', desde: 'E1.10', titulo: 'Notación de sumatoria', economica: false },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Resuelve $3x - 5 > 7$.', correccion: '$3x > 12 \\Rightarrow x > 4$: $(4, \\infty)$.' },
      { enunciado: '2. Resuelve $|x - 3| < 2$.', correccion: '$1 < x < 5$: $(1, 5)$.' },
      { enunciado: '3. Calcula $\\sum_{k=1}^{4} k^2$.', correccion: '$1 + 4 + 9 + 16 = 30$.' },
    ],
    mapa: [{ concepto: 'Beneficio', formula: '$B = I - C$' }, { concepto: 'Punto muerto', formula: '$I = C$' }, { concepto: 'Desigualdad', formula: '× negativo ⇒ invertir' }, { concepto: 'Valor absoluto', formula: '$|x - a| \\leq d \\iff x \\in [a-d, a+d]$' }, { concepto: 'Sumatoria', formula: '$\\sum_{k=1}^{n} a_k$' }],
    caso: { empresa: 'Glovo', titulo: 'Ingreso mínimo para una zona nueva', modelo: 'Margen de 2.50 € por pedido, 15 000 € de costes fijos; objetivo: beneficio de al menos 5000 € al mes.', decision: '$2.5q - 15\\,000 \\geq 5000 \\Rightarrow q \\geq 8000$ pedidos al mes.', pregunta: '¿Qué significa en la práctica el «al menos» del objetivo?' },
    aplicacion: [{ pregunta: '¿Para qué sirven las desigualdades?', respuesta: 'Para definir rangos aceptables: producción mínima, presupuesto máximo, tolerancias de calidad.' }],
    curiosidad: { titulo: 'El signo < tiene 400 años', t: 'Los símbolos $<$ y $>$ aparecieron en un libro póstumo de Thomas Harriot publicado en 1631. Antes las desigualdades se escribían con palabras.' },
    errores: [
      { error: 'No invertir la desigualdad al dividir por un negativo.', porque: 'Se trata como una ecuación.', evitar: 'Piensa en el espejo: × (−1) da la vuelta al orden.' },
      { error: 'Escribir $|x - 3| < 2$ como $x < 5$.', porque: 'Se olvida el lado izquierdo.', evitar: 'Un valor absoluto «menor que» da siempre un intervalo con dos extremos.' },
      { error: 'Usar corchete en un extremo no incluido.', porque: 'No se mira si la desigualdad es estricta.', evitar: '$<$ o $>$: paréntesis; $\\leq$ o $\\geq$: corchete.' },
    ],
    resumen: ['Beneficio = ingreso − coste; punto muerto cuando son iguales.', 'Multiplicar por un negativo invierte la desigualdad.', '$|x - a| \\leq d$ es un intervalo centrado en $a$.', 'La sumatoria abrevia sumas largas.'],
    proxima: { titulo: 'Tema 2 · Funciones y gráficas', href: '/temas/2/funciones/', descripcion: 'El concepto de función, dominio, composición e inversas.' },
    verify: ['L1.2.p1', 'L1.2.p3', 'L1.2.caso'],
  },
];

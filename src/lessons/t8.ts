import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';
const GROSS = 'Grossman, S. y Flores Godoy, J. J. (2019). Álgebra lineal (7.ª ed.). McGraw-Hill.';
const ARYA = 'Arya, J. C., Lardner, R. W. e Ibarra, V. H. (2009). Matemáticas aplicadas a la administración y a la economía (5.ª ed.). Pearson Educación.';

export const t8: Leccion[] = [
  {
    tema: 8, slug: 'matrices-operaciones', corto: 'Matrices', sesion: 1, minutos: 90, fuente: 'propuesto', haeussler: '6.1–6.3',
    titulo: 'Matrices y operaciones',
    subtitulo: 'Tipos de matrices, suma, producto por escalar, producto de matrices y traspuesta.',
    libroBase: `${HAE} Capítulo 6, secciones 6.1–6.3, pp. 227–248. ${ARYA} Secciones 8-1 y 8-2, pp. 317–333.`,
    objetivos: ['Reconocer una matriz, su tamaño $m \\times n$ y sus tipos (fila, columna, cuadrada, identidad, nula, triangular, transpuesta).', 'Sumar matrices y multiplicarlas por un escalar.', 'Multiplicar matrices (fila × columna), comprobando primero si el producto está definido.', 'Comprobar que el producto de matrices **no** es conmutativo.', 'Usar productos de matrices para calcular costes e ingresos totales.', 'Escribir un sistema lineal en forma matricial $AX = B$.'],
    paraEmpezar: 'Una tienda de muebles recibe pedidos de sofás, mesas y sillas. Cada producto necesita madera, tela y horas de trabajo. ¿Cuánto cuesta el pedido completo? Una sola multiplicación lo responde.',
    introduccion: 'Una matriz es una tabla de números con filas y columnas. Lo interesante no es guardarlos, sino **operar** con la tabla entera: con un producto de matrices se calcula de golpe lo que a mano serían docenas de multiplicaciones y sumas.',
    pregunta: '¿Cómo se combinan dos tablas de datos (cantidades y precios) para obtener un total con una sola operación?',
    bloques: [
      {
        titulo: 'Matrices, suma y producto por un escalar', promesa: 'El vocabulario y las operaciones «elemento a elemento».',
        items: [
          { k: 'caja', etiqueta: 'Definición', t: ['Una **matriz** $A = (a_{ij})$ de tamaño $m \\times n$ tiene $m$ filas y $n$ columnas; $a_{ij}$ es el elemento de la fila $i$ y la columna $j$.', 'Tipos: fila ($1 \\times n$), columna ($m \\times 1$), cuadrada ($n \\times n$), identidad $I$ (unos en la diagonal, ceros fuera), nula $O$, triangular. La **transpuesta** $A^T$ cambia filas por columnas.'] },
          { k: 'caja', etiqueta: 'Regla', t: ['Suma (solo con el mismo tamaño): $(A + B)_{ij} = a_{ij} + b_{ij}$.', 'Escalar: $(kA)_{ij} = k\\,a_{ij}$.'] },
          { k: 'practica', items: ['Ventas de enero + ventas de febrero = ventas del bimestre (misma tabla de tiendas × productos).', 'Subir todos los precios un 10 % es multiplicar el vector de precios por 1.1.'] },
        ],
      },
      {
        titulo: 'Producto de matrices', promesa: 'Fila por columna, y el orden importa.',
        items: [
          { k: 'caja', etiqueta: 'Regla', t: ['$A_{m \\times n} \\cdot B_{n \\times p}$ existe si las **columnas de A** coinciden con las **filas de B**, y el resultado es $m \\times p$.', 'Cada elemento es (fila $i$ de $A$) · (columna $j$ de $B$): se multiplican pares y se suman.'] },
          { k: 'adv', t: 'En general $AB \\neq BA$. Incluso puede que uno de los dos productos exista y el otro no.' },
          { k: 'viz', id: 'producto-matrices' },
          { k: 'ejemplo2', titulo: 'El coste de un pedido de muebles', enunciado: 'El pedido es $Q = (10\\;\\;6\\;\\;4)$ (sofás, mesas, sillas). Los materiales por producto (madera m², tela m², horas) son $R = \\begin{pmatrix} 2 & 6 & 8 \\\\ 3 & 0 & 5 \\\\ 1 & 1 & 2 \\end{pmatrix}$ y los costes unitarios $C = (25,\\,15,\\,18)^T$ (€/m² de madera, €/m² de tela, €/hora). Calcula los materiales necesarios y el coste total.', planteamiento: '$Q$ es $1 \\times 3$ y $R$ es $3 \\times 3$: $QR$ es $1 \\times 3$ (materiales). Después $(QR)C$ es $1 \\times 1$ (coste).', pasos: [{ expr: '$QR = (10\\cdot2 + 6\\cdot3 + 4\\cdot1,\\; 10\\cdot6 + 0 + 4\\cdot1,\\; 10\\cdot8 + 6\\cdot5 + 4\\cdot2) = (42\\;\\;64\\;\\;118)$' }, { expr: '$(QR)C = 42\\cdot25 + 64\\cdot15 + 118\\cdot18 = 1050 + 960 + 2124 = 4134$' }], resultado: '42 m² de madera, 64 m² de tela y 118 horas; coste total 4134 €', interpretacion: 'Una sola cadena de productos convierte el pedido en materiales y los materiales en euros.', otrasVias: [{ titulo: 'Asociatividad: primero el coste por producto', pasos: [{ expr: '$RC = (284,\\,165,\\,76)^T$', why: 'Coste de un sofá, una mesa y una silla.' }, { expr: '$Q(RC) = 2840 + 990 + 304 = 4134$ ✓' }] }], verify: ['T8.EJ1a', 'T8.EJ1b', 'T8.EJ1c'] },
          { k: 'ejemplo2', titulo: 'El orden importa', enunciado: 'Con $A = \\begin{pmatrix} 1 & 2 \\\\ 3 & 4 \\end{pmatrix}$ y $B = \\begin{pmatrix} 0 & 1 \\\\ 1 & 0 \\end{pmatrix}$, calcula $AB$ y $BA$.', pasos: [{ expr: '$AB = \\begin{pmatrix} 2 & 1 \\\\ 4 & 3 \\end{pmatrix}$', why: 'Multiplicar por B a la derecha intercambia las columnas de A.' }, { expr: '$BA = \\begin{pmatrix} 3 & 4 \\\\ 1 & 2 \\end{pmatrix}$', why: 'Multiplicar por B a la izquierda intercambia las filas.' }], resultado: '$AB \\neq BA$', economica: false, interpretacion: 'El producto de matrices no es conmutativo: antes de multiplicar, decide qué va a la izquierda.', verify: ['T8.EJ2'] },
          { k: 'caja', etiqueta: 'Forma matricial', t: 'Un sistema lineal se escribe $AX = B$: $A$ son los coeficientes, $X$ las incógnitas (columna) y $B$ los términos independientes. En la Sesión 2 veremos si tiene solución única y en la Sesión 3 lo resolveremos.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Con $A = \\begin{pmatrix} 1 & 2 \\\\ 0 & 1 \\end{pmatrix}$ y $B = \\begin{pmatrix} 3 & 0 \\\\ 1 & 2 \\end{pmatrix}$, calcula $AB$.', correccion: '$AB = \\begin{pmatrix} 5 & 4 \\\\ 1 & 2 \\end{pmatrix}$.' },
      { enunciado: '2. Si $A$ es $2 \\times 3$ y $B$ es $3 \\times 4$, ¿existen $AB$ y $BA$?', correccion: '$AB$ sí ($2 \\times 4$). $BA$ no: $B$ tiene 4 columnas y $A$ tiene 2 filas.' },
    ],
    mapa: [{ concepto: 'Tamaño', formula: '$m \\times n$ (filas × columnas)' }, { concepto: 'Suma', formula: '$(A+B)_{ij} = a_{ij} + b_{ij}$' }, { concepto: 'Producto', formula: '$(AB)_{ij} = \\sum_k a_{ik}b_{kj}$' }, { concepto: 'Existe AB', formula: 'columnas de A = filas de B' }, { concepto: 'Sistema', formula: '$AX = B$' }],
    caso: { empresa: 'El Corte Inglés', titulo: 'Ventas por centro y producto', modelo: 'Matriz $V$ (centros × productos) por el vector columna de precios $p$: $Vp$ = ingresos por centro.', decision: 'Comparar centros de un vistazo y ver el efecto de una subida de precios ($V(1.05p)$).', pregunta: '¿Qué tamaño tiene $Vp$ si hay 5 centros y 3 productos?' },
    aplicacion: [{ pregunta: '¿Para qué sirve multiplicar matrices en una empresa?', respuesta: 'Para pasar de cantidades a recursos y de recursos a euros en un solo paso: listas de materiales, ingresos por tienda, costes por pedido.' }, { pregunta: '¿Por qué importa el orden?', respuesta: 'Porque las dimensiones tienen significado: (pedido) × (materiales por producto) tiene sentido; al revés, no.' }],
    curiosidad: { titulo: 'Sylvester puso el nombre y Cayley las reglas', t: 'La palabra «matriz» (*matrix*) la acuñó James J. Sylvester en 1850. Arthur Cayley desarrolló su álgebra en 1858 (*A Memoir on the Theory of Matrices*), incluido el producto fila por columna, que hoy nos parece natural.' },
    errores: [
      { error: 'Multiplicar elemento a elemento.', porque: 'Funciona en la suma y se generaliza sin pensar.', evitar: 'Producto = fila por columna, siempre.' },
      { error: 'Suponer $AB = BA$.', porque: 'Con números sí se cumple.', evitar: 'Calcula los dos si lo necesitas; casi nunca coinciden.' },
      { error: 'No comprobar las dimensiones.', porque: 'Se empieza a multiplicar directamente.', evitar: 'Escribe los tamaños debajo: $(1\\times3)(3\\times3)$.' },
      { error: 'Sumar matrices de tamaños distintos.', porque: 'Se «rellena» lo que falta.', evitar: 'La suma solo existe con el mismo tamaño.' },
    ],
    resumen: ['Una matriz es una tabla $m \\times n$.', 'La suma y el producto por un escalar van elemento a elemento.', 'El producto va fila por columna y exige columnas de A = filas de B.', '$AB \\neq BA$ en general.', 'Cantidades × consumos × precios = coste total.'],
    proxima: { titulo: 'Representación matricial y determinantes', href: '/temas/8/representacion-determinantes/', descripcion: 'Escribir un sistema como Ax = b y saber, con un solo número, si tiene solución única.' },
    verify: ['L8.1.p1'],
  },
  {
    tema: 8, slug: 'representacion-determinantes', corto: 'Determinantes', sesion: 2, minutos: 90, fuente: 'propuesto', haeussler: '6.4, 6.6',
    titulo: 'Representación matricial y determinantes',
    subtitulo: 'Escribir un sistema como Ax = b, calcular determinantes 2×2 y 3×3 y saber si la solución es única.',
    libroBase: `${GROSS} Capítulo 3, secciones 3.1–3.3 (determinantes). ${ARYA} Secciones 9-1 y 9-2, pp. 355–368. ${HAE} Sección 6.4 (forma matricial de un sistema).`,
    objetivos: ['Escribir un sistema de ecuaciones lineales en forma matricial $Ax = b$.', 'Calcular determinantes 2×2 ($ad - bc$) y 3×3 (Sarrus o cofactores).', 'Interpretar el determinante 2×2 como un área.', 'Usar $\\det(A) \\neq 0$ para saber si un sistema cuadrado tiene solución única antes de resolverlo.', 'Reconocer que con $\\det(A) = 0$ el sistema no tiene solución o tiene infinitas.'],
    paraEmpezar: 'Antes de pasar una hora resolviendo un sistema de tres ecuaciones, ¿se puede saber en dos minutos si tiene una única respuesta? Sí: con un solo número calculado a partir de los coeficientes.',
    introduccion: 'En la Sesión 1 vimos que un sistema lineal cabe en una matriz. Hoy le sacamos partido: la forma $Ax = b$ separa los coeficientes de las incógnitas, y el **determinante** de $A$ dice si el sistema tiene una única solución.',
    pregunta: '¿Cómo se escribe un sistema en forma matricial y qué nos dice su determinante antes de resolverlo?',
    bloques: [
      {
        titulo: 'Un sistema como Ax = b', promesa: 'Coeficientes, incógnitas y términos independientes, por separado.',
        items: [
          { k: 'caja', etiqueta: 'Forma matricial', t: ['Un sistema de $m$ ecuaciones con $n$ incógnitas se escribe $Ax = b$: $A$ ($m \\times n$) son los coeficientes, $x$ la columna de incógnitas y $b$ la columna de términos independientes.', 'Ejemplo: $x + y + z = 6$; $2x - y + z = 3$; $x + 2y - z = 2$ es $\\begin{pmatrix} 1 & 1 & 1 \\\\ 2 & -1 & 1 \\\\ 1 & 2 & -1 \\end{pmatrix}\\begin{pmatrix} x \\\\ y \\\\ z \\end{pmatrix} = \\begin{pmatrix} 6 \\\\ 3 \\\\ 2 \\end{pmatrix}$.', 'La **matriz ampliada** $[A \\mid b]$ junta las dos: es la que se usa en Gauss-Jordan.'] },
          { k: 'viz', id: 'sistema-2x2-rectas' },
          { k: 'practica', items: ['Cada fila de $A$ es una restricción (horas de un taller, toneladas de un material); cada columna, un producto.', 'Cambiar solo $b$ (las cantidades disponibles) no cambia $A$: el mismo análisis sirve para muchos escenarios.'] },
        ],
      },
      {
        titulo: 'Determinantes', promesa: 'Un número que mide área y decide si la solución es única.',
        items: [
          { k: 'caja', etiqueta: 'Fórmulas', t: ['2×2: $\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - bc$.', '3×3: regla de Sarrus (tres diagonales hacia abajo menos tres hacia arriba) o desarrollo por cofactores.', '**Propiedad:** $|A| = 0$ ⇔ filas dependientes ⇔ $A$ no es invertible.'] },
          { k: 'viz', id: 'determinante-area' },
          { k: 'ejemplo2', titulo: 'Un determinante 3×3 por Sarrus', enunciado: 'Calcula $\\begin{vmatrix} 2 & 1 & 3 \\\\ 0 & -1 & 4 \\\\ 1 & 2 & 0 \\end{vmatrix}$.', pasos: [{ expr: 'Diagonales hacia abajo: $2(-1)(0) + 1 \\cdot 4 \\cdot 1 + 3 \\cdot 0 \\cdot 2 = 0 + 4 + 0 = 4$' }, { expr: 'Diagonales hacia arriba: $3(-1)(1) + 2 \\cdot 4 \\cdot 2 + 1 \\cdot 0 \\cdot 0 = -3 + 16 + 0 = 13$' }, { expr: '$|A| = 4 - 13 = -9$' }], resultado: '$|A| = -9$', economica: false, interpretacion: 'Como $|A| \\neq 0$, la matriz es invertible. En 2×2, el determinante de las columnas $(3, 1)$ y $(1, 2)$ es 5: el área de su paralelogramo.', verify: ['T8.EJ6p', 'T8.EJ6a', 'T8.EJ6b'] },
          { k: 'caja', etiqueta: 'Teorema', titulo: 'Determinante y solución única', t: ['Si $A$ es cuadrada y $\\det(A) \\neq 0$, el sistema $Ax = b$ tiene **solución única** (y $A$ tiene inversa).', 'Si $\\det(A) = 0$, el sistema **no tiene solución o tiene infinitas**: hay que resolverlo por Gauss-Jordan para saber cuál de los dos casos es.'] },
          { k: 'ejemplo2', titulo: '¿Tiene solución única?', enunciado: 'Sin resolverlo, decide si el sistema $x + y + z = 6$; $2x - y + z = 3$; $x + 2y - z = 2$ tiene solución única.', planteamiento: 'Basta con calcular $\\det(A)$ de la matriz de coeficientes.', pasos: [{ expr: '$\\det(A) = 1\\begin{vmatrix} -1 & 1 \\\\ 2 & -1 \\end{vmatrix} - 1\\begin{vmatrix} 2 & 1 \\\\ 1 & -1 \\end{vmatrix} + 1\\begin{vmatrix} 2 & -1 \\\\ 1 & 2 \\end{vmatrix}$', why: 'Desarrollo por cofactores de la primera fila, con signos $+, -, +$.' }, { expr: '$= 1(1 - 2) - 1(-2 - 1) + 1(4 + 1) = -1 + 3 + 5 = 7$' }, { expr: 'Comprobación por Sarrus: $(1 + 1 + 4) - (-1 + 2 - 2) = 6 - (-1) = 7$ ✓' }], resultado: '$\\det(A) = 7 \\neq 0$: solución única', economica: false, interpretacion: 'Todavía no sabemos cuál es la solución, pero sí que existe y es única. En la Sesión 3 la calcularemos de tres formas.', verify: ['L8.S2.det'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\begin{vmatrix} 3 & 1 \\\\ 2 & 4 \\end{vmatrix}$.', correccion: '$3 \\cdot 4 - 1 \\cdot 2 = 12 - 2 = 10$.' },
      { enunciado: '2. ¿Tiene solución única un sistema cuya matriz de coeficientes es $\\begin{pmatrix} 2 & 4 \\\\ 1 & 2 \\end{pmatrix}$?', correccion: 'No: $\\det = 4 - 4 = 0$ (la primera fila es el doble de la segunda). No tiene solución o tiene infinitas.' },
    ],
    mapa: [{ concepto: 'Forma matricial', formula: '$Ax = b$' }, { concepto: 'Ampliada', formula: '$[A \\mid b]$' }, { concepto: 'Det 2×2', formula: '$ad - bc$' }, { concepto: 'Det 3×3', formula: 'Sarrus o cofactores' }, { concepto: 'Solución única', formula: '$\\det(A) \\neq 0$' }, { concepto: 'Si det(A) = 0', formula: 'ninguna o infinitas' }],
    caso: { empresa: 'Mercadona', titulo: '¿Hay un único plan de reparto?', modelo: 'Tres almacenes reparten tres tipos de producto con restricciones de camiones, horas y kilómetros: un sistema $Ax = b$ de 3×3. Caso ilustrativo; cifras ficticias.', decision: 'Calcular $\\det(A)$ antes de planificar: si es distinto de 0 hay un único reparto que cumple todo; si es 0, o los requisitos se contradicen o hay margen para elegir.', pregunta: '¿Qué le dirías al equipo de logística si $\\det(A) = 0$?' },
    aplicacion: [{ pregunta: '¿Qué dice el determinante en la práctica?', respuesta: 'Si un sistema cuadrado tiene solución única (|A| ≠ 0) o si las ecuaciones son redundantes o contradictorias.' }, { pregunta: '¿Por qué separar $A$ y $b$?', respuesta: 'Porque $A$ describe la tecnología (cuánto consume cada producto) y $b$ los recursos disponibles; cuando cambian los recursos, $A$ sigue igual.' }],
    curiosidad: { titulo: 'Dos inventores a la vez', t: 'Los determinantes los descubrieron por separado Seki Takakazu en Japón (1683) y Gottfried Leibniz en Alemania (1693), diez años de diferencia y sin saber el uno del otro. La palabra «determinante» la popularizó Cauchy en 1812.' },
    errores: [
      { error: '$\\det(A + B) = \\det A + \\det B$.', porque: 'Se aplica la linealidad sin pensar.', evitar: 'Sí se cumple $\\det(AB) = \\det A \\cdot \\det B$; con la suma, no.' },
      { error: 'En Sarrus, sumar las seis diagonales.', porque: 'Se olvida el signo de las diagonales hacia arriba.', evitar: 'Diagonales hacia abajo **menos** diagonales hacia arriba.' },
      { error: 'En cofactores, no alternar los signos.', porque: 'Se toman todos los términos con $+$.', evitar: 'Primera fila: $+a_{11}$, $-a_{12}$, $+a_{13}$.' },
      { error: 'Concluir «no tiene solución» cuando $\\det(A) = 0$.', porque: 'Se confunde «no única» con «ninguna».', evitar: 'Con $\\det(A) = 0$ puede haber infinitas: hay que mirarlo con Gauss-Jordan.' },
    ],
    resumen: ['Un sistema lineal se escribe $Ax = b$.', '$\\det$ 2×2 $= ad - bc$; en 3×3, Sarrus o cofactores.', 'El determinante 2×2 es el área del paralelogramo de las columnas.', '$\\det(A) \\neq 0$ ⇒ solución única.', '$\\det(A) = 0$ ⇒ ninguna o infinitas.'],
    proxima: { titulo: 'Resolución de sistemas: Gauss-Jordan, inversa y Cramer', href: '/temas/8/resolucion-sistemas/', descripcion: 'Tres caminos para resolver Ax = b y cuándo conviene cada uno.' },
    verify: ['L8.3.p1', 'L8.3.p2'],
  },
  {
    tema: 8, slug: 'resolucion-sistemas', corto: 'Resolver sistemas', sesion: 3, minutos: 90, fuente: 'slides', haeussler: '6.4–6.6',
    titulo: 'Resolución de sistemas: Gauss-Jordan, inversa y Cramer',
    subtitulo: 'Tres caminos para resolver Ax = b, cómo reconocer un sistema sin solución o con infinitas, y cuándo conviene cada método.',
    libroBase: `${GROSS} Capítulo 1, sección 1.2 (Gauss-Jordan, p. 8); capítulo 2, sección 2.4 (inversa, p. 102); capítulo 3, sección 3.4 (regla de Cramer, p. 219). ${HAE} Secciones 6.4–6.6.`,
    objetivos: ['Resolver un sistema $Ax = b$ por Gauss-Jordan y reconocer cuándo no tiene solución o tiene infinitas.', 'Calcular la inversa de una matriz no singular (fórmula 2×2 y $[A \\mid I] \\to [I \\mid A^{-1}]$) y resolver con $x = A^{-1}b$.', 'Aplicar la regla de Cramer $x_i = \\det(A_i)/\\det(A)$.', 'Elegir el método según el tamaño del sistema y lo que se necesita calcular.', 'Interpretar la solución en un contexto de gestión.'],
    paraEmpezar: 'Si tres métodos distintos resuelven el mismo sistema, ¿para qué aprender los tres? Porque cada uno cuesta distinto: uno funciona siempre, otro reutiliza el cálculo para muchos problemas parecidos y el tercero da una sola incógnita sin calcular las demás.',
    introduccion: 'En la Sesión 2 vimos que $\\det(A) \\neq 0$ garantiza una solución única. Ahora la calculamos. **Gauss-Jordan** es el método general; la **inversa** y **Cramer** solo sirven si $A$ es cuadrada y $\\det(A) \\neq 0$, pero cada uno es más cómodo en situaciones distintas.',
    pregunta: '¿Cómo se resuelve por completo un sistema $Ax = b$ y qué método conviene en cada caso?',
    bloques: [
      {
        titulo: 'Eliminación de Gauss-Jordan', promesa: 'Tres operaciones de fila que no cambian las soluciones.',
        items: [
          { k: 'caja', etiqueta: 'Regla', t: ['Operaciones elementales de fila: $F_i \\leftrightarrow F_j$; $F_i \\leftarrow kF_i$ ($k \\neq 0$); $F_i \\leftarrow F_i + kF_j$.', 'Gauss: hasta forma escalonada y sustitución hacia atrás. Gauss-Jordan: hasta tener la identidad a la izquierda.'] },
          { k: 'caja', etiqueta: 'Cómo leer el final', t: ['Si llegas a $[I \\mid x]$: **solución única**, la última columna.', 'Una fila $(0\\;0\\;0 \\mid k)$ con $k \\neq 0$ dice $0 = k$: **no hay solución**.', 'Una fila $(0\\;0\\;0 \\mid 0)$ sobra: hay **infinitas soluciones** y alguna incógnita queda libre (un parámetro).'] },
          { k: 'viz', id: 'gauss-jordan' },
          { k: 'ejemplo2', titulo: 'Gauss en un sistema 3×3', enunciado: 'Resuelve $x + y + z = 6$; $2x - y + z = 3$; $x + 2y - z = 2$.', pasos: [{ expr: '$(A|B) = \\left(\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 2 & -1 & 1 & 3 \\\\ 1 & 2 & -1 & 2 \\end{array}\\right)$' }, { expr: '$F_2 \\leftarrow F_2 - 2F_1$: $(0, -3, -1 \\mid -9)$; $F_3 \\leftarrow F_3 - F_1$: $(0, 1, -2 \\mid -4)$' }, { expr: '$F_2 \\leftrightarrow F_3$', why: 'Así el pivote es 1.' }, { expr: '$F_3 \\leftarrow F_3 + 3F_2$: $(0, 0, -7 \\mid -21) \\Rightarrow z = 3$' }, { expr: '$y = -4 + 2 \\cdot 3 = 2$; $x = 6 - 2 - 3 = 1$', why: 'Sustitución hacia atrás.' }], resultado: '$(x, y, z) = (1, 2, 3)$', economica: false, interpretacion: 'Comprobación: $2 - 2 + 3 = 3$ ✓ y $1 + 4 - 3 = 2$ ✓.', verify: ['T8.EJ3'] },
          { k: 'ejemplo2', titulo: 'Plan de producción con tres departamentos', enunciado: 'Una empresa cosmética fabrica lotes de crema, sérum y tónico. Horas por lote: Mezcla (1, 2, 1) con 80 h disponibles; Envasado (2, 1, 1) con 70 h; Control (1, 1, 2) con 70 h. ¿Cuántos lotes de cada uno agotan las horas?', planteamiento: 'Incógnitas: $x$ cremas, $y$ sérums, $z$ tónicos. Una ecuación por departamento.', pasos: [{ expr: '$x + 2y + z = 80$; $2x + y + z = 70$; $x + y + 2z = 70$' }, { expr: '$F_1 - F_2$: $-x + y = 10 \\Rightarrow y = x + 10$' }, { expr: 'En la tercera, con $y = x + 10$: $2x + 10 + 2z = 70 \\Rightarrow z = 30 - x$' }, { expr: 'En la primera: $x + 2(x + 10) + (30 - x) = 2x + 50 = 80 \\Rightarrow x = 15$' }, { expr: '$y = 15 + 10 = 25$; $z = 30 - 15 = 15$' }], resultado: '15 lotes de crema, 25 de sérum y 15 de tónico', interpretacion: 'Es el único plan que usa exactamente toda la capacidad de los tres departamentos.', verify: ['T8.EJ4p', 'T8.EJ4'] },
        ],
      },
      {
        titulo: 'El método de la matriz inversa', promesa: 'Si det(A) ≠ 0, x = A⁻¹b.',
        items: [
          { k: 'caja', etiqueta: 'Regla', t: ['2×2: $A^{-1} = \\dfrac{1}{|A|}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.', 'En general: $[A \\mid I] \\to [I \\mid A^{-1}]$ por Gauss-Jordan.'] },
          { k: 'ejemplo2', titulo: 'Resolver con la inversa', enunciado: 'Resuelve $2x + y = 7$, $5x + 3y = 18$ usando $A^{-1}$.', pasos: [{ expr: '$A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$, $|A| = 6 - 5 = 1$' }, { expr: '$A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$' }, { expr: '$X = A^{-1}B = (3\\cdot7 - 18,\\; -5\\cdot7 + 2\\cdot18) = (21 - 18,\\; -35 + 36) = (3, 1)$' }], resultado: '$x = 3$, $y = 1$', economica: false, verify: ['T8.EJ7p', 'T8.EJ7a', 'T8.EJ7b'] },
          { k: 'ejemplo2', titulo: 'Inversa 3×3 por Gauss-Jordan', enunciado: 'Halla la inversa de $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 4 \\\\ 5 & 6 & 0 \\end{pmatrix}$.', pasos: [{ expr: '$|A| = 1 \\neq 0$', why: 'Existe la inversa.' }, { expr: 'Partimos de $[A \\mid I]$. $F_3 \\leftarrow F_3 - 5F_1$: $(0, -4, -15 \\mid -5, 0, 1)$' }, { expr: '$F_3 \\leftarrow F_3 + 4F_2$: $(0, 0, 1 \\mid -5, 4, 1)$' }, { expr: '$F_2 \\leftarrow F_2 - 4F_3$: $(0, 1, 0 \\mid 20, -15, -4)$; $F_1 \\leftarrow F_1 - 3F_3$: $(1, 2, 0 \\mid 16, -12, -3)$' }, { expr: '$F_1 \\leftarrow F_1 - 2F_2$: $(1, 0, 0 \\mid -24, 18, 5)$' }, { expr: '$A^{-1} = \\begin{pmatrix} -24 & 18 & 5 \\\\ 20 & -15 & -4 \\\\ -5 & 4 & 1 \\end{pmatrix}$' }, { expr: 'Comprobación: $AA^{-1} = I$ ✓' }], resultado: '$A^{-1}$ como arriba', economica: false, interpretacion: 'En cambio $\\begin{pmatrix} 2 & 1 & 1 \\\\ 1 & 1 & 0 \\\\ 1 & 0 & 1 \\end{pmatrix}$ tiene determinante 0 y no tiene inversa.', verify: ['T8.EJ7f', 'T8.EJ7c', 'T8.EJ7d', 'T8.EJ7e'] },
        ],
      },
      {
        titulo: 'La regla de Cramer y la elección del método', promesa: 'Cada incógnita, un cociente de dos determinantes.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Regla de Cramer', t: ['Si $A$ es cuadrada y $\\det(A) \\neq 0$: $x_i = \\dfrac{\\det(A_i)}{\\det(A)}$, donde $A_i$ es $A$ con la columna $i$ sustituida por $b$.', 'Cada incógnita se calcula **por separado**: si solo interesa una, bastan dos determinantes.'] },
          { k: 'adv', t: 'Igual que la inversa, Cramer exige $\\det(A) \\neq 0$. Si $\\det(A) = 0$, usa Gauss-Jordan para saber si no hay solución o hay infinitas.' },
          { k: 'ejemplo2', titulo: 'Regla de Cramer', enunciado: 'Resuelve $3x - 2y = 4$, $x + 4y = 6$.', pasos: [{ expr: '$\\Delta = \\begin{vmatrix} 3 & -2 \\\\ 1 & 4 \\end{vmatrix} = 3 \\cdot 4 - (-2) \\cdot 1 = 14$' }, { expr: '$\\Delta_x = \\begin{vmatrix} 4 & -2 \\\\ 6 & 4 \\end{vmatrix} = 16 + 12 = 28$; $\\Delta_y = \\begin{vmatrix} 3 & 4 \\\\ 1 & 6 \\end{vmatrix} = 18 - 4 = 14$' }, { expr: '$x = 28/14 = 2$; $y = 14/14 = 1$' }], resultado: '$x = 2$, $y = 1$', economica: false, interpretacion: 'Cramer es cómoda en sistemas cuadrados pequeños (2×2, 3×3) con $\\Delta \\neq 0$.', verify: ['T8.EJ8p', 'T8.EJ8a', 'T8.EJ8b', 'T8.EJ8c'] },
          { k: 'ejemplo2', titulo: 'Cramer en un sistema 3×3', enunciado: 'Resuelve por Cramer $x + y + z = 6$; $2x - y + z = 3$; $x + 2y - z = 2$ (el mismo sistema del Bloque 1).', planteamiento: 'Con tres incógnitas hacen falta cuatro determinantes: $\\det(A)$ y uno por incógnita.', pasos: [{ expr: '$\\det(A) = 7$', why: 'Calculado en la Sesión 2.' }, { expr: '$\\det(A_x) = \\begin{vmatrix} 6 & 1 & 1 \\\\ 3 & -1 & 1 \\\\ 2 & 2 & -1 \\end{vmatrix} = 6(1 - 2) - 1(-3 - 2) + 1(6 + 2) = -6 + 5 + 8 = 7 \\Rightarrow x = 7/7 = 1$' }, { expr: '$\\det(A_y) = \\begin{vmatrix} 1 & 6 & 1 \\\\ 2 & 3 & 1 \\\\ 1 & 2 & -1 \\end{vmatrix} = 1(-3 - 2) - 6(-2 - 1) + 1(4 - 3) = -5 + 18 + 1 = 14 \\Rightarrow y = 14/7 = 2$' }, { expr: '$\\det(A_z) = \\begin{vmatrix} 1 & 1 & 6 \\\\ 2 & -1 & 3 \\\\ 1 & 2 & 2 \\end{vmatrix} = 1(-2 - 6) - 1(4 - 3) + 6(4 + 1) = -8 - 1 + 30 = 21 \\Rightarrow z = 21/7 = 3$' }], resultado: '$(x, y, z) = (1, 2, 3)$, la misma solución que por Gauss-Jordan', economica: false, interpretacion: 'Con 3×3 ya son cuatro determinantes completos: Cramer compensa sobre todo si solo necesitas una incógnita.', verify: ['L8.S3.cramer'] },
          { k: 'caja', etiqueta: 'Regla', titulo: '¿Qué método uso?', t: ['**Gauss-Jordan**: siempre funciona, también si $\\det(A) = 0$. Es el mejor para sistemas grandes o cuando necesitas todas las incógnitas una sola vez.', '**Inversa**: cuando vas a resolver $Ax = b$ con la misma $A$ y varios $b$ (calculas $A^{-1}$ una vez).', '**Cramer**: sistemas pequeños (2×2, 3×3) o cuando solo te interesa una incógnita.'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Resuelve $x + y = 5$, $x - y = 1$ por reducción de filas.', correccion: '$F_2 \\leftarrow F_2 - F_1$: $-2y = -4$, $y = 2$, $x = 3$.' },
      { enunciado: '2. Calcula la inversa de $\\begin{pmatrix} 3 & 1 \\\\ 2 & 4 \\end{pmatrix}$.', correccion: '$|A| = 10$; $A^{-1} = \\frac{1}{10}\\begin{pmatrix} 4 & -1 \\\\ -2 & 3 \\end{pmatrix}$.' },
      { enunciado: '3. Al reducir $[A \\mid b]$ aparece la fila $(0\\;0\\;0 \\mid 5)$. ¿Qué concluyes?', correccion: 'Dice $0 = 5$: el sistema no tiene solución.' },
    ],
    mapa: [{ concepto: 'Gauss-Jordan', formula: '$[A \\mid b] \\to [I \\mid x]$' }, { concepto: 'Sin solución', formula: 'fila $(0\\;0\\;0 \\mid k)$, $k \\neq 0$' }, { concepto: 'Infinitas', formula: 'fila $(0\\;0\\;0 \\mid 0)$' }, { concepto: 'Inversa 2×2', formula: '$\\frac{1}{|A|}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$' }, { concepto: 'Con la inversa', formula: '$x = A^{-1}b$' }, { concepto: 'Cramer', formula: '$x_i = \\det(A_i)/\\det(A)$' }],
    caso: { empresa: 'IKEA', titulo: 'Plan de producción con tres talleres', modelo: 'Horas por unidad de tres muebles en corte, montaje y acabado, con las horas disponibles de cada taller: un sistema 3×3. Caso ilustrativo; cifras ficticias.', decision: 'Qué mezcla de producción agota la capacidad. Como se necesitan las tres cantidades y no se repetirá el cálculo con otras horas, Gauss-Jordan es el método natural; si solo importara un mueble, Cramer sería más rápido.', pregunta: '¿Qué significaría económicamente que el sistema no tuviera solución?' },
    aplicacion: [{ pregunta: '¿Dónde aparecen sistemas lineales en gestión?', respuesta: 'En asignar recursos (horas, materiales, presupuesto) entre productos, en mezclas de proveedores y en carteras de inversión con varias restricciones.' }, { pregunta: '¿Cuándo compensa calcular la inversa?', respuesta: 'Cuando la tecnología $A$ no cambia y se prueban muchos escenarios de recursos $b$: cada escenario es solo una multiplicación $A^{-1}b$.' }],
    curiosidad: { titulo: 'Gauss llegó 1800 años tarde', t: 'El libro chino *Los nueve capítulos sobre el arte matemático* (compilado hacia el siglo I a. C.–I d. C.) ya resolvía sistemas lineales con varillas de cálculo. Su método, el *fangcheng*, eliminaba incógnitas exactamente como la reducción de filas que hoy lleva el nombre de Gauss.' },
    errores: [
      { error: 'Operar con columnas en vez de filas.', porque: 'Parece lo mismo.', evitar: 'Solo operaciones de fila: cada fila es una ecuación.' },
      { error: 'Olvidar la columna de términos independientes.', porque: 'Se opera solo con los coeficientes.', evitar: 'La barra vertical también se transforma.' },
      { error: 'En la inversa 2×2, cambiar de signo la diagonal principal.', porque: 'Se confunden las dos diagonales.', evitar: 'Se **intercambian** $a$ y $d$; se **cambian de signo** $b$ y $c$.' },
      { error: 'En Cramer, sustituir una fila por $b$.', porque: 'Se confunde fila con columna.', evitar: 'En $A_i$ se cambia la **columna** de la incógnita $x_i$.' },
      { error: 'Usar la inversa o Cramer con $\\det(A) = 0$.', porque: 'No se calcula el determinante antes.', evitar: 'Primero $\\det(A)$; si es 0, Gauss-Jordan.' },
    ],
    encuentra: { enunciado: 'Un compañero resuelve $x + y = 5$, $2x + y = 8$:', lineas: ['$F_2 \\leftarrow F_2 - 2F_1$', '$(0,\\, -1 \\mid 8)$', '$y = -8$, $x = 13$'], errorEn: 1, explicacion: 'Olvidó operar la columna de términos independientes: $8 - 2 \\cdot 5 = -2$, así que $-y = -2$, $y = 3$ y $x = 2$.' },
    resumen: ['Gauss-Jordan: operaciones de fila hasta $[I \\mid x]$; funciona siempre.', 'Una fila $0 = k$ significa sin solución; una fila $0 = 0$, infinitas.', 'Si $\\det(A) \\neq 0$: $x = A^{-1}b$.', 'Cramer: $x_i = \\det(A_i)/\\det(A)$, cada incógnita por separado.', 'Gauss-Jordan para sistemas grandes; inversa y Cramer para 2×2 y 3×3.'],
    proxima: { titulo: 'Repaso con IA', href: '/repaso/', descripcion: 'El plan de tres semanas para el examen final, con los prompts para NotebookLM y los dos simulacros.' },
    verify: ['L8.2.p1', 'L8.2.err', 'L8.3.p1', 'L8.S3.p3'],
  },
];

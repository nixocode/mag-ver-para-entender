import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';
const ARYA = 'Arya, J. C., Lardner, R. W. e Ibarra, V. H. (2009). Matemáticas aplicadas a la administración y a la economía (5.ª ed.). Pearson Educación.';

export const t8: Leccion[] = [
  {
    tema: 8, slug: 'matrices-operaciones', sesion: 1, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '6.1–6.3',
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
          { k: 'caja', etiqueta: 'Forma matricial', t: 'Un sistema lineal se escribe $AX = B$: $A$ son los coeficientes, $X$ las incógnitas (columna) y $B$ los términos independientes. Así lo resolveremos en las dos sesiones siguientes.' },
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
    proxima: { titulo: 'Sistemas lineales: Gauss y Rouché–Frobenius', href: '/temas/8/sistemas-gauss/', descripcion: 'Tres ecuaciones, tres incógnitas y un método que no falla.' },
    verify: ['L8.1.p1'],
  },
  {
    tema: 8, slug: 'sistemas-gauss', sesion: 2, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '3.4, 6.4–6.5',
    titulo: 'Sistemas lineales: Gauss-Jordan y Rouché–Frobenius',
    subtitulo: 'Resolver sistemas por Gauss-Jordan y clasificarlos con Rouché–Frobenius.',
    libroBase: `${HAE} Secciones 3.4 (pp. 138–147) y 6.4–6.5 (pp. 249–262). ${ARYA} Secciones 8-3 y 8-4, pp. 334–347.`,
    objetivos: ['Escribir la matriz ampliada $(A|B)$ de un sistema.', 'Aplicar operaciones elementales de fila.', 'Resolver por Gauss (escalonada) y Gauss-Jordan (escalonada reducida).', 'Clasificar un sistema (SCD, SCI, SI) con el teorema de Rouché–Frobenius.', 'Expresar la solución general con parámetros.', 'Resolver problemas de asignación de recursos.'],
    paraEmpezar: 'Tres departamentos, tres productos y unas horas disponibles que hay que agotar. ¿Cuántos lotes de cada producto? Hay una sola respuesta, ninguna o infinitas, y la matriz lo dice antes de resolver.',
    introduccion: 'Con dos ecuaciones basta con sustituir. Con tres o más, conviene un método sistemático: escribir solo los números en una matriz y simplificarla fila a fila sin cambiar las soluciones.',
    pregunta: '¿Cómo se resuelve (y se clasifica) un sistema de varias ecuaciones lineales sin perderse?',
    bloques: [
      {
        titulo: 'Reducción de filas', promesa: 'Tres operaciones que no cambian las soluciones.',
        items: [
          { k: 'viz', id: 'sistema-2x2-rectas' },
          { k: 'caja', etiqueta: 'Regla', t: ['Operaciones elementales de fila: $F_i \\leftrightarrow F_j$; $F_i \\leftarrow kF_i$ ($k \\neq 0$); $F_i \\leftarrow F_i + kF_j$.', 'Gauss: hasta forma escalonada y sustitución hacia atrás. Gauss-Jordan: hasta tener la identidad a la izquierda.'] },
          { k: 'viz', id: 'gauss-jordan' },
          { k: 'ejemplo2', titulo: 'Gauss en un sistema 3×3', enunciado: 'Resuelve $x + y + z = 6$; $2x - y + z = 3$; $x + 2y - z = 2$.', pasos: [{ expr: '$(A|B) = \\left(\\begin{array}{ccc|c} 1 & 1 & 1 & 6 \\\\ 2 & -1 & 1 & 3 \\\\ 1 & 2 & -1 & 2 \\end{array}\\right)$' }, { expr: '$F_2 \\leftarrow F_2 - 2F_1$: $(0, -3, -1 \\mid -9)$; $F_3 \\leftarrow F_3 - F_1$: $(0, 1, -2 \\mid -4)$' }, { expr: '$F_2 \\leftrightarrow F_3$', why: 'Así el pivote es 1.' }, { expr: '$F_3 \\leftarrow F_3 + 3F_2$: $(0, 0, -7 \\mid -21) \\Rightarrow z = 3$' }, { expr: '$y = -4 + 2 \\cdot 3 = 2$; $x = 6 - 2 - 3 = 1$', why: 'Sustitución hacia atrás.' }], resultado: '$(x, y, z) = (1, 2, 3)$', economica: false, interpretacion: 'Comprobación: $2 - 2 + 3 = 3$ ✓ y $1 + 4 - 3 = 2$ ✓.', verify: ['T8.EJ3'] },
          { k: 'ejemplo2', titulo: 'Plan de producción con tres departamentos', enunciado: 'Una empresa cosmética fabrica lotes de crema, sérum y tónico. Horas por lote: Mezcla (1, 2, 1) con 80 h disponibles; Envasado (2, 1, 1) con 70 h; Control (1, 1, 2) con 70 h. ¿Cuántos lotes de cada uno agotan las horas?', planteamiento: 'Incógnitas: $x$ cremas, $y$ sérums, $z$ tónicos. Una ecuación por departamento.', pasos: [{ expr: '$x + 2y + z = 80$; $2x + y + z = 70$; $x + y + 2z = 70$' }, { expr: '$F_1 - F_2$: $-x + y = 10 \\Rightarrow y = x + 10$' }, { expr: 'En la tercera, con $y = x + 10$: $2x + 10 + 2z = 70 \\Rightarrow z = 30 - x$' }, { expr: 'En la primera: $x + 2(x + 10) + (30 - x) = 2x + 50 = 80 \\Rightarrow x = 15$' }, { expr: '$y = 15 + 10 = 25$; $z = 30 - 15 = 15$' }], resultado: '15 lotes de crema, 25 de sérum y 15 de tónico', interpretacion: 'Es el único plan que usa exactamente toda la capacidad de los tres departamentos.', verify: ['T8.EJ4p', 'T8.EJ4'] },
        ],
      },
      {
        titulo: 'Clasificación: Rouché–Frobenius', promesa: 'Saber cuántas soluciones hay antes de buscarlas.',
        items: [
          { k: 'caja', etiqueta: 'Teorema', titulo: 'Rouché–Frobenius', t: ['Con $n$ incógnitas:', '$\\text{rang}\\,A = \\text{rang}(A|B) = n$ → **SCD** (solución única).', '$\\text{rang}\\,A = \\text{rang}(A|B) < n$ → **SCI** (infinitas, con $n - \\text{rang}$ parámetros).', '$\\text{rang}\\,A < \\text{rang}(A|B)$ → **SI** (sin solución).'] },
          { k: 'viz', id: 'rouche-frobenius' },
          { k: 'ejemplo2', titulo: 'Un sistema con parámetros', enunciado: 'Clasifica según $a$ y $b$: $x + y + z = 3$; $x + 2y + 3z = 6$; $2x + 3y + az = b$.', pasos: [{ expr: '$|A| = 1(2a - 9) - 1(a - 6) + 1(3 - 4) = a - 4$', why: 'Desarrollando el determinante de coeficientes.' }, { expr: 'Si $a \\neq 4$: $|A| \\neq 0 \\Rightarrow$ rang $A = 3$ = rang$(A|B)$ → SCD' }, { expr: 'Si $a = 4$: $F_3 = F_1 + F_2$ en los coeficientes → rang $A = 2$' }, { expr: 'Con $a = 4$ y $b = 9$: rang$(A|B) = 2$ → SCI, solución $(t,\\, 3 - 2t,\\, t)$' }, { expr: 'Con $a = 4$ y $b \\neq 9$: rang$(A|B) = 3$ → SI' }], resultado: '$a \\neq 4$: SCD; $a = 4, b = 9$: SCI; $a = 4, b \\neq 9$: SI', economica: false, verify: ['T8.EJ5p', 'T8.EJ5a', 'T8.EJ5b', 'T8.EJ5c', 'T8.EJ5d', 'T8.EJ5e'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Resuelve $x + y = 5$, $x - y = 1$ por reducción de filas.', correccion: '$F_2 \\leftarrow F_2 - F_1$: $-2y = -4$, $y = 2$, $x = 3$.' },
      { enunciado: '2. Un sistema de 3 incógnitas tiene rang $A$ = rang$(A|B)$ = 2. ¿Cómo es?', correccion: 'SCI con $3 - 2 = 1$ parámetro.' },
    ],
    mapa: [{ concepto: 'Ampliada', formula: '$(A|B)$' }, { concepto: 'Operaciones', formula: '$F_i \\leftrightarrow F_j$, $kF_i$, $F_i + kF_j$' }, { concepto: 'SCD', formula: 'rang $A$ = rang$(A|B)$ = $n$' }, { concepto: 'SCI', formula: 'rang $A$ = rang$(A|B)$ < $n$' }, { concepto: 'SI', formula: 'rang $A$ < rang$(A|B)$' }],
    caso: { empresa: 'IKEA', titulo: 'Plan de producción con tres talleres', modelo: 'Horas por unidad de tres muebles en corte, montaje y acabado, con las horas disponibles de cada taller: un sistema 3×3.', decision: 'Qué mezcla de producción agota la capacidad; si el sistema fuera SCI habría margen para elegir según el beneficio.', pregunta: '¿Qué significaría económicamente que el sistema fuera incompatible?' },
    aplicacion: [{ pregunta: '¿Dónde aparecen sistemas lineales en gestión?', respuesta: 'En asignar recursos (horas, materiales, presupuesto) entre productos, en mezclas de proveedores y en equilibrios con varios mercados.' }, { pregunta: '¿Para qué clasificar antes de resolver?', respuesta: 'Para saber si el plan es único, si hay libertad para elegir o si los requisitos son imposibles de cumplir a la vez.' }],
    curiosidad: { titulo: 'Gauss llegó 1800 años tarde', t: 'El libro chino *Los nueve capítulos sobre el arte matemático* (compilado hacia el siglo I a. C.–I d. C.) ya resolvía sistemas lineales con varillas de cálculo. Su método, el *fangcheng*, eliminaba incógnitas exactamente como la reducción de filas que hoy lleva el nombre de Gauss.' },
    errores: [
      { error: 'Operar con columnas en vez de filas.', porque: 'Parece lo mismo.', evitar: 'Solo operaciones de fila: cada fila es una ecuación.' },
      { error: 'Olvidar la columna de términos independientes.', porque: 'Se opera solo con los coeficientes.', evitar: 'La barra vertical también se transforma.' },
      { error: 'Dividir por un pivote 0.', porque: 'Se sigue el orden sin mirar.', evitar: 'Intercambia filas antes.' },
      { error: '«Encontrar» una solución de un sistema incompatible.', porque: 'No se clasifica.', evitar: 'Una fila $(0\\;0\\;0 \\mid c)$ con $c \\neq 0$ significa SI.' },
    ],
    encuentra: { enunciado: 'Un compañero resuelve $x + y = 5$, $2x + y = 8$:', lineas: ['$F_2 \\leftarrow F_2 - 2F_1$', '$(0,\\, -1 \\mid 8)$', '$y = -8$, $x = 13$'], errorEn: 1, explicacion: 'Olvidó operar la columna de términos independientes: $8 - 2 \\cdot 5 = -2$, así que $-y = -2$, $y = 3$ y $x = 2$.' },
    resumen: ['La matriz ampliada guarda solo los números del sistema.', 'Las operaciones de fila no cambian las soluciones.', 'Gauss: escalonar y sustituir; Gauss-Jordan: llegar a la identidad.', 'Rouché–Frobenius compara rangos para clasificar.', 'En un SCI la solución lleva parámetros.'],
    proxima: { titulo: 'Determinantes, inversa y Leontief', href: '/temas/8/determinantes-inversa-leontief/', descripcion: 'Un número que dice si una matriz se puede invertir, y la economía de un país en una ecuación.' },
    verify: ['L8.2.p1', 'L8.2.err'],
  },
  {
    tema: 8, slug: 'determinantes-inversa-leontief', sesion: 3, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '6.6–6.7',
    titulo: 'Determinantes, matriz inversa y modelo de Leontief',
    subtitulo: 'Determinantes, matriz inversa, regla de Cramer y el modelo de Leontief.',
    libroBase: `${HAE} Secciones 6.6 «Inversas» (pp. 263–270) y 6.7 «Análisis de insumo-producto de Leontief» (pp. 271–274). ${ARYA} Secciones 9-1, 9-2, 9-4 y 9-5, pp. 355–368 y 380–393.`,
    objetivos: ['Calcular determinantes 2×2 y 3×3 (Sarrus y cofactores).', 'Interpretarlos geométricamente (área y volumen).', 'Saber que $A$ es invertible si y solo si $|A| \\neq 0$.', 'Calcular la inversa (fórmula 2×2, Gauss-Jordan sobre $[A|I]$).', 'Resolver sistemas con la inversa y con la regla de Cramer.', 'Aplicar el modelo insumo-producto de Leontief $X = (I - A)^{-1}D$.'],
    paraEmpezar: 'Para producir electricidad hace falta acero, y para producir acero hace falta electricidad. ¿Cuánto debe producir cada sector para que, además, sobre lo que piden los consumidores?',
    introduccion: 'Con números, para resolver $ax = b$ se divide entre $a$ (si $a \\neq 0$). Con matrices no se divide: se multiplica por la **inversa**, que existe solo si un número, el **determinante**, no es cero.',
    pregunta: '¿Cuándo se puede «deshacer» una matriz y cómo se usa eso para resolver sistemas y modelos económicos?',
    bloques: [
      {
        titulo: 'Determinantes', promesa: 'Un número que mide área y decide la invertibilidad.',
        items: [
          { k: 'caja', etiqueta: 'Fórmulas', t: ['2×2: $\\begin{vmatrix} a & b \\\\ c & d \\end{vmatrix} = ad - bc$.', '3×3: regla de Sarrus (tres diagonales hacia abajo menos tres hacia arriba) o desarrollo por cofactores.', '**Propiedad:** $|A| = 0$ ⇔ filas dependientes ⇔ $A$ no es invertible.'] },
          { k: 'viz', id: 'determinante-area' },
          { k: 'ejemplo2', titulo: 'Un determinante 3×3 por Sarrus', enunciado: 'Calcula $\\begin{vmatrix} 2 & 1 & 3 \\\\ 0 & -1 & 4 \\\\ 1 & 2 & 0 \\end{vmatrix}$.', pasos: [{ expr: 'Diagonales hacia abajo: $2(-1)(0) + 1 \\cdot 4 \\cdot 1 + 3 \\cdot 0 \\cdot 2 = 0 + 4 + 0 = 4$' }, { expr: 'Diagonales hacia arriba: $3(-1)(1) + 2 \\cdot 4 \\cdot 2 + 1 \\cdot 0 \\cdot 0 = -3 + 16 + 0 = 13$' }, { expr: '$|A| = 4 - 13 = -9$' }], resultado: '$|A| = -9$', economica: false, interpretacion: 'Como $|A| \\neq 0$, la matriz es invertible. En 2×2, el determinante de las columnas $(3, 1)$ y $(1, 2)$ es 5: el área de su paralelogramo.', verify: ['T8.EJ6p', 'T8.EJ6a', 'T8.EJ6b'] },
        ],
      },
      {
        titulo: 'Inversa y regla de Cramer', promesa: 'Resolver $AX = B$ con $X = A^{-1}B$.',
        items: [
          { k: 'caja', etiqueta: 'Regla', t: ['2×2: $A^{-1} = \\dfrac{1}{|A|}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$.', 'En general: $[A \\mid I] \\to [I \\mid A^{-1}]$ por Gauss-Jordan.', 'Cramer: $x_i = \\Delta_i / \\Delta$, donde $\\Delta_i$ sustituye la columna $i$ por $B$.'] },
          { k: 'ejemplo2', titulo: 'Resolver con la inversa', enunciado: 'Resuelve $2x + y = 7$, $5x + 3y = 18$ usando $A^{-1}$.', pasos: [{ expr: '$A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$, $|A| = 6 - 5 = 1$' }, { expr: '$A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$' }, { expr: '$X = A^{-1}B = (3\\cdot7 - 18,\\; -5\\cdot7 + 2\\cdot18) = (21 - 18,\\; -35 + 36) = (3, 1)$' }], resultado: '$x = 3$, $y = 1$', economica: false, verify: ['T8.EJ7p', 'T8.EJ7a', 'T8.EJ7b'] },
          { k: 'ejemplo2', titulo: 'Inversa 3×3 por Gauss-Jordan', enunciado: 'Halla la inversa de $A = \\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 1 & 4 \\\\ 5 & 6 & 0 \\end{pmatrix}$.', pasos: [{ expr: '$|A| = 1 \\neq 0$', why: 'Existe la inversa.' }, { expr: 'Partimos de $[A \\mid I]$. $F_3 \\leftarrow F_3 - 5F_1$: $(0, -4, -15 \\mid -5, 0, 1)$' }, { expr: '$F_3 \\leftarrow F_3 + 4F_2$: $(0, 0, 1 \\mid -5, 4, 1)$' }, { expr: '$F_2 \\leftarrow F_2 - 4F_3$: $(0, 1, 0 \\mid 20, -15, -4)$; $F_1 \\leftarrow F_1 - 3F_3$: $(1, 2, 0 \\mid 16, -12, -3)$' }, { expr: '$F_1 \\leftarrow F_1 - 2F_2$: $(1, 0, 0 \\mid -24, 18, 5)$' }, { expr: '$A^{-1} = \\begin{pmatrix} -24 & 18 & 5 \\\\ 20 & -15 & -4 \\\\ -5 & 4 & 1 \\end{pmatrix}$' }, { expr: 'Comprobación: $AA^{-1} = I$ ✓' }], resultado: '$A^{-1}$ como arriba', economica: false, interpretacion: 'En cambio $\\begin{pmatrix} 2 & 1 & 1 \\\\ 1 & 1 & 0 \\\\ 1 & 0 & 1 \\end{pmatrix}$ tiene determinante 0 y no tiene inversa.', verify: ['T8.EJ7f', 'T8.EJ7c', 'T8.EJ7d', 'T8.EJ7e'] },
          { k: 'ejemplo2', titulo: 'Regla de Cramer', enunciado: 'Resuelve $3x - 2y = 4$, $x + 4y = 6$.', pasos: [{ expr: '$\\Delta = \\begin{vmatrix} 3 & -2 \\\\ 1 & 4 \\end{vmatrix} = 3 \\cdot 4 - (-2) \\cdot 1 = 14$' }, { expr: '$\\Delta_x = \\begin{vmatrix} 4 & -2 \\\\ 6 & 4 \\end{vmatrix} = 16 + 12 = 28$; $\\Delta_y = \\begin{vmatrix} 3 & 4 \\\\ 1 & 6 \\end{vmatrix} = 18 - 4 = 14$' }, { expr: '$x = 28/14 = 2$; $y = 14/14 = 1$' }], resultado: '$x = 2$, $y = 1$', economica: false, interpretacion: 'Cramer es cómoda en sistemas cuadrados pequeños (2×2, 3×3) con $\\Delta \\neq 0$.', verify: ['T8.EJ8p', 'T8.EJ8a', 'T8.EJ8b', 'T8.EJ8c'] },
        ],
      },
      {
        titulo: 'El modelo de Leontief', promesa: 'Producción total = consumo intermedio + demanda final.',
        items: [
          { k: 'caja', etiqueta: 'Modelo', t: ['Matriz de coeficientes técnicos $A$: $a_{ij}$ es lo que el sector $i$ aporta por cada unidad producida por $j$.', '$X = AX + D \\Rightarrow (I - A)X = D \\Rightarrow X = (I - A)^{-1}D$.'] },
          { k: 'viz', id: 'leontief' },
          { k: 'ejemplo2', titulo: 'Una economía de dos sectores', enunciado: 'Con $A = \\begin{pmatrix} 0.2 & 0.3 \\\\ 0.4 & 0.1 \\end{pmatrix}$ (energía, manufactura) y demanda final $D = (120, 90)$, ¿cuánto debe producir cada sector?', pasos: [{ expr: '$I - A = \\begin{pmatrix} 0.8 & -0.3 \\\\ -0.4 & 0.9 \\end{pmatrix}$, $|I - A| = 0.8 \\cdot 0.9 - 0.3 \\cdot 0.4 = 0.72 - 0.12 = 0.6$' }, { expr: '$(I - A)^{-1} = \\dfrac{1}{0.6}\\begin{pmatrix} 0.9 & 0.3 \\\\ 0.4 & 0.8 \\end{pmatrix}$' }, { expr: '$X = \\dfrac{1}{0.6}(0.9 \\cdot 120 + 0.3 \\cdot 90,\\; 0.4 \\cdot 120 + 0.8 \\cdot 90) = \\dfrac{1}{0.6}(135, 120) = (225, 200)$' }, { expr: 'Comprobación: $225 - (45 + 60) = 120$ ✓; $200 - (90 + 20) = 90$ ✓' }], resultado: 'Energía 225 y manufactura 200 (unidades monetarias)', interpretacion: 'Para servir 120 de energía a los consumidores hay que producir 225, porque la propia economía consume el resto.', verify: ['T8.EJ9p', 'T8.EJ9'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\begin{vmatrix} 3 & 1 \\\\ 2 & 4 \\end{vmatrix}$ y la inversa de esa matriz.', correccion: '$|A| = 12 - 2 = 10$; $A^{-1} = \\frac{1}{10}\\begin{pmatrix} 4 & -1 \\\\ -2 & 3 \\end{pmatrix}$.' },
      { enunciado: '2. ¿Tiene inversa $\\begin{pmatrix} 2 & 4 \\\\ 1 & 2 \\end{pmatrix}$?', correccion: 'No: $|A| = 4 - 4 = 0$ (la primera fila es el doble de la segunda).' },
    ],
    mapa: [{ concepto: 'Det 2×2', formula: '$ad - bc$' }, { concepto: 'Invertible', formula: '$|A| \\neq 0$' }, { concepto: 'Inversa 2×2', formula: '$\\frac{1}{|A|}\\begin{pmatrix} d & -b \\\\ -c & a \\end{pmatrix}$' }, { concepto: 'Cramer', formula: '$x_i = \\Delta_i/\\Delta$' }, { concepto: 'Leontief', formula: '$X = (I - A)^{-1}D$' }],
    caso: { empresa: 'INE', titulo: 'Las tablas input-output de la economía española', modelo: 'El INE publica tablas que dicen cuánto compra cada rama de actividad a las demás. Con ellas se construye $A$ y se calcula $(I - A)^{-1}$. Las cifras de los ejercicios son ilustrativas.', decision: 'Estimar cuánto debe crecer la producción de cada rama si sube la demanda final de una de ellas (por ejemplo, el turismo).', pregunta: '¿Por qué la producción total de un sector es mayor que su demanda final?' },
    aplicacion: [{ pregunta: '¿Qué dice el determinante en la práctica?', respuesta: 'Si un sistema cuadrado tiene solución única (|A| ≠ 0) o si las ecuaciones son redundantes o contradictorias.' }, { pregunta: '¿Para qué sirve $(I - A)^{-1}$?', respuesta: 'Cada columna dice cuánto debe producir toda la economía para entregar una unidad más de demanda final de un sector: los multiplicadores.' }],
    curiosidad: { titulo: 'Leontief y los primeros ordenadores', t: 'Wassily Leontief recibió el Nobel de Economía en 1973 por el análisis input-output. Para sus modelos de la economía estadounidense recurrió a algunos de los primeros ordenadores de Harvard: invertir una matriz grande a mano era imposible. Los determinantes, por cierto, los descubrieron por separado Seki Takakazu (Japón, 1683) y Leibniz (1693); la regla de Cramer se publicó en 1750.' },
    errores: [
      { error: '$\\det(A + B) = \\det A + \\det B$.', porque: 'Se aplica la linealidad sin pensar.', evitar: 'Sí se cumple $\\det(AB) = \\det A \\cdot \\det B$; con la suma, no.' },
      { error: 'Intentar invertir con $|A| = 0$.', porque: 'No se calcula el determinante antes.', evitar: 'Primero $|A|$; si es 0, no hay inversa.' },
      { error: 'En la fórmula 2×2, cambiar de signo la diagonal principal.', porque: 'Se confunden las dos diagonales.', evitar: 'Se **intercambian** $a$ y $d$; se **cambian de signo** $b$ y $c$.' },
      { error: 'En Leontief, resolver $AX = D$.', porque: 'Se olvida el consumo intermedio.', evitar: 'La ecuación es $(I - A)X = D$.' },
    ],
    resumen: ['$|A| = ad - bc$ en 2×2; Sarrus en 3×3.', '$A$ es invertible si y solo si $|A| \\neq 0$.', '$X = A^{-1}B$ resuelve un sistema cuadrado compatible determinado.', 'Cramer: cocientes de determinantes.', 'Leontief: $X = (I - A)^{-1}D$.'],
    proxima: { titulo: 'Repaso del curso', href: '/examen/', descripcion: 'Pon a prueba todo lo visto con un examen de práctica cronometrado.' },
    verify: ['L8.3.p1', 'L8.3.p2'],
  },
];

import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t5: Leccion[] = [
  {
    tema: 5, slug: 'extremos-concavidad', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '13.1–13.3',
    titulo: 'Extremos relativos, extremos absolutos y concavidad',
    subtitulo: 'Cómo usar la primera y la segunda derivada para saber, con certeza matemática, dónde una función alcanza su mejor (o peor) valor y qué forma tiene su gráfica.',
    libroBase: `${HAE} Capítulo 13, secciones 13.1 a 13.3, «Extremos relativos», «Extremos absolutos en un intervalo cerrado» y «Concavidad», pp. 566–586.`,
    objetivos: [
      'Determinar cuándo una función es creciente o decreciente a partir del signo de su primera derivada.',
      'Encontrar los valores críticos y aplicar la prueba de la primera derivada para localizar extremos relativos.',
      'Aplicar el teorema del valor extremo y el procedimiento de tres pasos para hallar extremos absolutos en un intervalo cerrado.',
      'Determinar la concavidad a partir del signo de la segunda derivada.',
      'Encontrar los puntos de inflexión, distinguiendo un candidato de un punto de inflexión real.',
      'Combinar crecimiento, extremos y concavidad para trazar la gráfica completa de una función.',
      'Interpretar económicamente los extremos absolutos y la concavidad.',
    ],
    paraEmpezar: '¿Cómo sabe una empresa que ha encontrado su punto óptimo?',
    introduccion: 'Subir el precio, ver que el beneficio mejora y concluir que se ha llegado al óptimo es un error clásico: puede ser solo una mejora local. En el Tema 4 aprendimos a calcular derivadas. Hoy las leemos: el signo de $f\'$ dice si la función sube o baja, y el signo de $f\'\'$ dice cómo se curva.',
    pregunta: '¿Qué me dice la derivada sobre la forma y los extremos de una función, y cómo distingo el mejor valor posible de una simple mejora local?',
    bloques: [
      {
        titulo: 'Crecimiento y extremos relativos', promesa: 'El signo de f′ dibuja el mapa de subidas y bajadas.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Creciente y decreciente', t: ['Si $f\'(x) > 0$ en un intervalo, $f$ es creciente en él; si $f\'(x) < 0$, es decreciente.', 'Un **valor crítico** es un $a$ del dominio con $f\'(a) = 0$ o con $f\'(a)$ inexistente.'] },
          { k: 'practica', items: ['Los valores críticos parten la recta en intervalos; en cada uno $f\'$ tiene signo constante.', 'Basta probar un punto por intervalo («prueba $x = -4$») para conocer el signo.', 'Un máximo relativo es la cima de una colina, no necesariamente el punto más alto de toda la gráfica.'] },
          { k: 'caja', etiqueta: 'Regla', titulo: 'Prueba de la primera derivada', t: 'Si $f\'$ cambia de $-$ a $+$ en $a$, hay un **mínimo relativo**; si cambia de $+$ a $-$, un **máximo relativo**. Si no cambia de signo, no hay extremo.' },
          { k: 'viz', id: 'trazado-curvas' },
          { k: 'ejemplo', desde: 'E5.1', titulo: 'Intervalos de crecimiento y extremos relativos', economica: false, interpretacion: 'La función sube hasta $x = 1$, baja hasta $x = 3$ y vuelve a subir. El máximo relativo (5) no es el valor más alto de la función: para $x$ grande, $f$ crece sin límite.' },
          { k: 'adv', t: 'Un valor crítico es solo un candidato. $f(x) = x^3$ tiene $f\'(0) = 0$ y no tiene extremo en 0: la derivada no cambia de signo.' },
        ],
      },
      {
        titulo: 'Extremos absolutos en un intervalo cerrado', promesa: 'Tres pasos y una comparación: los extremos del intervalo también compiten.',
        items: [
          { k: 'caja', etiqueta: 'Teorema', titulo: 'Del valor extremo', t: 'Si $f$ es continua en $[a, b]$, alcanza en ese intervalo un máximo absoluto y un mínimo absoluto.' },
          { k: 'caja', etiqueta: 'Regla', titulo: 'Procedimiento de 3 pasos', t: ['1. Halla los valores críticos de $f$ en $(a, b)$.', '2. Evalúa $f$ en esos valores y en los extremos $a$ y $b$.', '3. El mayor valor es el máximo absoluto; el menor, el mínimo absoluto.'] },
          { k: 'viz', id: 'absolutos-intervalo' },
          { k: 'ejemplo', desde: 'E5.4', titulo: 'Extremos absolutos con un valor crítico interior', economica: false, interpretacion: 'El mínimo absoluto está en el valor crítico, pero el máximo absoluto está en un extremo del intervalo, donde $f\'$ no se anula. Sin el paso 2 completo lo habríamos perdido.' },
          { k: 'adv', t: 'El procedimiento solo vale para funciones continuas en un intervalo **cerrado**. En $(0, \\infty)$ o con una discontinuidad puede no haber máximo absoluto.' },
        ],
      },
      {
        titulo: 'Concavidad y puntos de inflexión', promesa: 'El signo de f″ dice hacia dónde se curva la gráfica.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Concavidad', t: ['Si $f\'\'(x) > 0$ en un intervalo, $f$ es cóncava hacia arriba (∪); si $f\'\'(x) < 0$, cóncava hacia abajo (∩).', 'Un **punto de inflexión** es un punto de la gráfica donde la concavidad cambia.'] },
          { k: 'practica', items: ['Cóncava hacia arriba: las pendientes aumentan (f′ crece).', 'En economía, cóncava hacia abajo suele significar rendimientos decrecientes: cada euro invertido aporta menos que el anterior.', 'Los candidatos a inflexión son los $x$ con $f\'\'(x) = 0$ o $f\'\'$ inexistente.'] },
          { k: 'ejemplo', desde: 'E5.5', titulo: 'Concavidad y punto de inflexión', economica: false },
          { k: 'adv', t: '$f\'\'(a) = 0$ **no** garantiza un punto de inflexión: hace falta que $f\'\'$ cambie de signo. En $y = x^4$, $y\'\'(0) = 0$ y la curva es ∪ a ambos lados.' },
        ],
      },
      {
        titulo: 'Trazado completo de curvas', promesa: 'El mapa de fórmulas: crecimiento, extremos, concavidad e inflexión en una sola tabla.',
        items: [
          { k: 'p', t: 'Para trazar una curva a mano: (1) dominio e intersecciones; (2) $f\'$, valores críticos y tabla de signos; (3) extremos relativos; (4) $f\'\'$, concavidad e inflexión; (5) puntos clave y dibujo. Vuelve al explorable del Bloque 1 y elige $y = 2x^3 - 9x^2 + 12x$: verás máximo relativo 5 en $x = 1$, mínimo relativo 4 en $x = 2$ e inflexión en $(3/2,\\, 9/2)$.' },
          { k: 'casio', ruta: 'MENU → Tabla → f(x) → Inicio −1, Fin 4, Paso 0.5: comprueba los valores de la tabla de signos.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Determina los intervalos de crecimiento y los extremos relativos de $f(x) = x^3 - 12x + 1$.', correccion: '$f\'(x) = 3x^2 - 12 = 0 \\Rightarrow x = \\pm 2$. Crece en $(-\\infty, -2)$ y $(2, \\infty)$, decrece en $(-2, 2)$. Máximo relativo $f(-2) = 17$; mínimo relativo $f(2) = -15$.' },
      { enunciado: '2. Halla los extremos absolutos de $f(x) = x^2 - 8x + 10$ en $[0, 6]$.', correccion: 'Valor crítico $x = 4$: $f(4) = -6$. Extremos: $f(0) = 10$, $f(6) = -2$. Máximo absoluto 10 en $x = 0$; mínimo absoluto −6 en $x = 4$.' },
      { enunciado: '3. Halla los puntos de inflexión de $y = x^4 - 24x^2$.', correccion: '$y\'\' = 12x^2 - 48 = 0 \\Rightarrow x = \\pm 2$, y $y\'\'$ cambia de signo en ambos. Puntos de inflexión $(-2, -80)$ y $(2, -80)$.' },
    ],
    consolidacion: {
      repaso: ['$f\' > 0$ ⇒ crece; $f\' < 0$ ⇒ decrece.', 'Extremo relativo ⇔ $f\'$ cambia de signo en un valor crítico.', 'Absolutos en $[a,b]$: críticos interiores + extremos del intervalo.', 'Inflexión ⇔ $f\'\'$ cambia de signo (no basta $f\'\' = 0$).'],
      debate: ['¿Por qué un directivo que solo mira «si subir el precio mejora el beneficio» puede quedarse en un óptimo local?', '¿Qué significa económicamente que el coste total sea cóncavo hacia arriba?'],
    },
    mapa: [
      { concepto: 'Crecimiento', formula: '$f\'(x) > 0$' }, { concepto: 'Decrecimiento', formula: '$f\'(x) < 0$' },
      { concepto: 'Valor crítico', formula: '$f\'(a) = 0$ o no existe' }, { concepto: 'Prueba de la 1.ª derivada', formula: '$-\\to+$: mín. · $+\\to-$: máx.' },
      { concepto: 'Absolutos en [a, b]', formula: 'comparar $f$(críticos), $f(a)$, $f(b)$' }, { concepto: 'Concavidad', formula: '$f\'\' > 0$: ∪ · $f\'\' < 0$: ∩' },
      { concepto: 'Inflexión', formula: '$f\'\'$ cambia de signo' },
    ],
    caso: { empresa: 'Netflix', titulo: 'Precio de suscripción dentro de un rango de mercado', modelo: 'Beneficio mensual (miles de €) $B(p) = -40p^2 + 1000p - 2000$ para un precio $p \\in [8, 15]$ €.', decision: '$B\'(p) = -80p + 1000 = 0 \\Rightarrow p = 12.5$. Comparando $B(8) = 3440$, $B(12.5) = 4250$ y $B(15) = 4000$, el precio óptimo es 12.50 €.', pregunta: 'Si la regulación fijara un precio máximo de 11 €, ¿dónde estaría el óptimo? ¿Por qué?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve la prueba de la primera derivada en la gestión?', respuesta: 'Para saber si un cambio de producción o precio mejora o empeora el resultado, y dónde deja de hacerlo.' },
      { pregunta: '¿Por qué importan los extremos del intervalo?', respuesta: 'Las restricciones reales (capacidad, presupuesto) crean intervalos cerrados; a menudo el óptimo está en el límite.' },
      { pregunta: '¿Qué aporta la concavidad?', respuesta: 'Indica rendimientos crecientes o decrecientes: si cada unidad extra aporta más o menos que la anterior.' },
    ],
    curiosidad: { titulo: 'El tonelero, el barril de vino y el nacimiento de la optimización', t: 'En 1613 Johannes Kepler compró vino para su boda y le llamó la atención cómo el comerciante medía el volumen de los barriles con una vara. Estudiando qué forma de barril da más volumen para una misma medida, escribió *Nova stereometria doliorum vinariorum* (1615) y observó que cerca del máximo el volumen apenas cambia: la idea, siglo y medio antes del cálculo moderno, de que en un óptimo la variación se anula.' },
    errores: [
      { error: 'Confundir un extremo relativo con el absoluto.', porque: 'Se detiene el análisis en el primer valor crítico.', evitar: 'En un intervalo cerrado compara siempre todos los candidatos.' },
      { error: 'Olvidar evaluar $f$ en $a$ y $b$.', porque: 'Allí $f\'$ no tiene por qué anularse.', evitar: 'Escribe el paso 2 completo: críticos **y** extremos.' },
      { error: 'Concluir que $f\'\'(a) = 0$ implica inflexión.', porque: 'Se confunde candidato con punto de inflexión.', evitar: 'Comprueba el cambio de signo de $f\'\'$ con puntos de prueba.' },
      { error: 'Aplicar los 3 pasos a un intervalo abierto o a una función discontinua.', porque: 'El teorema del valor extremo exige continuidad en $[a, b]$.', evitar: 'Comprueba las hipótesis antes de aplicar el procedimiento.' },
    ],
    encuentra: { enunciado: 'Extremos absolutos de $f(x) = x^2 - 4x + 5$ en $[1, 4]$.', lineas: ['$f\'(x) = 2x - 4 = 0 \\Rightarrow x = 2$', '$f(2) = 1$', 'Como solo hay un valor crítico, el máximo absoluto también está en $x = 2$', 'Mínimo absoluto 1 en $x = 2$'], errorEn: 2, explicacion: 'Faltó evaluar los extremos: $f(1) = 2$ y $f(4) = 5$. El máximo absoluto es 5 en $x = 4$, no en el valor crítico.' },
    resumen: ['El signo de $f\'$ da crecimiento y decrecimiento.', 'Los extremos relativos se clasifican con la prueba de la primera derivada.', 'En $[a, b]$ los extremos absolutos se buscan entre críticos y extremos del intervalo.', 'El signo de $f\'\'$ da la concavidad; la inflexión exige cambio de signo.', 'La tabla de signos (mapa de fórmulas) resume todo el trazado.'],
    proxima: { titulo: 'Prueba de la segunda derivada y optimización aplicada', href: '/temas/5/segunda-derivada-optimizacion/', descripcion: 'Problemas de máximos y mínimos en la gestión empresarial: la guía de 5 pasos.' },
    verify: ['L5.1.p1', 'L5.1.p2', 'L5.1.p3', 'L5.1.caso', 'L5.1.err'],
  },
  {
    tema: 5, slug: 'segunda-derivada-optimizacion', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '13.4, 13.6',
    titulo: 'Prueba de la segunda derivada y aplicación de máximos y mínimos',
    subtitulo: 'De la teoría de extremos a las decisiones reales de gestión: cuánta cerca comprar, cuánto pedir a la vez y qué precio cobrar para maximizar el beneficio.',
    libroBase: `${HAE} Capítulo 13, secciones 13.4 «Prueba de la segunda derivada» y 13.6 «Aplicación de máximos y mínimos», pp. 587–589 y 599–610.`,
    objetivos: [
      'Aplicar la prueba de la segunda derivada y reconocer cuándo NO es aplicable.',
      'Usar que un único extremo relativo de una función continua es también absoluto.',
      'Seguir la guía de 5 pasos para resolver problemas aplicados de máximos y mínimos.',
      'Plantear y resolver problemas de minimización de costes (cercado, coste promedio, tamaño del lote).',
      'Plantear y resolver problemas de maximización de ingresos y beneficio.',
      'Aplicar el principio económico IM = CM en el beneficio máximo.',
      'Interpretar gráficamente estos modelos de optimización.',
    ],
    paraEmpezar: 'Una empresa sabe que existe un óptimo. ¿Cómo lo encuentra?',
    introduccion: 'Hasta ahora usamos la derivada para **describir** una curva. Hoy la usamos para **decidir**. Y aprendemos un atajo, la segunda derivada, para clasificar extremos sin construir la tabla de signos completa.',
    pregunta: '¿Cuándo puedo clasificar un extremo con solo mirar el signo de $f\'\'$, y cómo convierto un problema de negocio en una función que pueda derivar?',
    bloques: [
      {
        titulo: 'La prueba de la segunda derivada', promesa: 'Un atajo para clasificar, con una excepción importante.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Prueba de la segunda derivada', t: ['Si $f\'(a) = 0$ y $f\'\'(a) < 0$, hay un **máximo relativo** en $a$.', 'Si $f\'(a) = 0$ y $f\'\'(a) > 0$, hay un **mínimo relativo** en $a$.', 'Si $f\'\'(a) = 0$, la prueba **no es aplicable**: vuelve a la primera derivada.'] },
          { k: 'ejemplo', desde: 'E5.2', titulo: 'La prueba de la segunda derivada, paso a paso', economica: false, otrasVias: [{ titulo: 'Primera derivada', pasos: [{ expr: '$f\'(x) = 6(x + 2)(x - 1)$' }, { expr: 'Prueba $x = -3$: $f\' > 0$; $x = 0$: $f\' < 0$; $x = 2$: $f\' > 0$' }, { expr: '$+ \\to -$ en $x = -2$: máximo; $- \\to +$ en $x = 1$: mínimo ✓' }] }] },
          { k: 'viz', id: 'prueba-primera-vs-segunda' },
          { k: 'adv', t: '$f\'\'(a) = 0$ no significa «no hay extremo». Significa «esta prueba no decide». En $y = x^4$ hay un mínimo en 0 aunque $y\'\'(0) = 0$.' },
          { k: 'caja', etiqueta: 'Propiedad', titulo: 'Único extremo ⇒ absoluto', t: 'Si $f$ es continua en un intervalo y tiene en él un único extremo relativo, ese extremo es también absoluto en el intervalo.' },
        ],
      },
      {
        titulo: 'La guía de 5 pasos', promesa: 'Cómo convertir un enunciado en una función de una variable.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Guía de 5 pasos', t: ['**Paso 1:** dibuje un diagrama si aplica.', '**Paso 2:** formule la función a optimizar.', '**Paso 3:** redúzcala a una sola variable y señale el dominio.', '**Paso 4:** halle los valores críticos y clasifíquelos, sin olvidar los extremos del dominio.', '**Paso 5:** responda la pregunta del enunciado.'] },
          { k: 'viz', id: 'guia-5-pasos' },
          { k: 'viz', id: 'cerca-optima' },
          { k: 'adv', t: 'No derives una expresión que todavía depende de dos variables. El paso 3 (usar la restricción) va siempre antes de derivar.' },
        ],
      },
      {
        titulo: 'Minimizar costes', promesa: 'Coste promedio y tamaño económico del lote.',
        items: [
          { k: 'p', t: 'El **coste promedio** es $\\bar c(q) = c(q)/q$. Se minimiza derivando $\\bar c$, no $c$.' },
          { k: 'ejemplo', desde: 'E5.8', titulo: 'Minimización del coste promedio', otrasVias: [{ titulo: 'CMg = c̄ en el mínimo', pasos: [{ expr: '$c\'(q) = q + 20$ (coste marginal)' }, { expr: 'En el mínimo de $\\bar c$ se cumple $c\'(q) = \\bar c(q)$' }, { expr: '$c\'(50) = 70 = \\bar c(50)$ ✓' }] }] },
          { k: 'viz', id: 'lote-economico' },
          { k: 'ejemplo', desde: 'E5.10', titulo: 'Tamaño económico del lote' },
        ],
      },
      {
        titulo: 'Maximizar ingresos y beneficio', promesa: 'El ingreso como área, y el principio IM = CM.',
        items: [
          { k: 'viz', id: 'ingreso-rectangulo' },
          { k: 'ejemplo', desde: 'E5.7', titulo: 'Maximización del ingreso con una cuota variable' },
          { k: 'caja', etiqueta: 'Principio económico', titulo: 'IM = CM', t: 'El beneficio $B = r - c$ es máximo donde $B\'(q) = 0$, es decir, donde el ingreso marginal iguala al coste marginal: $r\'(q) = c\'(q)$ (con $B\'\' < 0$).' },
          { k: 'viz', id: 'im-igual-cm' },
          { k: 'ejemplo', desde: 'E5.9', titulo: 'Beneficio máximo de un monopolista', otrasVias: [{ titulo: 'IM = CM', pasos: [{ expr: '$r = 180q - 3q^2 \\Rightarrow IM = 180 - 6q$' }, { expr: '$CM = 2q + 20$' }, { expr: '$180 - 6q = 2q + 20 \\Rightarrow q = 20$ ✓' }] }] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Clasifica con la segunda derivada los extremos relativos de $y = x^3 - 27x + 4$.', correccion: '$y\' = 3x^2 - 27 = 0 \\Rightarrow x = \\pm 3$; $y\'\' = 6x$. En $x = 3$: $y\'\' = 18 > 0$, mínimo $y(3) = -50$. En $x = -3$: $y\'\' = -18 < 0$, máximo $y(-3) = 58$.' },
      { enunciado: '2. Con 400 m de valla se cerca un terreno rectangular junto a un muro (ese lado no se valla). Halla las dimensiones de área máxima.', correccion: '$2x + y = 400$, $A(x) = x(400 - 2x)$. $A\'(x) = 400 - 4x = 0 \\Rightarrow x = 100$, $y = 200$; $A\'\' = -4 < 0$. Área máxima 20 000 m².' },
      { enunciado: '3. Para $c(q) = q^2/2 + 8q + 200$, halla el nivel de producción que minimiza el coste promedio.', correccion: '$\\bar c(q) = q/2 + 8 + 200/q$; $\\bar c\'(q) = 1/2 - 200/q^2 = 0 \\Rightarrow q = 20$; $\\bar c(20) = 28$ €/unidad.' },
    ],
    consolidacion: {
      repaso: ['$f\'\'(a) < 0$: máx.; $f\'\'(a) > 0$: mín.; $f\'\'(a) = 0$: no decide.', 'Guía de 5 pasos: diagrama, función, una variable con dominio, críticos y extremos, respuesta.', 'Beneficio máximo: IM = CM.'],
      debate: ['¿Por qué el coste promedio mínimo coincide con el punto donde CMg = c̄?', '¿Qué ocurre con el precio y la cantidad cuando se impone un impuesto por unidad a un monopolista?'],
    },
    mapa: [
      { concepto: '2.ª derivada', formula: '$f\'\'(a) < 0$ máx · $> 0$ mín · $= 0$ ?' }, { concepto: 'Único extremo', formula: '⇒ absoluto' },
      { concepto: 'Coste promedio', formula: '$\\bar c = c/q$' }, { concepto: 'Ingreso', formula: '$r = p\\cdot q$' },
      { concepto: 'Beneficio', formula: '$B = r - c$' }, { concepto: 'Óptimo', formula: '$IM = CM$' },
    ],
    caso: { empresa: 'Mercadona', titulo: 'Tamaño óptimo de pedido de un producto de alta rotación', modelo: 'Demanda anual 3600 unidades, 50 € por pedido, 1 € por unidad y año de almacenaje: $C(q) = 180\\,000/q + q/2$.', decision: '$C\'(q) = -180\\,000/q^2 + 1/2 = 0 \\Rightarrow q = 600$: 6 pedidos al año, coste mínimo 600 €.', pregunta: 'Si el coste de almacenaje se duplicara, ¿convendría pedir más o menos cada vez?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve la guía de 5 pasos?', respuesta: 'Para traducir cualquier decisión de «cuánto» (producir, pedir, cobrar) en una función de una variable que se pueda optimizar.' },
      { pregunta: '¿Por qué IM = CM?', respuesta: 'Mientras una unidad extra aporte más ingreso que coste, conviene producirla; el óptimo está donde dejan de compensar.' },
      { pregunta: '¿Por qué minimizar el coste promedio y no el total?', respuesta: 'El total siempre crece con la producción; el promedio indica la escala más eficiente.' },
    ],
    curiosidad: { titulo: 'La curva de Laffer: optimización en una servilleta', t: 'En 1974 el economista Arthur Laffer dibujó en una servilleta de un restaurante de Washington una curva de recaudación: con un tipo del 0 % y del 100 % se recauda cero, así que en medio debe haber un máximo. El argumento matemático es el del teorema del valor extremo; dónde está ese máximo en la realidad es una cuestión empírica muy debatida.' },
    errores: [
      { error: 'Aplicar la segunda derivada con $f\'\'(a) = 0$ y concluir que no hay extremo.', porque: 'Se interpreta «no aplicable» como «no hay».', evitar: 'Con $f\'\'(a) = 0$, vuelve a la prueba de la primera derivada.' },
      { error: 'Derivar una expresión que depende de dos variables.', porque: 'Se salta el paso 3 de la guía.', evitar: 'Usa la restricción para dejar una sola variable antes de derivar.' },
      { error: 'Olvidar comparar con los extremos del dominio.', porque: 'Se supone que el valor crítico siempre gana.', evitar: 'En intervalos cerrados, evalúa también los extremos.' },
      { error: 'Confundir marginal con promedio.', porque: 'Los dos son «por unidad».', evitar: 'Marginal = derivada ($c\'$); promedio = cociente ($c/q$).' },
    ],
    resumen: ['La segunda derivada clasifica rápido, salvo cuando $f\'\'(a) = 0$.', 'Un único extremo relativo en un intervalo es absoluto.', 'La guía de 5 pasos convierte problemas de gestión en funciones de una variable.', 'El coste promedio mínimo cumple CMg = c̄.', 'El beneficio máximo cumple IM = CM.'],
    proxima: { titulo: 'Asíntotas y trazado completo', href: '/temas/5/asintotas/', descripcion: 'La pieza que falta en el mapa de fórmulas: qué hace la curva lejos y cerca de los puntos prohibidos.' },
    verify: ['L5.2.p1', 'L5.2.p2', 'L5.2.p3', 'L5.2.caso', 'KIT.R1'],
  },
  {
    tema: 5, slug: 'asintotas', sesion: 3, minutos: 60, fuente: 'propuesto', propuesto: true, haeussler: '13.5',
    titulo: 'Asíntotas y trazado completo',
    subtitulo: 'Qué hace una curva cuando x se acerca a un valor prohibido o se va al infinito, y cómo completa eso el mapa de fórmulas.',
    libroBase: `${HAE} Capítulo 13, sección 13.5 «Asíntotas», pp. 590–598.`,
    objetivos: ['Encontrar asíntotas verticales de funciones racionales.', 'Encontrar asíntotas horizontales con la regla de los términos dominantes.', 'Encontrar asíntotas oblicuas mediante la división de polinomios.', 'Añadir las asíntotas al trazado completo de una curva.', 'Interpretar asíntotas en modelos de coste promedio.'],
    paraEmpezar: '¿Hasta dónde puede bajar el coste por cliente si captamos millones?',
    introduccion: 'En el Tema 3 vimos límites infinitos y límites al infinito. Las asíntotas son su versión gráfica: rectas a las que la curva se pega sin llegar a tocarlas.',
    pregunta: '¿Qué rectas «guían» la gráfica de una función racional, y cómo se encuentran sin dibujar?',
    bloques: [
      {
        titulo: 'Asíntotas verticales y horizontales', promesa: 'Denominador cero y términos dominantes.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Asíntota vertical', t: 'La recta $x = a$ es asíntota vertical si $f(x) \\to \\pm\\infty$ cuando $x \\to a$ por algún lado. En una función racional: el denominador se anula en $a$ y el numerador no.' },
          { k: 'caja', etiqueta: 'Definición', titulo: 'Asíntota horizontal', t: 'La recta $y = b$ es asíntota horizontal si $f(x) \\to b$ cuando $x \\to \\infty$ o $x \\to -\\infty$. Se calcula con los términos dominantes.' },
          { k: 'viz', id: 'asintotas' },
          { k: 'adv', t: 'Si numerador y denominador se anulan a la vez en $a$, puede ser un agujero (discontinuidad evitable), no una asíntota: simplifica primero.' },
        ],
      },
      {
        titulo: 'Asíntotas oblicuas y trazado completo', promesa: 'Cuando el numerador tiene un grado más.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Asíntota oblicua', t: 'Si el grado del numerador es exactamente uno más que el del denominador, divide: $f(x) = mx + n + r(x)/d(x)$. La recta $y = mx + n$ es la asíntota oblicua.' },
          { k: 'ejemplo', desde: 'E5.11', titulo: 'Asíntotas de dos funciones racionales', economica: false },
          { k: 'p', t: 'El mapa de fórmulas del trazado queda: dominio → intersecciones → simetría → **asíntotas** → $f\'$ (crecimiento, extremos) → $f\'\'$ (concavidad, inflexión) → dibujo.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Halla las asíntotas de $f(x) = 3x/(x + 1)$.', correccion: 'Vertical $x = -1$ (el denominador se anula y el numerador vale −3). Horizontal $y = 3$ (términos dominantes $3x/x$).' },
      { enunciado: '2. Halla las asíntotas del coste promedio $\\bar c(q) = 12 + 3000/q$, $q > 0$.', correccion: 'Vertical $q = 0$; horizontal $\\bar c = 12$: con muchísimos clientes, el coste por cliente se acerca al coste variable, 12 €.' },
    ],
    mapa: [{ concepto: 'Vertical', formula: 'denominador $= 0$, numerador $\\neq 0$' }, { concepto: 'Horizontal', formula: '$\\lim_{x\\to\\pm\\infty} f(x) = b$' }, { concepto: 'Oblicua', formula: 'división: $y = mx + n$' }],
    caso: { empresa: 'Telefónica', titulo: 'Coste por cliente de fibra', modelo: 'Coste promedio por cliente $\\bar c(q) = 12 + 3000/q$ (q en miles de clientes, € por cliente).', decision: 'La asíntota $\\bar c = 12$ es el suelo del coste por cliente: ningún volumen lo baja de ahí, así que un precio inferior a 12 € nunca es rentable.', pregunta: '¿Qué parte del coste promedio diluye el volumen y cuál no?' },
    aplicacion: [{ pregunta: '¿Para qué sirven las asíntotas en gestión?', respuesta: 'Para conocer límites: el coste por unidad mínimo alcanzable, la cuota de mercado máxima, o el plazo por debajo del cual un coste se dispara.' }],
    curiosidad: { titulo: 'La palabra que dice «no coinciden»', t: '*Asíntota* viene del griego *asýmptōtos*, «que no coincide». Apolonio de Perga la usó en el siglo III a. C. para las rectas que acompañan a una hipérbola sin cortarla nunca.' },
    errores: [
      { error: 'Poner asíntota vertical donde hay un agujero.', porque: 'No se simplifica la fracción.', evitar: 'Factoriza y simplifica antes de buscar asíntotas verticales.' },
      { error: 'Pensar que la curva nunca corta una asíntota horizontal.', porque: 'Se generaliza el caso vertical.', evitar: 'Una curva puede cruzar su asíntota horizontal para valores moderados de x.' },
    ],
    resumen: ['Vertical: el denominador se anula y el numerador no.', 'Horizontal: términos dominantes.', 'Oblicua: dividir cuando el numerador tiene un grado más.'],
    proxima: { titulo: 'Tema 6 · Diferenciales e integración inmediata', href: '/temas/6/diferenciales-integral-indefinida/', descripcion: 'Se cierra el trazado de curvas. Próxima parada: la integración, el proceso inverso de la derivación.' },
    verify: ['L5.3.p1', 'L5.3.p2'],
  },
];

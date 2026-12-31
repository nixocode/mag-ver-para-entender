import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t3: Leccion[] = [
  {
    tema: 3, slug: 'limites', corto: 'Límites', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '10.1–10.2',
    titulo: 'Límites',
    subtitulo: 'Límites por sustitución, la forma 0/0, límites laterales, límites infinitos y al infinito.',
    libroBase: `${HAE} Capítulo 10, secciones 10.1 «Límites» y 10.2 «Límites (continuación)», pp. 451–468.`,
    objetivos: [
      'Estimar un límite con una tabla de valores por la izquierda y por la derecha.',
      'Calcular límites por sustitución directa y reconocer la forma indeterminada 0/0.',
      'Resolver 0/0 factorizando y simplificando.',
      'Calcular límites laterales y decidir si el límite existe.',
      'Reconocer límites infinitos y asíntotas verticales (forma k/0).',
      'Calcular límites al infinito con la regla de los términos dominantes.',
    ],
    paraEmpezar: '¿Cuánto cuesta producir exactamente 50 unidades si la fórmula no funciona en 50?',
    introduccion: 'A veces una fórmula de coste medio no puede evaluarse en un punto (sale 0/0), pero los valores de alrededor se comportan con total claridad. El límite recoge esa tendencia: lo que importa no es el valor **en** el punto, sino **hacia** dónde van los valores al acercarse.',
    pregunta: '¿Hacia qué valor se acerca $f(x)$ cuando $x$ se acerca a $a$, aunque $f(a)$ no exista?',
    bloques: [
      {
        titulo: 'La idea de límite', promesa: 'Tabla de valores primero: acercarse sin tocar.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Límite', t: '$\\lim_{x \\to a} f(x) = L$ significa que $f(x)$ se acerca tanto como queramos a $L$ cuando $x$ se acerca a $a$ (por ambos lados), sin importar lo que pase **en** $x = a$.' },
          { k: 'viz', id: 'acercarse-sin-tocar' },
          { k: 'practica', items: ['Una tabla con $x = 49.9, 49.99, \\ldots$ y $50.01, 50.1$ da una primera estimación.', 'El valor de $f$ en $a$ (si existe) no cambia el límite.', 'Comprobación con calculadora: sustituye $a \\pm 0.001$.'] },
        ],
      },
      {
        titulo: 'Cálculo de límites: sustituir y factorizar', promesa: 'Si sale 0/0, todavía no has terminado.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Procedimiento', t: ['1. **Sustituir.** Si sale un número, ese es el límite.', '2. Si sale **0/0**, factorizar y simplificar; después sustituir.', '3. Si sale **k/0** ($k \\neq 0$), estudiar los límites laterales: hay asíntota vertical.'] },
          { k: 'viz', id: 'cero-entre-cero' },
          { k: 'ejemplo', desde: 'E3.1', titulo: 'Forma 0/0 por factorización', economica: false, otrasVias: [{ titulo: 'Tabla de valores', pasos: [{ expr: '$x = 2.99$: $f = 3.99$; $x = 3.01$: $f = 4.01$' }, { expr: 'Los valores se acercan a 4 por ambos lados ✓' }] }] },
          { k: 'ejemplo', desde: 'E3.2', titulo: 'Factorizar numerador y denominador', economica: false },
          { k: 'adv', t: '0/0 no es «0» ni «no existe»: es una **forma indeterminada**, una señal de que hay que simplificar.' },
        ],
      },
      {
        titulo: 'Límites laterales', promesa: 'Cuando la izquierda y la derecha no se ponen de acuerdo.',
        items: [
          { k: 'caja', etiqueta: 'Teorema', titulo: 'Existencia del límite', t: '$\\lim_{x \\to a} f(x)$ existe si y solo si existen los dos límites laterales y son iguales.' },
          { k: 'viz', id: 'limites-laterales' },
          { k: 'ejemplo', desde: 'E3.4', titulo: 'Límites laterales de una función a trozos', economica: false },
        ],
      },
      {
        titulo: 'Límites infinitos', promesa: 'La función crece sin tope cerca de un punto.',
        items: [
          { k: 'p', t: 'Si al acercarse a $a$ el denominador tiende a 0 y el numerador no, el cociente crece sin límite en valor absoluto: el resultado es $+\\infty$ o $-\\infty$ según el signo de cada lado, y la recta $x = a$ es una **asíntota vertical**.' },
          { k: 'viz', id: 'asintota-vertical' },
          { k: 'ejemplo', desde: 'E3.5', titulo: 'Límites infinitos y asíntota vertical', economica: false },
        ],
      },
      {
        titulo: 'Límites al infinito', promesa: 'Para x muy grande, solo mandan los términos dominantes.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Términos dominantes', t: ['Para un cociente de polinomios, $\\lim_{x\\to\\infty}$ es el límite del cociente de los términos de mayor grado.', 'Mayor grado abajo ⇒ el límite es 0.', 'Mismo grado ⇒ cociente de los coeficientes de esos términos.', 'Mayor grado arriba ⇒ $\\pm\\infty$.'] },
          { k: 'viz', id: 'terminos-dominantes' },
          { k: 'ejemplo', desde: 'E3.3', titulo: 'Tres límites al infinito', economica: false, otrasVias: [{ titulo: 'Dividir entre la mayor potencia', pasos: [{ expr: 'a) $\\dfrac{5x^2 - 3x}{2x^2 + 7} = \\dfrac{5 - 3/x}{2 + 7/x^2}$' }, { expr: '$\\to \\dfrac{5 - 0}{2 + 0} = \\dfrac{5}{2}$ ✓' }] }] },
          { k: 'ejemplo', desde: 'E3.9', titulo: 'Cuota de mercado a largo plazo' },
        ],
      },
      {
        titulo: 'El número e', promesa: 'El límite del interés compuesto cuando se capitaliza sin parar.',
        items: [
          { k: 'p', t: 'Si un capital se capitaliza $n$ veces al año a un tipo del 100 %, se multiplica por $\\left(1 + \\tfrac{1}{n}\\right)^n$. Al aumentar $n$ el resultado crece, pero no sin límite: $\\lim_{n \\to \\infty} \\left(1 + \\tfrac{1}{n}\\right)^n = e \\approx 2.718$.' },
          { k: 'viz', id: 'numero-e' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\lim_{x \\to 4} \\dfrac{x^2 - 16}{x - 4}$.', correccion: '0/0 ⇒ $\\dfrac{(x - 4)(x + 4)}{x - 4} = x + 4 \\to 8$.' },
      { enunciado: '2. Calcula $\\lim_{x \\to \\infty} \\dfrac{7x^2 + 1}{2x^2 - x}$.', correccion: 'Términos dominantes: $7x^2/2x^2 = 7/2$.' },
      { enunciado: '3. Calcula $\\lim_{x \\to 1^+} \\dfrac{2}{x - 1}$.', correccion: 'k/0 con denominador positivo pequeño: $+\\infty$. Asíntota vertical $x = 1$.' },
    ],
    consolidacion: { repaso: ['Sustituir primero.', '0/0 ⇒ factorizar y simplificar.', 'k/0 ⇒ laterales, asíntota vertical.', '$x \\to \\infty$ ⇒ términos dominantes.'], debate: ['¿Por qué el valor de $f(a)$ no afecta al límite?', '¿Qué significa en un negocio que la cuota de mercado tenga asíntota horizontal en 80 %?'] },
    mapa: [
      { concepto: 'Límite', formula: '$\\lim_{x\\to a} f(x) = L$' }, { concepto: 'Existencia', formula: '$\\lim_{x\\to a^-} = \\lim_{x\\to a^+}$' },
      { concepto: '0/0', formula: 'factorizar y simplificar' }, { concepto: 'k/0', formula: '$\\pm\\infty$: asíntota vertical' },
      { concepto: 'Al infinito', formula: 'términos dominantes' }, { concepto: 'Número e', formula: '$\\lim_{n\\to\\infty}(1 + 1/n)^n = e$' },
    ],
    caso: { empresa: 'Santander', titulo: 'Adopción de la banca digital', modelo: 'Porcentaje de clientes que usan la app $t$ años después del lanzamiento: $D(t) = \\dfrac{90t + 10}{t + 2}$.', decision: '$D(0) = 5$ % y $\\lim_{t\\to\\infty} D(t) = 90$ %: la adopción no pasará del 90 %; el 10 % restante requiere otro canal.', pregunta: '¿Qué parámetro del modelo cambiarías para representar una adopción más rápida, pero con el mismo techo?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve un límite en la gestión?', respuesta: 'Para conocer el comportamiento a largo plazo (cuotas, costes medios) o cerca de puntos críticos (plazos mínimos).' },
      { pregunta: '¿Para qué sirven los límites laterales?', respuesta: 'Para detectar saltos en tarifas y comisiones por tramos.' },
    ],
    curiosidad: { titulo: 'Zenón y la flecha que nunca llega', t: 'Hacia el 450 a. C., Zenón de Elea argumentó que una flecha nunca alcanza su blanco: primero recorre la mitad, luego la mitad de lo que queda, y así infinitas veces. La paradoja se resolvió con la idea de límite: la suma infinita $1/2 + 1/4 + 1/8 + \\cdots$ vale exactamente 1.' },
    errores: [
      { error: 'Escribir que 0/0 = 0 o que el límite no existe.', porque: 'Se confunde la forma indeterminada con un resultado.', evitar: 'Ante 0/0, factoriza y vuelve a sustituir.' },
      { error: 'Calcular solo un lateral.', porque: 'Se supone que ambos coinciden.', evitar: 'En funciones a trozos y en k/0, estudia los dos lados.' },
      { error: 'En $x \\to \\infty$, dividir los coeficientes equivocados.', porque: 'Se toman términos que no son los dominantes.', evitar: 'Identifica la mayor potencia arriba y abajo.' },
      { error: 'Confundir $\\lim_{x\\to a} f(x)$ con $f(a)$.', porque: 'Coinciden en funciones continuas.', evitar: 'Recuerda el agujero: el límite puede existir sin que $f(a)$ exista.' },
    ],
    encuentra: { enunciado: 'Calcula $\\lim_{x\\to\\infty} \\dfrac{4x^2 - 1}{8x^2 + 3x}$.', lineas: ['Términos dominantes: $4x^2$ y $8x^2$', '$\\dfrac{8x^2}{4x^2} = 2$', 'El límite es 2'], errorEn: 1, explicacion: 'El dominante del numerador va arriba: $\\dfrac{4x^2}{8x^2} = \\dfrac{1}{2}$.' },
    resumen: ['El límite describe la tendencia, no el valor en el punto.', 'Sustituir; si 0/0, factorizar; si k/0, laterales.', 'El límite existe si los laterales coinciden.', 'Al infinito mandan los términos dominantes.'],
    verify: ['L3.1.p1', 'L3.1.p2', 'L3.1.caso', 'L3.1.err'],
  },
  {
    tema: 3, slug: 'continuidad', corto: 'Continuidad', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '10.3–10.4',
    titulo: 'Continuidad (y desigualdades no lineales)',
    subtitulo: 'Las tres condiciones de continuidad, tipos de discontinuidad y desigualdades no lineales.',
    libroBase: `${HAE} Capítulo 10, secciones 10.3 «Continuidad» y 10.4 «Continuidad aplicada a desigualdades», pp. 469–479.`,
    objetivos: ['Aplicar las tres condiciones de continuidad en un punto.', 'Clasificar discontinuidades: evitable, de salto e infinita.', 'Estudiar la continuidad de funciones a trozos y ajustar un parámetro.', 'Resolver desigualdades no lineales con el método de los puntos de prueba.', 'Interpretar continuidad y discontinuidad en tarifas y modelos económicos.'],
    paraEmpezar: '¿Puede costarte más barato comprar más?',
    introduccion: 'Con tarifas por tramos, a veces sí: un pedido de 50 unidades puede salir más barato que uno de 49. Eso es una discontinuidad, y conviene detectarla antes de decidir.',
    pregunta: '¿Cómo se comprueba con precisión que una función no da saltos en un punto?',
    bloques: [
      {
        titulo: 'Las tres condiciones', promesa: 'f(a) existe, el límite existe y son iguales.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Continuidad en un punto', t: ['$f$ es continua en $a$ si se cumplen las tres:', '1. $f(a)$ existe.', '2. $\\lim_{x\\to a} f(x)$ existe.', '3. $\\lim_{x\\to a} f(x) = f(a)$.'] },
          { k: 'viz', id: 'continuidad-3-condiciones' },
          { k: 'practica', items: ['Polinomios: continuos en todo $\\mathbb{R}$.', 'Racionales: continuas salvo donde se anula el denominador.', 'A trozos: revisar las uniones entre tramos.'] },
          { k: 'ejemplo', desde: 'E3.6', titulo: 'Clasificar las discontinuidades de una función racional', economica: false },
          { k: 'ejemplo', desde: 'E3.7', titulo: 'Ajustar una tarifa para que sea continua' },
        ],
      },
      {
        titulo: 'Desigualdades no lineales', promesa: 'Ceros y discontinuidades parten la recta; un punto de prueba por trozo.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Método de los puntos de prueba', t: ['1. Pasa todo a un lado: $f(x) > 0$ (o $\\geq$, $<$, $\\leq$).', '2. Halla los ceros y las discontinuidades de $f$.', '3. Prueba un punto en cada intervalo para conocer el signo.', '4. Une los intervalos que cumplen; incluye los ceros si la desigualdad es $\\geq$ o $\\leq$, nunca las discontinuidades.'] },
          { k: 'viz', id: 'puntos-de-prueba' },
          { k: 'ejemplo', desde: 'E3.8', titulo: 'Dos desigualdades no lineales', economica: false },
          { k: 'adv', t: 'Un punto donde el denominador se anula nunca forma parte de la solución, aunque la desigualdad sea $\\geq$.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Estudia la continuidad de $f(x) = \\dfrac{x^2 - 1}{x - 1}$ en $x = 1$.', correccion: '$f(1)$ no existe; $\\lim_{x\\to1} f(x) = \\lim (x + 1) = 2$. Discontinuidad evitable.' },
      { enunciado: '2. Resuelve $x^2 - 5x + 6 < 0$.', correccion: 'Ceros 2 y 3. Prueba $x = 0$: +; $x = 2.5$: −; $x = 4$: +. Solución $(2, 3)$.' },
      { enunciado: '3. Halla $k$ para que $f(x) = x + k$ si $x < 2$ y $f(x) = 3x$ si $x \\geq 2$ sea continua.', correccion: '$2 + k = 6 \\Rightarrow k = 4$.' },
    ],
    mapa: [{ concepto: 'Continuidad en a', formula: '$\\lim_{x\\to a} f(x) = f(a)$' }, { concepto: 'Evitable', formula: 'el límite existe, $f(a)$ no o es distinto' }, { concepto: 'De salto', formula: 'laterales distintos' }, { concepto: 'Infinita', formula: 'algún lateral $\\pm\\infty$' }, { concepto: 'Puntos de prueba', formula: 'ceros + discontinuidades, un punto por trozo' }],
    caso: { empresa: 'Mango', titulo: 'Descuento por volumen a partir de 50 prendas', modelo: 'Precio unitario de un pedido mayorista: 20 € si $q < 50$, 18 € si $q \\geq 50$. Coste del pedido $C(q) = 20q$ o $18q$.', decision: '$C(49) = 980$ € pero $C(50) = 900$ €: la función salta en 50 y pedir 49 nunca es racional.', pregunta: '¿Qué tarifa continua propondrías para evitar este salto?' },
    aplicacion: [{ pregunta: '¿Para qué sirve la continuidad?', respuesta: 'Para detectar saltos en tarifas, impuestos y comisiones, y para poder aplicar teoremas como el del valor extremo (Tema 5).' }, { pregunta: '¿Para qué sirven las desigualdades no lineales?', respuesta: 'Para hallar los rangos de producción con beneficio positivo.' }],
    curiosidad: { titulo: 'La función que rompió una demostración', t: 'Durante buena parte del siglo XIX se creyó que toda función continua tenía derivada «casi siempre». En 1872 Karl Weierstrass presentó una función continua en todos los puntos y derivable en ninguno: una curva sin saltos, pero con picos a todas las escalas. Obligó a definir con rigor qué es continuidad.' },
    errores: [
      { error: 'Comprobar solo que $f(a)$ existe.', porque: 'Se olvidan las otras dos condiciones.', evitar: 'Revisa las tres en orden.' },
      { error: 'Incluir en la solución el cero del denominador.', porque: 'Se aplica $\\geq$ sin mirar el dominio.', evitar: 'Marca las discontinuidades con punto abierto siempre.' },
      { error: 'Probar en los propios ceros.', porque: 'Allí el signo es 0 y no informa.', evitar: 'El punto de prueba va **dentro** de cada intervalo.' },
    ],
    resumen: ['Continuidad: $f(a)$ existe, el límite existe, son iguales.', 'Discontinuidades: evitable, de salto, infinita.', 'Desigualdades no lineales: ceros, discontinuidades y puntos de prueba.'],
    verify: ['L3.2.p1', 'L3.2.p2', 'L3.2.p3', 'L3.2.caso'],
  },
];

import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t4: Leccion[] = [
  {
    tema: 4, slug: 'derivada-y-reglas', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '11.1–11.2',
    titulo: 'La derivada y las reglas de diferenciación',
    subtitulo: 'De la pendiente de una recta secante a las reglas mecánicas que permiten calcular, en segundos, el coste o el ingreso marginal de una empresa.',
    libroBase: `${HAE} Capítulo 11, secciones 11.1 «La derivada» y 11.2 «Reglas para la diferenciación», pp. 480–496.`,
    objetivos: [
      'Interpretar la pendiente de una recta secante y su paso al límite hacia la recta tangente.',
      'Aplicar la definición de derivada como límite del cociente de diferencias.',
      'Calcular derivadas sencillas por definición y hallar la recta tangente en un punto.',
      'Reconocer la relación entre diferenciabilidad y continuidad.',
      'Aplicar las reglas 1 a 4 (constante, potencia, factor constante, suma y diferencia).',
      'Interpretar la derivada como coste o ingreso marginal.',
    ],
    paraEmpezar: '¿Cuál es la pendiente de una curva en un solo punto, si para una pendiente hacen falta dos?',
    introduccion: 'En el Tema 3 preguntamos si existe el límite y si coincide con $f(a)$. Hoy añadimos una tercera pregunta: ¿cuál es el límite del cociente de diferencias cuando $h \\to 0$? Ese límite, cuando existe, tiene nombre propio: la **derivada**.',
    pregunta: '¿Cómo se convierte la pendiente de una secante (dos puntos) en la pendiente de una tangente (un punto)?',
    bloques: [
      {
        titulo: 'De la secante a la tangente', promesa: 'Acercar Q a P hasta que la secante se convierte en tangente.',
        items: [
          { k: 'p', t: 'Para $f(x) = x^2$ y $P = (1, 1)$, la secante que pasa por $Q = (x_Q, x_Q^2)$ tiene pendiente $(x_Q^2 - 1)/(x_Q - 1) = x_Q + 1$. Con $x_Q = 2.5, 2, 1.5, 1.25, 1.1, 1.01$ las pendientes son $3.5, 3, 2.5, 2.25, 2.1, 2.01$: se acercan a 2.' },
          { k: 'viz', id: 'secante-tangente' },
          { k: 'caja', etiqueta: 'Definición', titulo: 'La derivada', t: ['$f\'(x) = \\lim_{h \\to 0} \\dfrac{f(x + h) - f(x)}{h}$, si el límite existe.', 'La recta tangente en $(a, f(a))$ es $y - f(a) = f\'(a)(x - a)$.'] },
          { k: 'ejemplo', desde: 'E3.10', titulo: 'La derivada por definición', economica: false, interpretacion: 'El resultado no contiene $h$: si queda una $h$, el límite no se ha terminado.' },
          { k: 'adv', t: 'Diferenciable ⇒ continua, pero no al revés: $f(x) = |x|$ es continua en 0 y tiene un pico, así que no tiene tangente allí.' },
        ],
      },
      {
        titulo: 'Reglas 1 a 4', promesa: 'Derivar sin límites: constante, potencia, factor constante y suma.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Reglas básicas', t: ['**Regla 1:** $(c)\' = 0$.', '**Regla 2:** $(x^n)\' = n x^{n-1}$ para cualquier $n$ real.', '**Regla 3:** $(c\\,f)\' = c\\,f\'$.', '**Regla 4:** $(f \\pm g)\' = f\' \\pm g\'$.'] },
          { k: 'viz', id: 'derivada-como-funcion' },
          { k: 'ejemplo', desde: 'E4.1', titulo: 'Reglas 1 a 4 en un polinomio', economica: false },
          { k: 'ejemplo', desde: 'E4.2', titulo: 'Reescribir antes de derivar', economica: false, interpretacion: 'Raíces y fracciones se escriben primero como potencias de $x$: $\\sqrt{x} = x^{1/2}$ y $1/x^2 = x^{-2}$. Después basta la regla de la potencia.' },
          { k: 'ejemplo', desde: 'E4.3', titulo: 'Recta tangente en un punto', economica: false },
          { k: 'adv', t: 'Para el punto de tangencia se usa $f(a)$, no $f\'(a)$. La derivada da la pendiente; la función da el punto.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Deriva $y = 3x^4 - 5x + 2$ y evalúa la derivada en $x = 1$.', correccion: '$y\' = 12x^3 - 5$; $y\'(1) = 7$.' },
      { enunciado: '2. Deriva $y = 8\\sqrt[3]{x} + 3/x$.', correccion: 'Reescribe: $8x^{1/3} + 3x^{-1}$. $y\' = \\tfrac{8}{3}x^{-2/3} - 3x^{-2}$.' },
      { enunciado: '3. Halla la recta tangente a $f(x) = x^2 + 3x$ en $x = 1$.', correccion: '$f(1) = 4$, $f\'(x) = 2x + 3$, $f\'(1) = 5$. Tangente: $y - 4 = 5(x - 1)$, es decir, $y = 5x - 1$.' },
    ],
    mapa: [
      { concepto: 'Pendiente de la secante', formula: '$\\dfrac{f(x+h) - f(x)}{h}$' }, { concepto: 'Derivada', formula: '$f\'(x) = \\lim_{h\\to0} \\dfrac{f(x+h)-f(x)}{h}$' },
      { concepto: 'Tangente', formula: '$y - f(a) = f\'(a)(x - a)$' }, { concepto: 'Potencia', formula: '$(x^n)\' = nx^{n-1}$' },
      { concepto: 'Constante', formula: '$(c)\' = 0$, $(cf)\' = cf\'$' }, { concepto: 'Suma', formula: '$(f \\pm g)\' = f\' \\pm g\'$' },
    ],
    caso: { empresa: 'Zara', titulo: 'Coste marginal y ampliación de un pedido', modelo: 'Coste de un pedido de $q$ prendas: $c(q) = 0.002q^2 + 6q + 5000$ €.', decision: '$c\'(q) = 0.004q + 6$; con 1000 prendas, $c\'(1000) = 10$ €: la prenda 1001 cuesta unos 10 €. Si se vende a 15 €, ampliar compensa.', pregunta: '¿Hasta qué tamaño de pedido compensa ampliar si cada prenda se vende a 15 €?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve la derivada en la gestión?', respuesta: 'Para medir cuánto cambia el coste, el ingreso o el beneficio con una unidad más: es el concepto «marginal».' },
      { pregunta: '¿Por qué reescribir antes de derivar?', respuesta: 'Porque con potencias de $x$ basta una regla; con raíces y fracciones se cometen más errores.' },
    ],
    curiosidad: { titulo: 'La guerra del cálculo: Newton contra Leibniz', t: 'Newton desarrolló su cálculo de «fluxiones» hacia 1665–1666 pero no lo publicó; Leibniz publicó el suyo en 1684, con la notación $dy/dx$ que usamos hoy. La Royal Society, presidida por Newton, acusó a Leibniz de plagio en 1712. Hoy se acepta que lo descubrieron de forma independiente.' },
    errores: [
      { error: 'Dejar una $h$ en el resultado de una derivada por definición.', porque: 'Se simplifica pero no se toma el límite.', evitar: 'Tras cancelar $h$, sustituye $h = 0$.' },
      { error: 'Aplicar la regla de la potencia a $(x^2 + 1)^3$ como si fuera $x^n$.', porque: 'La regla 2 es para una potencia de $x$, no de una expresión.', evitar: 'Expande, o espera a la regla de la cadena (sesión 3).' },
      { error: 'Usar $f\'(a)$ como ordenada del punto de tangencia.', porque: 'Se confunde pendiente con punto.', evitar: 'Punto: $f(a)$. Pendiente: $f\'(a)$.' },
      { error: 'Derivar $\\sqrt{x}$ o $1/x^2$ sin reescribir.', porque: 'No se reconoce una potencia.', evitar: 'Escribe siempre $x^{1/2}$, $x^{-2}$ antes de derivar.' },
    ],
    encuentra: { enunciado: 'Deriva $y = 4/x^3$.', lineas: ['$y = 4x^{-3}$', '$y\' = 4 \\cdot (-3) x^{-3-1}$', '$y\' = -12x^{-2}$', '$y\' = -12/x^2$'], errorEn: 2, explicacion: 'El exponente es $-3 - 1 = -4$, no $-2$. Correcto: $y\' = -12x^{-4} = -12/x^4$.' },
    resumen: ['La derivada es el límite de las pendientes de las secantes.', 'Geométricamente es la pendiente de la tangente; económicamente, el valor marginal.', 'Reglas 1–4: constante, potencia, factor constante, suma.', 'Reescribe raíces y fracciones como potencias antes de derivar.'],
    proxima: { titulo: 'La derivada como razón de cambio; producto y cociente', href: '/temas/4/razon-de-cambio-producto-cociente/', descripcion: 'Derivar productos y cocientes sin expandir, y leer la derivada como ritmo de cambio.' },
    verify: ['VIZ.tangente', 'L4.1.p1', 'L4.1.p2', 'L4.1.p3', 'L4.1.caso', 'L4.1.err'],
  },
  {
    tema: 4, slug: 'razon-de-cambio-producto-cociente', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '11.3–11.4',
    titulo: 'La derivada como razón de cambio; producto y cociente',
    subtitulo: 'Del crecimiento «este trimestre» al ritmo de cambio en este instante, y cómo derivar productos y cocientes sin expandirlos.',
    libroBase: `${HAE} Capítulo 11, secciones 11.3 «La derivada como una razón de cambio» y 11.4 «La regla del producto y la regla del cociente», pp. 497–514.`,
    objetivos: [
      'Distinguir la razón de cambio instantánea de la razón de cambio promedio.',
      'Estimar Δy a partir de un cambio pequeño Δx con la derivada.',
      'Calcular razones de cambio relativas y porcentuales.',
      'Aplicar la regla del producto.',
      'Aplicar la regla del cociente, reconociendo cuándo conviene simplificar antes.',
      'Interpretar coste marginal, ingreso marginal y propensiones marginales.',
    ],
    paraEmpezar: '¿A qué velocidad crece tu empresa, ahora mismo?',
    introduccion: 'Un informe que dice «las ventas crecieron un 12 % este trimestre» da un promedio: una fotografía borrosa de tres meses. La derivada da el ritmo en un instante concreto.',
    pregunta: '¿A qué ritmo cambia esta magnitud en este instante, y cómo derivo un producto o un cociente de funciones?',
    bloques: [
      {
        titulo: 'La derivada como razón de cambio', promesa: 'Marginal, incremento y porcentaje.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Razones de cambio', t: ['Razón de cambio promedio en $[x, x + h]$: $\\dfrac{f(x+h) - f(x)}{h}$. Instantánea: $f\'(x)$.', 'Relativa: $f\'(x)/f(x)$. Porcentual: $100 \\cdot f\'(x)/f(x)$ %.'] },
          { k: 'ejemplo', desde: 'E4.7', titulo: 'Coste marginal' },
          { k: 'viz', id: 'marginal-vs-incremento' },
          { k: 'ejemplo', desde: 'E4.9', titulo: 'Estimar un incremento con la derivada', interpretacion: 'El coste marginal (16 €) es una estimación excelente del coste real de la unidad 31 (16.31 €). Por eso, en la práctica, «coste marginal» y «coste de una unidad más» se usan casi como sinónimos.' },
          { k: 'ejemplo', desde: 'E4.10', titulo: 'Razón de cambio relativa y porcentual', economica: false },
        ],
      },
      {
        titulo: 'Regla del producto', promesa: 'Dos tiras y una esquina que desaparece.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Producto', t: '$(f \\cdot g)\' = f\'g + fg\'$' },
          { k: 'viz', id: 'regla-producto-area' },
          { k: 'ejemplo', desde: 'E4.4', titulo: 'Regla del producto y comprobación expandiendo', economica: false },
          { k: 'adv', t: '$(fg)\' \\neq f\'g\'$. Con $f = x$ y $g = x$: $(x^2)\' = 2x$, pero $f\'g\' = 1$.' },
        ],
      },
      {
        titulo: 'Regla del cociente', promesa: '«La de abajo por la derivada de la de arriba, menos…»',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Cociente', t: '$\\left(\\dfrac{f}{g}\\right)\' = \\dfrac{f\'g - fg\'}{g^2}$' },
          { k: 'ejemplo', desde: 'E4.5', titulo: 'Regla del cociente', economica: false },
          { k: 'ejemplo', desde: 'E4.8', titulo: 'Ingreso marginal con una demanda racional' },
          { k: 'adv', t: 'Si el denominador es una constante o un monomio, simplifica antes: $\\dfrac{x^3 + 2x}{x} = x^2 + 2$ no necesita la regla del cociente.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Deriva $y = (x^2 + 1)(3x - 2)$.', correccion: '$y\' = 2x(3x - 2) + 3(x^2 + 1) = 9x^2 - 4x + 3$.' },
      { enunciado: '2. Deriva $y = \\dfrac{2x}{x^2 + 1}$.', correccion: '$y\' = \\dfrac{2(x^2 + 1) - 2x \\cdot 2x}{(x^2 + 1)^2} = \\dfrac{2 - 2x^2}{(x^2 + 1)^2}$.' },
      { enunciado: '3. Si $r(q) = 50q - 0.1q^2$, calcula el ingreso marginal en $q = 100$.', correccion: '$r\'(q) = 50 - 0.2q$; $r\'(100) = 30$ €/unidad.' },
    ],
    mapa: [
      { concepto: 'Razón promedio', formula: '$\\Delta y / \\Delta x$' }, { concepto: 'Instantánea', formula: '$dy/dx$' },
      { concepto: 'Incremento', formula: '$\\Delta y \\approx f\'(x)\\,\\Delta x$' }, { concepto: 'Relativa', formula: '$f\'/f$' },
      { concepto: 'Producto', formula: '$(fg)\' = f\'g + fg\'$' }, { concepto: 'Cociente', formula: '$(f/g)\' = (f\'g - fg\')/g^2$' },
    ],
    caso: { empresa: 'Amazon', titulo: 'Coste logístico por pedido', modelo: 'Coste por pedido en un almacén: $\\bar c(q) = (2000 + 3q)/q$ € con $q$ pedidos diarios.', decision: '$\\bar c\'(q) = -2000/q^2$ (regla del cociente). Con 500 pedidos, $\\bar c\'(500) = -0.008$: cada pedido extra abarata el coste medio menos de un céntimo.', pregunta: '¿Por qué el ahorro por pedido extra se hace cada vez más pequeño?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve la razón de cambio relativa?', respuesta: 'Para comparar ritmos de magnitudes de tamaño muy distinto: un 2 % es comparable entre una pyme y una multinacional.' },
      { pregunta: '¿Para qué sirve $\\Delta y \\approx f\'(x)\\Delta x$?', respuesta: 'Para estimar rápidamente el efecto de un cambio pequeño sin recalcular toda la función.' },
    ],
    curiosidad: { titulo: 'El error de Leibniz con la regla del producto', t: 'En sus manuscritos de noviembre de 1675, Leibniz se preguntó si $d(uv)$ sería igual a $du \\cdot dv$, y comprobó con un ejemplo que no. Días después llegó a la regla correcta, $d(uv) = u\\,dv + v\\,du$. El error más frecuente de los estudiantes fue también la primera hipótesis del inventor.' },
    errores: [
      { error: '$(fg)\' = f\'g\'$.', porque: 'Se generaliza la regla de la suma.', evitar: 'Piensa en el rectángulo: crecen dos tiras, $f\'g$ y $fg\'$.' },
      { error: 'Invertir el orden en el numerador del cociente.', porque: 'La resta no es conmutativa.', evitar: 'Empieza siempre por la derivada de arriba: $f\'g - fg\'$.' },
      { error: 'Confundir razón relativa con derivada.', porque: 'Ambas miden cambio.', evitar: 'La relativa divide por el valor de la función.' },
      { error: 'Usar producto o cociente cuando algo es más simple.', porque: 'Se aplica la regla por inercia.', evitar: 'Simplifica o expande primero si es fácil.' },
    ],
    resumen: ['La derivada es la razón de cambio instantánea.', '$\\Delta y \\approx f\'(x)\\Delta x$ para cambios pequeños.', 'Producto: $f\'g + fg\'$. Cociente: $(f\'g - fg\')/g^2$.', 'Coste e ingreso marginal son derivadas.'],
    proxima: { titulo: 'La regla de la cadena y la regla de la potencia', href: '/temas/4/regla-de-la-cadena/', descripcion: 'Derivar una función que está dentro de otra.' },
    verify: ['L4.2.p1', 'L4.2.p2', 'L4.2.p3', 'L4.2.caso'],
  },
  {
    tema: 4, slug: 'regla-de-la-cadena', sesion: 3, minutos: 90, fuente: 'slides', haeussler: '11.5',
    titulo: 'La regla de la cadena y la regla de la potencia',
    subtitulo: 'Cómo derivar una función que está dentro de otra, y por qué ese único procedimiento es también la base del aprendizaje automático moderno.',
    libroBase: `${HAE} Capítulo 11, sección 11.5 «La regla de la cadena y la regla de la potencia», pp. 515–522.`,
    objetivos: [
      'Reconocer cuándo una función es una composición y necesita la regla de la cadena.',
      'Aplicar $dy/dx = (dy/du)(du/dx)$.',
      'Usar la regla de la potencia como caso particular de la cadena.',
      'Combinar la regla de la potencia con producto y cociente, factorizando el resultado.',
      'Descomponer una función en externa e interna para evitar expansiones impracticables.',
      'Calcular el producto del ingreso marginal.',
    ],
    paraEmpezar: 'Tu bonus depende de las ventas, y las ventas de las horas de formación. ¿Cuánto sube el bonus con una hora más?',
    introduccion: 'Hasta ahora derivamos sumas, productos y cocientes de funciones de $x$. Hoy derivamos una función **dentro** de otra. Es, con diferencia, la regla que más se usa en la práctica.',
    pregunta: '¿Cómo derivo $y = f(g(x))$ sin expandir nada?',
    bloques: [
      {
        titulo: 'La regla de la cadena', promesa: 'Las razones de cambio se multiplican.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'De la cadena', t: ['Si $y = f(u)$ y $u = g(x)$, entonces $\\dfrac{dy}{dx} = \\dfrac{dy}{du} \\cdot \\dfrac{du}{dx}$.', 'Notación del formulario: $y = f(g(x)) \\Rightarrow y\' = f\'(g(x)) \\cdot g\'(x)$.'] },
          { k: 'p', t: 'Intuición: si $y = 8u + 5$ y $u = 2x + 3$, cuando $x$ sube 1, $u$ sube 2 y cada unidad de $u$ hace subir $y$ en 8: $dy/dx = 8 \\cdot 2 = 16$.' },
          { k: 'viz', id: 'cadena-engranajes' },
          { k: 'adv', t: 'El error más frecuente: derivar la función externa y olvidar multiplicar por $du/dx$.' },
        ],
      },
      {
        titulo: 'La regla de la potencia', promesa: 'El caso que más aparece en el examen.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'De la potencia', t: '$\\dfrac{d}{dx}\\left[u^n\\right] = n\\,u^{n-1}\\,\\dfrac{du}{dx}$, para cualquier $n$ real.' },
          { k: 'ejemplo', desde: 'E4.6', titulo: 'Potencia de una expresión', economica: false },
          { k: 'ejemplo2', titulo: 'Regla de la potencia en vez de la regla del cociente', enunciado: 'Deriva $y = \\dfrac{1}{x^2 + 2}$.', planteamiento: 'Reescribe como potencia: $y = (x^2 + 2)^{-1}$.', pasos: [{ expr: '$y = (x^2 + 2)^{-1}$', why: 'Una fracción con numerador constante es una potencia negativa.' }, { expr: '$y\' = -1 \\cdot (x^2 + 2)^{-2} \\cdot 2x$' }, { expr: '$y\' = \\dfrac{-2x}{(x^2 + 2)^2}$' }], resultado: '$y\' = -2x/(x^2 + 2)^2$', economica: false, interpretacion: 'Con la regla del cociente sale lo mismo, $(0 \\cdot (x^2+2) - 1 \\cdot 2x)/(x^2+2)^2$, pero con más pasos y más riesgo de error de signo.', otrasVias: [{ titulo: 'Regla del cociente', pasos: [{ expr: '$y\' = \\dfrac{0 \\cdot (x^2 + 2) - 1 \\cdot 2x}{(x^2 + 2)^2}$' }, { expr: '$= \\dfrac{-2x}{(x^2 + 2)^2}$ ✓' }] }], verify: ['L4.3.e1'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Deriva $y = (3x - 1)^4$.', correccion: '$y\' = 4(3x - 1)^3 \\cdot 3 = 12(3x - 1)^3$.' },
      { enunciado: '2. Deriva $y = \\sqrt{x^2 + 9}$ y evalúala en $x = 4$.', correccion: '$y\' = \\dfrac{x}{\\sqrt{x^2 + 9}}$; $y\'(4) = 4/5$.' },
      { enunciado: '3. Deriva $y = x(x + 1)^3$ y factoriza.', correccion: '$y\' = (x + 1)^3 + 3x(x + 1)^2 = (x + 1)^2(4x + 1)$.' },
    ],
    mapa: [
      { concepto: 'Cadena', formula: '$\\dfrac{dy}{dx} = \\dfrac{dy}{du}\\dfrac{du}{dx}$' }, { concepto: 'Potencia', formula: '$(u^n)\' = n u^{n-1} u\'$' },
      { concepto: 'Raíz', formula: '$(\\sqrt{u})\' = \\dfrac{u\'}{2\\sqrt{u}}$' }, { concepto: 'Producto del ingreso marginal', formula: '$\\dfrac{dr}{dm} = \\dfrac{dr}{dq}\\dfrac{dq}{dm}$' },
    ],
    caso: { empresa: 'Glovo', titulo: 'Producto del ingreso marginal: contratar un repartidor más', modelo: 'Pedidos por hora $q = 40\\sqrt{m}$ con $m$ repartidores; ingreso $r = 12q$ €.', decision: '$\\dfrac{dr}{dm} = 12 \\cdot \\dfrac{20}{\\sqrt{m}}$. Con $m = 16$: $12 \\cdot 5 = 60$ € por hora. Si un repartidor cuesta menos de 60 €/h, compensa contratarlo.', pregunta: '¿Por qué el valor del repartidor adicional baja a medida que hay más repartidores?' },
    aplicacion: [
      { pregunta: '¿Para qué sirve la regla de la cadena en la gestión?', respuesta: 'Para encadenar efectos: precio → demanda → ingreso, o trabajadores → producción → ingreso.' },
      { pregunta: '¿Qué tiene que ver con la inteligencia artificial?', respuesta: 'Entrenar una red neuronal es aplicar la regla de la cadena millones de veces (retropropagación).' },
    ],
    curiosidad: { titulo: 'De Leibniz al aprendizaje automático: 350 años de la misma regla', t: 'Leibniz escribió la regla de la cadena en 1676 con su notación $dy/dx$, que hace que «se cancelen» los $du$. En 1986, Rumelhart, Hinton y Williams popularizaron la retropropagación para entrenar redes neuronales: es la regla de la cadena aplicada capa a capa.' },
    errores: [
      { error: 'Olvidar multiplicar por $du/dx$.', porque: 'Se deriva solo la función externa.', evitar: 'Escribe siempre «$\\cdot\\, u\'$» al final antes de simplificar.' },
      { error: 'Dejar la respuesta en función de $u$.', porque: 'Se olvida deshacer el cambio.', evitar: 'Sustituye $u$ por su expresión en $x$.' },
      { error: 'Confundir cuándo usar potencia y cuándo producto.', porque: 'Ambas aparecen en la misma expresión.', evitar: 'Identifica la operación principal: ¿producto de dos funciones o potencia de una?' },
      { error: 'No factorizar al combinar reglas.', porque: 'El resultado queda largo y es difícil seguir.', evitar: 'Saca factor común las potencias repetidas.' },
    ],
    resumen: ['Composición ⇒ regla de la cadena.', 'Regla de la potencia: $n u^{n-1} u\'$.', 'Una fracción con numerador constante se deriva mejor como potencia negativa.', 'Factoriza al combinar reglas.'],
    proxima: { titulo: 'Derivadas de ln y eˣ, elasticidad, implícita y orden superior', href: '/temas/4/exponenciales-elasticidad/', descripcion: 'El resto del formulario de derivadas y la elasticidad de la demanda.' },
    verify: ['L4.3.e1', 'L4.3.p1', 'L4.3.p2', 'L4.3.p3', 'L4.3.caso'],
  },
  {
    tema: 4, slug: 'exponenciales-elasticidad', sesion: 4, minutos: 75, fuente: 'propuesto', propuesto: true, haeussler: '12.1–12.4, 12.7',
    titulo: 'Derivadas de ln y eˣ, elasticidad, implícita y orden superior',
    subtitulo: 'Las derivadas del formulario que faltan, y la herramienta con la que una empresa decide si subir o bajar el precio.',
    libroBase: `${HAE} Capítulo 12, secciones 12.1–12.4 y 12.7, pp. 530–562.`,
    objetivos: ['Derivar $\\ln f$, $e^f$, $a^f$ y $\\log_a f$.', 'Calcular la elasticidad puntual de la demanda e interpretarla.', 'Relacionar la elasticidad con el ingreso máximo ($|\\eta| = 1$).', 'Derivar implícitamente.', 'Calcular derivadas de orden superior.'],
    paraEmpezar: 'Si subo el precio un 1 %, ¿cuánto cae la demanda?',
    introduccion: 'El formulario del examen incluye derivadas de exponenciales y logaritmos que las sesiones anteriores no cubren. Con ellas, y con la regla de la cadena, aparece una de las ideas más útiles de la economía: la elasticidad.',
    pregunta: '¿Cuándo bajar el precio aumenta el ingreso, y cuándo lo reduce?',
    bloques: [
      {
        titulo: 'Exponenciales y logaritmos', promesa: 'La función que es su propia derivada.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Formulario', t: ['$(e^u)\' = e^u \\cdot u\'$ · $(a^u)\' = a^u \\ln a \\cdot u\'$', '$(\\ln u)\' = \\dfrac{u\'}{u}$ · $(\\log_a u)\' = \\dfrac{u\'}{u \\ln a}$'] },
          { k: 'viz', id: 'exp-log-derivadas' },
          { k: 'ejemplo', desde: 'E4.11', titulo: 'Derivadas con Ln y exponenciales', economica: false },
        ],
      },
      {
        titulo: 'Elasticidad de la demanda', promesa: 'Cambio porcentual frente a cambio porcentual.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Elasticidad puntual', t: ['$\\eta = \\dfrac{p}{q} \\cdot \\dfrac{dq}{dp}$', '$|\\eta| > 1$: elástica · $|\\eta| = 1$: unitaria · $|\\eta| < 1$: inelástica.'] },
          { k: 'viz', id: 'elasticidad' },
          { k: 'ejemplo', desde: 'E4.12', titulo: 'Elasticidad y precio de ingreso máximo' },
          { k: 'caja', etiqueta: 'Principio económico', t: 'Si la demanda es inelástica, subir el precio aumenta el ingreso; si es elástica, lo reduce. El ingreso es máximo donde $|\\eta| = 1$.' },
        ],
      },
      {
        titulo: 'Derivación implícita y orden superior', promesa: 'Cuando y no está despejada, y la derivada de la derivada.',
        items: [
          { k: 'p', t: 'En una ecuación como $x^2 + y^2 = 25$ se deriva todo respecto a $x$, tratando $y$ como función de $x$ (cada término con $y$ lleva un $y\'$ por la regla de la cadena), y se despeja $y\'$.' },
          { k: 'ejemplo', desde: 'E4.13', titulo: 'Derivación implícita', economica: false },
          { k: 'ejemplo', desde: 'E4.14', titulo: 'Derivadas de orden superior', economica: false },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Deriva $y = x\\,e^{2x}$.', correccion: '$y\' = e^{2x} + 2x e^{2x} = e^{2x}(1 + 2x)$.' },
      { enunciado: '2. Deriva $y = \\ln(3x^2 + 1)$.', correccion: '$y\' = \\dfrac{6x}{3x^2 + 1}$.' },
      { enunciado: '3. Con $q = 200 - 4p$, calcula la elasticidad en $p = 20$.', correccion: '$q = 120$; $\\eta = \\dfrac{20}{120} \\cdot (-4) = -2/3$: inelástica.' },
    ],
    mapa: [{ concepto: 'Exponencial', formula: '$(e^u)\' = e^u u\'$' }, { concepto: 'Logaritmo', formula: '$(\\ln u)\' = u\'/u$' }, { concepto: 'Elasticidad', formula: '$\\eta = \\dfrac{p}{q}\\dfrac{dq}{dp}$' }, { concepto: 'Ingreso máximo', formula: '$|\\eta| = 1$' }, { concepto: 'Implícita', formula: 'derivar todo, despejar $y\'$' }],
    caso: { empresa: 'Renfe', titulo: 'Rutas elásticas e inelásticas', modelo: 'Demanda diaria de una ruta: $q = 1200 - 10p$ con precio $p$ €.', decision: 'A $p = 40$ €: $q = 800$ y $\\eta = (40/800)(-10) = -0.5$, inelástica. Subir algo el precio aumentaría el ingreso.', pregunta: '¿Qué rutas esperarías que fueran más elásticas: las que compiten con el avión o las que no tienen alternativa?' },
    aplicacion: [{ pregunta: '¿Para qué sirve la elasticidad?', respuesta: 'Para decidir la dirección de un cambio de precio sin conocer toda la curva de demanda: basta su valor en el precio actual.' }],
    curiosidad: { titulo: 'Alfred Marshall y la elasticidad', t: 'El economista británico Alfred Marshall popularizó el concepto de elasticidad precio de la demanda en sus *Principles of Economics* (1890), el manual de economía más influyente de su época.' },
    errores: [
      { error: '$(\\ln f)\' = 1/f$.', porque: 'Se olvida la regla de la cadena.', evitar: '$(\\ln f)\' = f\'/f$.' },
      { error: '$(e^{3x})\' = e^{3x}$.', porque: 'Se olvida $u\' = 3$.', evitar: '$(e^{3x})\' = 3e^{3x}$.' },
      { error: 'Ignorar el signo de $\\eta$.', porque: 'La demanda decrece, así que $\\eta < 0$.', evitar: 'Clasifica con $|\\eta|$.' },
      { error: 'Llamar elástica a $|\\eta| < 1$.', porque: 'Se invierte la definición.', evitar: 'Elástica: la cantidad reacciona **más** que el precio, $|\\eta| > 1$.' },
    ],
    resumen: ['$(e^u)\' = e^u u\'$, $(\\ln u)\' = u\'/u$.', 'La elasticidad compara cambios porcentuales.', 'Ingreso máximo en $|\\eta| = 1$.', 'Implícita: derivar todo y despejar $y\'$.'],
    proxima: { titulo: 'Tema 5 · Extremos relativos, absolutos y concavidad', href: '/temas/5/extremos-concavidad/', descripcion: 'Qué nos dice la derivada sobre la forma y los extremos de una función.' },
    verify: ['L4.4.p1', 'L4.4.p2', 'L4.4.p3', 'L4.4.caso'],
  },
];

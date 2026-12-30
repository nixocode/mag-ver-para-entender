import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t2: Leccion[] = [
  {
    tema: 2, slug: 'funciones', corto: 'Funciones e inversa', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '2.1–2.4',
    titulo: 'Funciones y gráficas: del concepto a la composición y las inversas',
    subtitulo: 'Dominio, evaluación, cociente de diferencias, funciones a trozos, composición e inversa.',
    libroBase: `${HAE} Capítulo 2, «Funciones y gráficas», pp. 74–93.`,
    objetivos: ['Comprender una función como una regla que asigna a cada entrada exactamente una salida.', 'Determinar dominio y rango, incluidas las restricciones del contexto económico.', 'Usar la notación $f(x)$ y calcular el cociente de diferencias.', 'Trabajar con funciones especiales: constantes, polinómicas, racionales, a trozos, valor absoluto.', 'Combinar funciones con operaciones y composición.', 'Determinar si una función tiene inversa y calcularla.'],
    paraEmpezar: 'Funciones: el lenguaje matemático de la empresa.',
    introduccion: 'Todo directivo trabaja con funciones sin saberlo: el precio en función de la demanda, el coste en función del volumen, el impuesto en función de la renta. Hoy les ponemos nombre y reglas.',
    pregunta: '¿Qué es exactamente una función, qué valores admite y cómo se combinan dos funciones?',
    bloques: [
      {
        titulo: 'Concepto, dominio y notación', promesa: 'Una entrada, una sola salida, y cuidado con lo que no se puede calcular.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Función', t: ['Una función $f$ asigna a cada $x$ de su **dominio** exactamente un valor $f(x)$. El conjunto de salidas es el **rango**.', 'Restricciones habituales: denominador $\\neq 0$, radicando $\\geq 0$, y las del contexto (cantidades no negativas).'] },
          { k: 'viz', id: 'maquina-funcion' },
          { k: 'ejemplo', desde: 'E2.1', titulo: 'Dominio de una función con raíz y fracción', economica: false },
          { k: 'ejemplo', desde: 'E2.2', titulo: 'El cociente de diferencias', economica: false, interpretacion: 'El cociente de diferencias es la pendiente media entre $x$ y $x + h$. En el Tema 4, haciendo $h \\to 0$, se convertirá en la derivada.' },
        ],
      },
      {
        titulo: 'Funciones especiales', promesa: 'Tarifas por tramos y otras funciones del día a día.',
        items: [
          { k: 'viz', id: 'funcion-a-trozos' },
          { k: 'ejemplo', desde: 'E2.3', titulo: 'Una función definida a trozos' },
        ],
      },
      {
        titulo: 'Composición e inversa', promesa: 'Máquinas en serie y máquinas que deshacen.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Composición e inversa', t: ['$(f \\circ g)(x) = f(g(x))$: primero $g$, después $f$. En general $f \\circ g \\neq g \\circ f$.', 'Si $f$ es inyectiva (prueba de la recta horizontal), su inversa $f^{-1}$ cumple $f(f^{-1}(x)) = x$. Se obtiene despejando $x$ en $y = f(x)$ e intercambiando.'] },
          { k: 'viz', id: 'composicion-orden' },
          { k: 'ejemplo', desde: 'E2.4', titulo: 'Descuento y después IVA (o al revés)' },
          { k: 'viz', id: 'inversa-espejo' },
          { k: 'ejemplo', desde: 'E2.5', titulo: 'Cálculo algebraico de la inversa', economica: false, otrasVias: [{ titulo: 'Reflexión gráfica', pasos: [{ expr: 'La gráfica de $f^{-1}$ es la reflexión de la de $f$ respecto a $y = x$' }, { expr: '$f(0) = -2/5$ ⇒ $f^{-1}(-2/5) = 0$ ✓' }] }] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Determina el dominio de $f(x) = \\dfrac{\\sqrt{x + 3}}{x - 2}$.', correccion: '$x + 3 \\geq 0$ y $x \\neq 2$: $[-3, 2) \\cup (2, \\infty)$.' },
      { enunciado: '2. Con $f(x) = x^2 + 1$ y $g(x) = 2x - 3$, calcula $(f \\circ g)(x)$ y $(g \\circ f)(x)$.', correccion: '$(f\\circ g)(x) = (2x - 3)^2 + 1 = 4x^2 - 12x + 10$; $(g \\circ f)(x) = 2x^2 - 1$. No coinciden.' },
      { enunciado: '3. Halla la inversa de $f(x) = 4x - 1$.', correccion: '$y = 4x - 1 \\Rightarrow x = (y + 1)/4$: $f^{-1}(x) = (x + 1)/4$.' },
    ],
    mapa: [{ concepto: 'Dominio', formula: 'denominador $\\neq 0$, radicando $\\geq 0$' }, { concepto: 'Cociente de diferencias', formula: '$\\dfrac{f(x+h) - f(x)}{h}$' }, { concepto: 'Composición', formula: '$(f\\circ g)(x) = f(g(x))$' }, { concepto: 'Inversa', formula: '$f(f^{-1}(x)) = x$' }],
    caso: { empresa: 'Ryanair', titulo: 'De la curva de demanda a la curva de precio inversa', modelo: 'Plazas vendidas en una ruta: $q = 3000 - 20p$.', decision: 'La inversa $p = 150 - q/20$ da el precio que llena un número de plazas: para vender 2000 plazas, $p = 50$ €.', pregunta: '¿Por qué a una aerolínea le interesa más la función inversa que la directa?' },
    aplicacion: [{ pregunta: '¿Para qué sirve el dominio?', respuesta: 'Para no usar un modelo fuera de su rango de validez (cantidades negativas, divisiones por cero).' }, { pregunta: '¿Para qué sirve la composición?', respuesta: 'Para encadenar etapas: descuento y después IVA, producción y después ingreso.' }],
    curiosidad: { titulo: 'Euler y la notación f(x)', t: 'La notación $f(x)$ la introdujo Leonhard Euler en 1734. Antes, las funciones se describían con palabras o con curvas, y cada autor usaba su propio sistema.' },
    errores: [
      { error: 'Olvidar excluir los ceros del denominador.', porque: 'Solo se mira la raíz.', evitar: 'Revisa todas las restricciones a la vez.' },
      { error: 'Suponer que $f \\circ g = g \\circ f$.', porque: 'Se piensa en la multiplicación.', evitar: 'Calcula las dos y compara.' },
      { error: 'Confundir $f^{-1}(x)$ con $1/f(x)$.', porque: 'El exponente −1 recuerda a una potencia.', evitar: '$f^{-1}$ deshace $f$; no es su recíproco.' },
    ],
    resumen: ['Función: a cada entrada, una salida.', 'El dominio incluye las restricciones económicas.', 'La composición se lee de dentro afuera y no es conmutativa.', 'La inversa existe si $f$ es inyectiva y es simétrica respecto a $y = x$.'],
    proxima: { titulo: 'Gráficas y simetría de funciones', href: '/temas/2/graficas-simetria/', descripcion: 'De la fórmula a la imagen.' },
    verify: ['L2.1.p2', 'L2.1.p3', 'L2.1.caso'],
  },
  {
    tema: 2, slug: 'graficas-simetria', corto: 'Cortes y simetría', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '2.5–2.6',
    titulo: 'Gráficas y simetría de funciones',
    subtitulo: 'Cortes con los ejes, simetría respecto al eje y, al eje x y al origen, y gráficas básicas.',
    libroBase: `${HAE} Capítulo 2, secciones 2.5 «Gráficas en coordenadas rectangulares» y 2.6 «Simetría», pp. 94–109.`,
    objetivos: ['Representar funciones con una tabla de valores y sus intersecciones con los ejes.', 'Aplicar la prueba de la recta vertical.', 'Reconocer simetría respecto al eje y, al eje x y al origen.', 'Usar la simetría para dibujar con la mitad de trabajo.', 'Interpretar cortes con los ejes en modelos de beneficio.'],
    paraEmpezar: '¿Cuántos puntos hacen falta para dibujar una curva?',
    introduccion: 'Una buena gráfica no se hace con cien puntos, sino con los puntos clave: dónde corta los ejes, qué simetría tiene y cómo se comporta. Hoy aprendemos a encontrarlos con álgebra.',
    pregunta: '¿Cómo se dibuja una función con pocos puntos y sin equivocarse en la forma?',
    bloques: [
      {
        titulo: 'Intersecciones y prueba de la recta vertical', promesa: 'Los cortes con los ejes y el test de «¿es función?».',
        items: [
          { k: 'p', t: 'Corte con el eje $y$: se hace $x = 0$. Cortes con el eje $x$: se resuelve $f(x) = 0$. En un modelo de beneficio, los cortes con el eje $x$ son los puntos muertos.' },
          { k: 'ejemplo', desde: 'E2.7', titulo: 'Cortes con los ejes de una función de beneficio' },
          { k: 'caja', etiqueta: 'Regla', titulo: 'Prueba de la recta vertical', t: 'Una curva es gráfica de una función de $x$ si ninguna recta vertical la corta más de una vez.' },
          { k: 'viz', id: 'recta-vertical' },
        ],
      },
      {
        titulo: 'Simetría', promesa: 'Dibujar la mitad y reflejar.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Pruebas de simetría', t: ['Eje $y$ (función par): $f(-x) = f(x)$.', 'Origen (función impar): $f(-x) = -f(x)$.', 'Eje $x$: cambiar $y$ por $-y$ deja la ecuación igual (no ocurre en funciones, salvo $y = 0$).'] },
          { k: 'viz', id: 'simetrias' },
          { k: 'ejemplo', desde: 'E2.6', titulo: 'Estudio de la simetría', economica: false },
        ],
      },
    ],
    practica: [
      { enunciado: '1. ¿Es par, impar o ninguna $f(x) = x^4 + 2x^2$?', correccion: '$f(-x) = x^4 + 2x^2 = f(x)$: par (simétrica respecto al eje $y$).' },
      { enunciado: '2. Halla los cortes con los ejes de $y = x^2 - 5x + 6$.', correccion: 'Eje $y$: $(0, 6)$. Eje $x$: $x^2 - 5x + 6 = 0 \\Rightarrow (2, 0)$ y $(3, 0)$.' },
      { enunciado: '3. Comprueba que $g(x) = x^3 - x$ es impar.', correccion: '$g(-x) = -x^3 + x = -(x^3 - x) = -g(x)$.' },
    ],
    mapa: [{ concepto: 'Corte eje y', formula: '$x = 0$' }, { concepto: 'Cortes eje x', formula: '$f(x) = 0$' }, { concepto: 'Par', formula: '$f(-x) = f(x)$' }, { concepto: 'Impar', formula: '$f(-x) = -f(x)$' }, { concepto: 'Recta vertical', formula: 'corta como mucho una vez' }],
    caso: { empresa: 'Seat', titulo: 'Rango de producción con beneficio', modelo: 'Beneficio semanal de una línea (miles de €): $B(x) = -x^2 + 12x - 20$, con $x$ en cientos de coches.', decision: 'Cortes con el eje $x$ en $x = 2$ y $x = 10$: entre 200 y 1000 coches semanales hay beneficio; $B(0) = -20$ son los costes fijos.', pregunta: '¿Qué significa económicamente que la parábola abra hacia abajo?' },
    aplicacion: [{ pregunta: '¿Para qué sirven los cortes con los ejes?', respuesta: 'En beneficio, marcan los puntos muertos; en demanda, el precio máximo y la cantidad a precio cero.' }],
    curiosidad: { titulo: 'Descartes y la mosca en el techo', t: 'Cuenta la leyenda que René Descartes, en cama, observó una mosca en el techo y se dio cuenta de que podía describir su posición con dos números: las distancias a dos paredes. Así nació el plano cartesiano (*La Géométrie*, 1637).' },
    errores: [
      { error: 'Confundir $f(-x)$ con $-f(x)$.', porque: 'Se aplica el signo fuera en vez de dentro.', evitar: 'Sustituye $x$ por $(-x)$ entre paréntesis.' },
      { error: 'Decir que una función es par porque su gráfica «parece simétrica».', porque: 'La vista engaña.', evitar: 'Comprueba algebraicamente $f(-x) = f(x)$.' },
    ],
    resumen: ['Puntos clave: cortes con los ejes.', 'Prueba de la recta vertical para saber si es función.', 'Par: simétrica respecto al eje y; impar: respecto al origen.'],
    proxima: { titulo: 'Tema 3 · Límites', href: '/temas/3/limites/', descripcion: 'Acercarse a un punto sin tocarlo: la idea que lleva a la derivada.' },
    verify: ['L2.2.p2', 'L2.2.caso'],
  },
];

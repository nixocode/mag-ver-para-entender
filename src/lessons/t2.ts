import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t2: Leccion[] = [
  {
    tema: 2, slug: 'funciones', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '2.1–2.4',
    titulo: 'Funciones y gráficas: del concepto a la composición y las inversas',
    subtitulo: 'Del concepto de función a la composición y las funciones inversas: el lenguaje matemático de la toma de decisiones.',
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
    tema: 2, slug: 'graficas-simetria', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '2.5–2.6',
    titulo: 'Gráficas y simetría de funciones',
    subtitulo: 'De la fórmula a la imagen: cómo representar funciones en el plano cartesiano y reconocer su simetría.',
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
    proxima: { titulo: 'Rectas, parábolas y sistemas', href: '/temas/2/rectas-parabolas-sistemas/', descripcion: 'Modelos lineales, cuadráticos y el equilibrio de mercado.' },
    verify: ['L2.2.p2', 'L2.2.caso'],
  },
  {
    tema: 2, slug: 'rectas-parabolas-sistemas', sesion: 3, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '2.7, 3.1–3.6',
    titulo: 'Rectas, parábolas y sistemas',
    subtitulo: 'Modelos lineales de coste e ingreso, la parábola del ingreso máximo y el equilibrio de mercado con y sin impuestos.',
    libroBase: `${HAE} Secciones 2.7 y 3.1–3.6, pp. 110–160.`,
    objetivos: ['Calcular la pendiente y la ecuación de una recta.', 'Construir modelos lineales de coste e ingreso.', 'Hallar vértice, apertura y raíces de una función cuadrática.', 'Resolver sistemas 2×2 por sustitución o reducción.', 'Calcular el equilibrio de mercado y el efecto de un impuesto.', 'Calcular el punto de equilibrio (break-even).', 'Aplicar traslaciones y reflexiones.'],
    paraEmpezar: '¿Dónde se cruzan lo que los consumidores quieren y lo que las empresas ofrecen?',
    introduccion: 'La sesión anterior terminó anunciando «rectas, parábolas y sistemas». Son los modelos más usados en economía básica: costes lineales, ingresos cuadráticos y mercados donde oferta y demanda se cortan.',
    pregunta: '¿Cómo se encuentra el equilibrio de un mercado, y qué le pasa cuando se impone un impuesto?',
    bloques: [
      {
        titulo: 'Rectas y modelos lineales', promesa: 'Pendiente = coste variable; ordenada = coste fijo.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Recta', t: ['Pendiente $m = \\dfrac{y_2 - y_1}{x_2 - x_1}$. Punto-pendiente: $y - y_1 = m(x - x_1)$.', 'En un coste lineal $C = mq + b$, $m$ es el coste variable unitario y $b$ el coste fijo.'] },
          { k: 'ejemplo', desde: 'E2.8', titulo: 'Recta de coste a partir de dos datos' },
        ],
      },
      {
        titulo: 'Parábolas', promesa: 'El vértice da el máximo (o el mínimo).',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Vértice', t: '$y = ax^2 + bx + c$ tiene el vértice en $x = -\\dfrac{b}{2a}$; abre hacia arriba si $a > 0$ y hacia abajo si $a < 0$.' },
          { k: 'viz', id: 'parabola-vertice' },
          { k: 'ejemplo', desde: 'E2.9', titulo: 'Ingreso máximo con el vértice', otrasVias: [{ titulo: 'Derivada (Tema 5)', pasos: [{ expr: '$r\'(q) = 120 - 4q = 0$' }, { expr: '$q = 30$ ✓' }] }] },
        ],
      },
      {
        titulo: 'Sistemas y equilibrio de mercado', promesa: 'Dos rectas, un punto de corte.',
        items: [
          { k: 'p', t: 'El **equilibrio** es la solución del sistema formado por la oferta y la demanda. Un impuesto de $t$ €/u al productor desplaza la oferta $t$ unidades **hacia arriba**.' },
          { k: 'viz', id: 'equilibrio-mercado' },
          { k: 'ejemplo', desde: 'E2.10', titulo: 'Equilibrio con y sin impuesto' },
          { k: 'viz', id: 'punto-muerto' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Halla la recta que pasa por $(2, 5)$ y $(6, 13)$.', correccion: '$m = 8/4 = 2$; $y - 5 = 2(x - 2) \\Rightarrow y = 2x + 1$.' },
      { enunciado: '2. Halla el vértice de $r(q) = 80q - 2q^2$.', correccion: '$q = -80/(2 \\cdot (-2)) = 20$; $r(20) = 800$.' },
      { enunciado: '3. Resuelve $x + y = 10$, $x - y = 2$.', correccion: 'Sumando: $2x = 12 \\Rightarrow x = 6$, $y = 4$.' },
    ],
    mapa: [{ concepto: 'Pendiente', formula: '$m = \\Delta y/\\Delta x$' }, { concepto: 'Coste lineal', formula: '$C = mq + b$' }, { concepto: 'Vértice', formula: '$x = -b/2a$' }, { concepto: 'Equilibrio', formula: 'oferta = demanda' }, { concepto: 'Impuesto', formula: 'oferta sube $t$' }],
    caso: { empresa: 'Seat', titulo: 'Punto de equilibrio de un modelo', modelo: 'Precio 18 000 €, coste variable 12 000 € por coche, costes fijos 30 millones €.', decision: 'Punto muerto: $30\\,000\\,000 / 6000 = 5000$ coches. Por debajo se pierde dinero.', pregunta: '¿Qué palanca baja más el punto muerto: subir el precio 1000 € o bajar los costes fijos 5 millones?' },
    aplicacion: [{ pregunta: '¿Para qué sirve el equilibrio?', respuesta: 'Para prever precios y cantidades de mercado, y el reparto de un impuesto entre consumidores y productores.' }],
    curiosidad: { titulo: 'Cournot (1838) y la primera curva de demanda dibujada', t: 'Antoine Augustin Cournot publicó en 1838 *Recherches sur les principes mathématiques de la théorie des richesses*, donde aparece por primera vez una curva de demanda escrita como función matemática y representada en un gráfico.' },
    errores: [
      { error: 'Calcular la pendiente «al revés» ($\\Delta x/\\Delta y$).', porque: 'Se intercambian las coordenadas.', evitar: 'Pendiente = cambio vertical entre cambio horizontal.' },
      { error: 'Vértice en $b/2a$ sin el signo.', porque: 'Se olvida el menos.', evitar: '$x = -b/2a$.' },
      { error: 'Resolver el sistema y no comprobar.', porque: 'Se confía en el primer resultado.', evitar: 'Sustituye la solución en las dos ecuaciones.' },
      { error: 'Desplazar la oferta hacia abajo con un impuesto.', porque: 'Se confunde con una subvención.', evitar: 'El impuesto encarece producir: la oferta sube.' },
    ],
    resumen: ['Recta: pendiente y ordenada en el origen.', 'Parábola: vértice en $-b/2a$.', 'Equilibrio: sistema oferta-demanda.', 'Un impuesto sube la oferta y lo reparten consumidor y productor.'],
    proxima: { titulo: 'Funciones exponenciales y logarítmicas', href: '/temas/2/exponenciales-logaritmos/', descripcion: 'Interés compuesto, el número e y los logaritmos.' },
    verify: ['L2.3.p1', 'L2.3.p2', 'L2.3.p3', 'L2.3.caso'],
  },
  {
    tema: 2, slug: 'exponenciales-logaritmos', sesion: 4, minutos: 75, fuente: 'propuesto', propuesto: true, haeussler: '4.1–4.4',
    titulo: 'Funciones exponenciales y logarítmicas',
    subtitulo: 'Interés compuesto, capitalización continua y el logaritmo como herramienta para despejar el tiempo.',
    libroBase: `${HAE} Capítulo 4, secciones 4.1–4.4, pp. 170–206.`,
    objetivos: ['Reconocer funciones exponenciales y sus gráficas.', 'Calcular interés compuesto y continuo.', 'Entender el número e.', 'Usar el logaritmo como inversa de la exponencial.', 'Aplicar las propiedades de los logaritmos.', 'Resolver ecuaciones exponenciales (tiempo de duplicación).'],
    paraEmpezar: '¿Cuánto tarda en duplicarse tu dinero?',
    introduccion: 'Los temas 3 a 6 usan $e$, $e^x$ y $\\ln x$ constantemente. Esta lección propuesta los presenta a partir del ejemplo más útil: el interés.',
    pregunta: '¿Cómo crece un capital con interés compuesto, y cómo se despeja el tiempo?',
    bloques: [
      {
        titulo: 'Interés compuesto y continuo', promesa: 'Del 4 % anual al número e.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Interés', t: ['Compuesto: $S = P(1 + r/n)^{nt}$.', 'Continuo: $S = Pe^{rt}$, con $e = \\lim_{n\\to\\infty}(1 + 1/n)^n \\approx 2.71828$.'] },
          { k: 'viz', id: 'exponencial-log' },
          { k: 'ejemplo', desde: 'E2.11', titulo: 'Compuesto, continuo y tiempo de duplicación' },
        ],
      },
      {
        titulo: 'Logaritmos', promesa: 'La operación que baja el exponente.',
        items: [
          { k: 'caja', etiqueta: 'Propiedad', titulo: 'Logaritmos', t: ['$\\log_b x = y \\iff b^y = x$; $\\ln x = \\log_e x$.', '$\\ln(xy) = \\ln x + \\ln y$ · $\\ln(x/y) = \\ln x - \\ln y$ · $\\ln x^k = k \\ln x$.'] },
          { k: 'adv', t: '$\\ln(x + y) \\neq \\ln x + \\ln y$. El logaritmo convierte productos en sumas, no sumas en sumas.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. ¿Cuánto valen 2000 € al 5 % anual compuesto durante 3 años?', correccion: '$2000 \\cdot 1.05^3 = 2315.25$ €.' },
      { enunciado: '2. Resuelve $2^x = 32$.', correccion: '$32 = 2^5 \\Rightarrow x = 5$.' },
      { enunciado: '3. ¿En cuántos años se duplica un capital al 6 % compuesto anual?', correccion: '$1.06^t = 2 \\Rightarrow t = \\ln 2 / \\ln 1.06 \\approx 11.9$ años.' },
    ],
    mapa: [{ concepto: 'Compuesto', formula: '$S = P(1 + r/n)^{nt}$' }, { concepto: 'Continuo', formula: '$S = Pe^{rt}$' }, { concepto: 'Logaritmo', formula: '$\\ln x = y \\iff e^y = x$' }, { concepto: 'Duplicación', formula: '$t = \\ln 2/\\ln(1 + i)$' }],
    caso: { empresa: 'BBVA', titulo: 'Depósito con capitalización continua', modelo: '10 000 € al 3 % con capitalización continua durante 5 años: $S = 10\\,000\\,e^{0.15}$.', decision: '$S \\approx 11\\,618.34$ €. Comparar con la capitalización anual permite elegir el producto.', pregunta: '¿Cuánto más rinde la capitalización continua frente a la anual en este caso?' },
    aplicacion: [{ pregunta: '¿Para qué sirven los logaritmos en finanzas?', respuesta: 'Para despejar el tiempo o el tipo de interés en fórmulas exponenciales.' }],
    curiosidad: { titulo: 'Napier y las tablas que duplicaron la vida de los astrónomos', t: 'John Napier publicó en 1614 sus tablas de logaritmos, que convertían multiplicaciones en sumas. Se atribuye a Laplace la frase de que los logaritmos, al abreviar los cálculos, duplicaron la vida de los astrónomos.' },
    errores: [
      { error: '$\\ln(x + y) = \\ln x + \\ln y$.', porque: 'Se generaliza la propiedad del producto.', evitar: 'Solo productos y cocientes se separan.' },
      { error: 'Usar el tipo en porcentaje (4) en vez de en tanto por uno (0.04).', porque: 'Se copia el dato tal cual.', evitar: 'Divide entre 100 antes de sustituir.' },
    ],
    resumen: ['Compuesto: $P(1 + r/n)^{nt}$; continuo: $Pe^{rt}$.', 'El logaritmo es la inversa de la exponencial.', 'Para despejar un exponente, toma logaritmos.'],
    proxima: { titulo: 'Tema 3 · Límites', href: '/temas/3/limites/', descripcion: 'Qué le ocurre a una función cuando su entrada se acerca a un valor.' },
    verify: ['L2.4.p1', 'L2.4.p3', 'L2.4.caso'],
  },
];

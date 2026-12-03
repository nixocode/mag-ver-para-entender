import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t6: Leccion[] = [
  {
    tema: 6, slug: 'diferenciales-integral-indefinida', sesion: 1, minutos: 90, fuente: 'slides', haeussler: '14.1–14.3',
    titulo: 'Diferenciales e integración inmediata',
    subtitulo: 'Del cambio aproximado con la diferencial a recuperar una función a partir de su derivada: el coste total desde el coste marginal.',
    libroBase: `${HAE} Capítulo 14, secciones 14.1 «Diferenciales», 14.2 «La integral indefinida» y 14.3 «Integración con condiciones iniciales», pp. 612–633.`,
    objetivos: ['Calcular la diferencial $dy = f\'(x)\\,dx$ y usarla para aproximar cambios.', 'Entender la antiderivada como operación inversa de la derivada.', 'Aplicar las reglas de integración inmediata (potencia, constante, suma, $1/x$, $e^x$).', 'Hallar la constante de integración con una condición inicial.', 'Obtener el coste total a partir del coste marginal y los costes fijos.'],
    paraEmpezar: 'Si conoces cuánto cuesta cada unidad extra, ¿puedes reconstruir el coste total?',
    introduccion: 'Hasta ahora íbamos de la función a su derivada. Hoy hacemos el camino inverso: a partir del ritmo de cambio, recuperar la función. Es lo que hace un controller que conoce el coste marginal y necesita el coste total.',
    pregunta: '¿Qué función tiene esta derivada, y por qué siempre aparece un «+C»?',
    bloques: [
      {
        titulo: 'La diferencial', promesa: 'dy por la tangente, Δy por la curva.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Diferencial', t: '$dy = f\'(x)\\,dx$. Para $dx = \\Delta x$ pequeño, $\\Delta y \\approx dy$.' },
          { k: 'viz', id: 'diferencial-dy-dx' },
        ],
      },
      {
        titulo: 'La integral indefinida', promesa: 'Integrar es deshacer la derivada.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Antiderivada', t: ['$F$ es una antiderivada de $f$ si $F\' = f$. Todas las antiderivadas difieren en una constante:', '$\\int f(x)\\,dx = F(x) + C$.'] },
          { k: 'caja', etiqueta: 'Regla', titulo: 'Integrales inmediatas', t: ['$\\int x^n dx = \\dfrac{x^{n+1}}{n+1} + C$ ($n \\neq -1$) · $\\int \\dfrac{1}{x}dx = \\ln|x| + C$', '$\\int e^x dx = e^x + C$ · $\\int k\\,f = k\\int f$ · $\\int (f \\pm g) = \\int f \\pm \\int g$'] },
          { k: 'viz', id: 'familia-antiderivadas' },
          { k: 'ejemplo', desde: 'E6.1', titulo: 'Integral de un polinomio', economica: false },
          { k: 'ejemplo', desde: 'E6.2', titulo: 'Potencias, 1/x y exponencial', economica: false },
          { k: 'adv', t: 'Nunca olvides el $+C$. Y comprueba siempre derivando: si la derivada de tu resultado no es el integrando, hay un error.' },
        ],
      },
      {
        titulo: 'Condiciones iniciales', promesa: 'Un dato elige una curva de toda la familia.',
        items: [
          { k: 'p', t: 'Integra primero (con $+C$) y después sustituye el dato $(x_0, y_0)$ para despejar $C$. En economía, el dato suele ser el coste fijo: $c(0) = $ costes fijos.' },
          { k: 'ejemplo', desde: 'E6.3', titulo: 'Coste total a partir del coste marginal' },
          { k: 'ejemplo', desde: 'E6.4', titulo: 'Demanda a partir del ingreso marginal' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\int (4x^3 - 6x + 1)\\,dx$.', correccion: '$x^4 - 3x^2 + x + C$.' },
      { enunciado: '2. Calcula $\\int \\left(\\dfrac{2}{x} + e^x\\right)dx$.', correccion: '$2\\ln|x| + e^x + C$.' },
      { enunciado: '3. Halla $y$ si $y\' = 3x^2$ e $y(1) = 5$.', correccion: '$y = x^3 + C$; $1 + C = 5 \\Rightarrow C = 4$. $y = x^3 + 4$.' },
    ],
    mapa: [{ concepto: 'Diferencial', formula: '$dy = f\'(x)\\,dx$' }, { concepto: 'Antiderivada', formula: '$\\int f = F + C \\iff F\' = f$' }, { concepto: 'Potencia', formula: '$\\int x^n = \\dfrac{x^{n+1}}{n+1} + C$' }, { concepto: '1/x', formula: '$\\int \\dfrac{dx}{x} = \\ln|x| + C$' }, { concepto: 'Condición inicial', formula: 'sustituir $(x_0, y_0)$ para hallar $C$' }],
    caso: { empresa: 'Iberdrola', titulo: 'Coste de generación a partir del coste marginal', modelo: 'Coste marginal de una central: $c\'(q) = 0.4q + 15$ €/MWh; costes fijos diarios 2000 €.', decision: '$c(q) = 0.2q^2 + 15q + 2000$; generar 100 MWh cuesta $c(100) = 5500$ €.', pregunta: '¿Qué representa económicamente la constante C en este caso?' },
    aplicacion: [{ pregunta: '¿Para qué sirve integrar en la gestión?', respuesta: 'Para pasar de magnitudes marginales (por unidad extra) a totales: coste, ingreso o beneficio acumulado.' }],
    curiosidad: { titulo: 'La ∫ es una S alargada', t: 'Leibniz eligió en 1675 el símbolo $\\int$ como una S alargada, de *summa*: la integral es una suma de infinitos trocitos $f(x)\\,dx$. El mismo manuscrito introduce la notación $dx$.' },
    errores: [
      { error: 'Olvidar el $+C$.', porque: 'Se piensa en una sola antiderivada.', evitar: 'Escríbelo en el mismo paso en que integras.' },
      { error: '$\\int x^{-1} dx = x^0/0$.', porque: 'Se aplica la regla de la potencia con $n = -1$.', evitar: '$\\int dx/x = \\ln|x| + C$.' },
      { error: 'Integrar un producto como producto de integrales.', porque: 'Se generaliza la regla de la suma.', evitar: 'Expande primero o usa sustitución (sesión 2).' },
    ],
    resumen: ['$dy = f\'(x)dx$ aproxima $\\Delta y$.', 'Integrar es deshacer la derivada; siempre $+C$.', 'Una condición inicial fija $C$.', 'Coste total = ∫ coste marginal + costes fijos.'],
    proxima: { titulo: 'Más integración inmediata y el teorema fundamental', href: '/temas/6/teorema-fundamental/', descripcion: 'Sustitución, integral definida y la conexión entre área y antiderivada.' },
    verify: ['L6.1.p1', 'L6.1.p2', 'L6.1.p3', 'L6.1.caso'],
  },
  {
    tema: 6, slug: 'teorema-fundamental', sesion: 2, minutos: 90, fuente: 'slides', haeussler: '14.4–14.7',
    titulo: 'Más integración inmediata y el teorema fundamental',
    subtitulo: 'Sustitución, manipulación previa y el teorema que convierte el área bajo una curva en una resta de dos números.',
    libroBase: `${HAE} Capítulo 14, secciones 14.4 a 14.7, pp. 634–664.`,
    objetivos: ['Integrar por sustitución reconociendo $u$ y $du$.', 'Ajustar factores constantes (nunca variables).', 'Hacer manipulación previa: dividir, expandir o factorizar antes de integrar.', 'Aproximar un área con sumas de rectángulos.', 'Aplicar el teorema fundamental del cálculo para integrales definidas.', 'Interpretar la integral definida como acumulación.'],
    paraEmpezar: '¿Cómo se calcula el área de algo que no es un rectángulo?',
    introduccion: 'Con rectángulos cada vez más estrechos se aproxima cualquier área. El teorema fundamental dice algo sorprendente: el límite de esas sumas se obtiene con una antiderivada, sin sumar nada.',
    pregunta: '¿Qué relación hay entre el área bajo una curva y la antiderivada de la función?',
    bloques: [
      {
        titulo: 'Integración por sustitución', promesa: 'Detecta la función de dentro y su derivada.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Sustitución', t: ['Si el integrando es $f(g(x))\\,g\'(x)$, con $u = g(x)$ y $du = g\'(x)dx$: $\\int f(g(x))g\'(x)dx = \\int f(u)\\,du$.', 'Formulario: $\\int u^n u\' dx = \\dfrac{u^{n+1}}{n+1} + C$, $\\int \\dfrac{u\'}{u}dx = \\ln|u| + C$, $\\int e^u u\' dx = e^u + C$.'] },
          { k: 'viz', id: 'sustitucion-patron' },
          { k: 'ejemplo', desde: 'E6.5', titulo: 'Sustitución con una potencia', economica: false },
          { k: 'ejemplo', desde: 'E6.6', titulo: 'Exponencial y logaritmo por sustitución', economica: false },
          { k: 'adv', t: 'Solo se pueden ajustar **constantes**: si falta un 2, se multiplica por 1/2. Si falta una $x$, la sustitución no sirve.' },
          { k: 'ejemplo', desde: 'E6.7', titulo: 'Manipulación previa: dividir antes de integrar', economica: false },
        ],
      },
      {
        titulo: 'Del rectángulo al área exacta', promesa: 'Sumas de Riemann y el teorema fundamental.',
        items: [
          { k: 'viz', id: 'riemann' },
          { k: 'caja', etiqueta: 'Teorema', titulo: 'Fundamental del cálculo', t: 'Si $f$ es continua en $[a, b]$ y $F$ es una antiderivada de $f$: $\\displaystyle\\int_a^b f(x)\\,dx = F(b) - F(a)$.' },
          { k: 'viz', id: 'teorema-fundamental' },
          { k: 'ejemplo', desde: 'E6.8', titulo: 'Una integral definida', economica: false },
          { k: 'ejemplo', desde: 'E6.9', titulo: 'Integral definida con sustitución', economica: false },
          { k: 'ejemplo', desde: 'E6.17', titulo: 'Cambiar los límites o volver a x', economica: false },
          { k: 'ejemplo', desde: 'E6.13', titulo: 'Ingreso acumulado' },
          { k: 'casio', ruta: 'Plantilla ∫ (tecla ∫□): introduce la función y los límites para comprobar el resultado.' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\int 2x(x^2 + 3)^5\\,dx$.', correccion: '$u = x^2 + 3$, $du = 2x\\,dx$: $\\int u^5 du = \\dfrac{(x^2 + 3)^6}{6} + C$.' },
      { enunciado: '2. Calcula $\\int_0^2 (3x^2 + 1)\\,dx$.', correccion: '$[x^3 + x]_0^2 = 10$.' },
      { enunciado: '3. Calcula $\\int e^{5x}\\,dx$.', correccion: '$\\dfrac{e^{5x}}{5} + C$.' },
    ],
    mapa: [{ concepto: 'Sustitución', formula: '$u = g(x)$, $du = g\'(x)dx$' }, { concepto: 'Potencia compuesta', formula: '$\\int u^n u\' = \\dfrac{u^{n+1}}{n+1}$' }, { concepto: 'Logaritmo', formula: '$\\int \\dfrac{u\'}{u} = \\ln|u|$' }, { concepto: 'TFC', formula: '$\\int_a^b f = F(b) - F(a)$' }, { concepto: 'Acumulación', formula: '$A\'(x) = f(x)$' }],
    caso: { empresa: 'Repsol', titulo: 'Ventas acumuladas a partir del ritmo de ventas', modelo: 'Ritmo de ventas de un nuevo lubricante: $f(t) = 300 + 20t$ miles de € al mes.', decision: 'Ventas del primer semestre: $\\int_0^6 (300 + 20t)\\,dt = 2160$ miles de €.', pregunta: '¿Qué significa el término $20t$ en el ritmo de ventas?' },
    aplicacion: [{ pregunta: '¿Para qué sirve la integral definida?', respuesta: 'Para acumular un ritmo: ventas totales a partir de las ventas por mes, coste total a partir del marginal, energía a partir de la potencia.' }],
    curiosidad: { titulo: 'Arquímedes ya sumaba rectángulos', t: 'Hacia el 250 a. C., Arquímedes calculó el área bajo una parábola agotando la región con triángulos cada vez más pequeños, y obtuvo 4/3 del triángulo inscrito. Es la misma idea que las sumas de Riemann, dos mil años antes.' },
    errores: [
      { error: 'Ajustar una variable en la sustitución.', porque: 'Se intenta forzar que aparezca $du$.', evitar: 'Solo constantes. Si falta una $x$, busca otra $u$.' },
      { error: 'Usar los límites de $x$ con la variable $u$.', porque: 'Se cambian la variable pero no los límites.', evitar: 'Cambia los límites o vuelve a $x$ antes de evaluar.' },
      { error: 'Escribir $+C$ en una integral definida.', porque: 'Hábito de la indefinida.', evitar: 'En $F(b) - F(a)$ la constante se cancela.' },
    ],
    resumen: ['Sustitución: detecta $u$ y $du$; ajusta solo constantes.', 'Manipulación previa antes de integrar.', 'Teorema fundamental: $\\int_a^b f = F(b) - F(a)$.', 'La integral definida acumula un ritmo.'],
    proxima: { titulo: 'Aplicaciones de la integral definida', href: '/temas/6/aplicaciones-integral/', descripcion: 'Áreas, áreas entre curvas, excedentes e integración aproximada.' },
    verify: ['L6.2.p1', 'L6.2.p2', 'L6.2.p3', 'L6.2.caso'],
  },
  {
    tema: 6, slug: 'aplicaciones-integral', sesion: 3, minutos: 90, fuente: 'slides', haeussler: '14.8–14.11',
    titulo: 'Aplicaciones de la integral definida',
    subtitulo: 'De la integración aproximada al área entre curvas y los excedentes del consumidor y del productor.',
    libroBase: `${HAE} Capítulo 14, secciones 14.8 a 14.11, pp. 665–690.`,
    objetivos: ['Calcular áreas revisando el signo de la función.', 'Calcular el área entre dos curvas.', 'Calcular los excedentes del consumidor y del productor.', 'Aproximar integrales con trapecios y Simpson a partir de datos.'],
    paraEmpezar: '¿Cuánto ganan los consumidores que habrían pagado más?',
    introduccion: 'La integral definida es un área con signo. Para áreas reales, y para medir el bienestar de consumidores y productores, hay que saber cuándo restar y cuándo partir.',
    pregunta: '¿Cómo se calcula un área (o un excedente) con integrales sin que lo que queda bajo el eje reste?',
    bloques: [
      {
        titulo: 'Áreas', promesa: 'Revisar el signo y partir en tramos.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Área bajo una curva', t: ['1. Halla dónde $f$ corta el eje en $[a, b]$.', '2. Integra en cada tramo.', '3. Suma los **valores absolutos**.'] },
          { k: 'viz', id: 'area-con-signo' },
          { k: 'ejemplo', desde: 'E6.10', titulo: 'Área con un tramo bajo el eje', economica: false },
          { k: 'caja', etiqueta: 'Regla', titulo: 'Área entre curvas', t: '$A = \\int_a^b [\\text{superior} - \\text{inferior}]\\,dx$, con $a$ y $b$ los puntos de corte.' },
          { k: 'viz', id: 'area-entre-curvas' },
          { k: 'ejemplo', desde: 'E6.11', titulo: 'Área entre una parábola y una recta', economica: false },
        ],
      },
      {
        titulo: 'Excedentes del consumidor y del productor', promesa: 'El área entre la curva y el precio de equilibrio.',
        items: [
          { k: 'caja', etiqueta: 'Definición', titulo: 'Excedentes', t: ['$EC = \\int_0^{q_0} D(q)\\,dq - p_0 q_0$', '$EP = p_0 q_0 - \\int_0^{q_0} S(q)\\,dq$'] },
          { k: 'viz', id: 'excedentes' },
          { k: 'ejemplo', desde: 'E6.12', titulo: 'Equilibrio y excedentes' },
        ],
      },
      {
        titulo: 'Integración aproximada', promesa: 'Cuando solo hay datos, trapecios o parábolas.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Trapecio y Simpson', t: ['Trapecio: $\\int_a^b f \\approx \\tfrac{h}{2}[f_0 + 2f_1 + \\cdots + 2f_{n-1} + f_n]$.', 'Simpson ($n$ par): $\\tfrac{h}{3}[f_0 + 4f_1 + 2f_2 + \\cdots + 4f_{n-1} + f_n]$.'] },
          { k: 'ejemplo', desde: 'E6.14', titulo: 'Energía a partir de lecturas horarias' },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Halla el área bajo $y = 4 - x^2$ entre $x = -2$ y $x = 2$.', correccion: '$\\int_{-2}^{2}(4 - x^2)dx = [4x - x^3/3]_{-2}^{2} = 32/3$.' },
      { enunciado: '2. Halla el área entre $y = x$ e $y = x^2$.', correccion: 'Cortes en 0 y 1; $\\int_0^1 (x - x^2)dx = 1/6$.' },
      { enunciado: '3. Demanda $p = 50 - q$ y precio de mercado 30 €. Calcula el excedente del consumidor.', correccion: '$q_0 = 20$; $EC = \\int_0^{20}(50 - q)dq - 30 \\cdot 20 = 800 - 600 = 200$ €.' },
    ],
    mapa: [{ concepto: 'Área', formula: 'partir en raíces, sumar $|\\int|$' }, { concepto: 'Entre curvas', formula: '$\\int(\\text{sup} - \\text{inf})$' }, { concepto: 'EC', formula: '$\\int_0^{q_0} D - p_0q_0$' }, { concepto: 'EP', formula: '$p_0q_0 - \\int_0^{q_0} S$' }, { concepto: 'Simpson', formula: '$\\tfrac{h}{3}[f_0 + 4f_1 + 2f_2 + \\cdots]$' }],
    caso: { empresa: 'Ikea', titulo: 'Excedentes en el mercado de una estantería', modelo: 'Demanda $p = 100 - 0.5q$, oferta $p = 20 + 1.5q$ (miles de unidades, €).', decision: 'Equilibrio en $q_0 = 40$, $p_0 = 80$ €: $EC = 400$ y $EP = 1200$ (miles de €). Un descuento puntual traslada excedente del productor al consumidor.', pregunta: 'Si Ikea baja el precio a 70 € sin cambiar la oferta, ¿quién gana y quién pierde?' },
    aplicacion: [{ pregunta: '¿Para qué sirven los excedentes?', respuesta: 'Para medir cuánto valor obtienen consumidores y productores de un mercado, y evaluar impuestos, subvenciones o precios máximos.' }, { pregunta: '¿Para qué sirven trapecio y Simpson?', respuesta: 'Para integrar datos medidos (consumos, caudales) cuando no hay fórmula.' }],
    curiosidad: { titulo: 'Dupuit y el valor de un puente', t: 'En 1844, el ingeniero francés Jules Dupuit se preguntó cuánto vale para la sociedad un puente gratuito. Su respuesta, el área bajo la curva de demanda, es el antecedente del excedente del consumidor que Marshall formalizó después.' },
    errores: [
      { error: 'Integrar directamente una función que cambia de signo y llamarlo área.', porque: 'Las partes bajo el eje restan.', evitar: 'Parte en las raíces y suma valores absolutos.' },
      { error: 'Restar al revés en el área entre curvas.', porque: 'No se comprueba cuál está arriba.', evitar: 'Evalúa ambas en un punto intermedio.' },
      { error: 'Usar Simpson con $n$ impar.', porque: 'Simpson agrupa intervalos de dos en dos.', evitar: 'Comprueba que $n$ es par.' },
    ],
    resumen: ['Área real: partir en las raíces y sumar valores absolutos.', 'Entre curvas: superior menos inferior.', 'EC y EP: áreas respecto al precio de equilibrio.', 'Con datos: trapecio o Simpson.'],
    proxima: { titulo: 'Integración por partes y de funciones racionales', href: '/temas/6/partes-y-racionales/', descripcion: 'Las dos técnicas del formulario que faltan.' },
    verify: ['L6.3.p1', 'L6.3.p2', 'L6.3.p3', 'L6.3.caso'],
  },
  {
    tema: 6, slug: 'partes-y-racionales', sesion: 4, minutos: 75, fuente: 'propuesto', propuesto: true, haeussler: '15.1–15.2',
    titulo: 'Integración por partes y de funciones racionales',
    subtitulo: 'La regla del producto al revés, y cómo partir una fracción en trozos que se integran solos.',
    libroBase: `${HAE} Capítulo 15, secciones 15.1 «Integración por partes» y 15.2 «Integración por fracciones parciales», pp. 694–708.`,
    objetivos: ['Elegir $u$ y $dv$ (criterio ILATE).', 'Calcular $\\int x e^x dx$, $\\int \\ln x\\,dx$ y $\\int x \\ln x\\,dx$.', 'Dividir antes de integrar cuando el grado del numerador es mayor o igual.', 'Descomponer en fracciones simples con raíces reales simples y múltiples.'],
    paraEmpezar: '¿Cómo se divide un polinomio? (y por qué hace falta para integrar)',
    introduccion: 'El formulario del examen incluye dos técnicas que no aparecen en las sesiones: integración por partes y de funciones racionales. Esta lección propuesta las cubre en el estilo de las demás.',
    pregunta: '¿Qué hago cuando el integrando es un producto que no encaja en ninguna sustitución, o una fracción de polinomios?',
    bloques: [
      {
        titulo: 'Integración por partes', promesa: 'La regla del producto, leída al revés.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Por partes', t: ['$\\int u\\,dv = u\\,v - \\int v\\,du$', 'ILATE para elegir $u$: Inversas trigonométricas, Logaritmos, Algebraicas, Trigonométricas, Exponenciales.'] },
          { k: 'ejemplo', desde: 'E6.15', titulo: 'Tres integrales por partes', economica: false },
          { k: 'adv', t: 'En $\\int x e^x dx$, elegir $u = e^x$ complica la integral ($\\int \\tfrac{x^2}{2} e^x dx$). Con $u = x$ se simplifica.' },
        ],
      },
      {
        titulo: 'Funciones racionales', promesa: 'Dividir si hace falta, y descomponer.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Procedimiento', t: ['1. Si grado P ≥ grado Q, divide: $P/Q = c(x) + r(x)/Q$.', '2. Factoriza $Q$.', '3. Descompón: $\\dfrac{r}{(x - a)(x - b)} = \\dfrac{A}{x - a} + \\dfrac{B}{x - b}$ (raíz doble: $\\dfrac{A}{x-a} + \\dfrac{B}{(x-a)^2}$).', '4. Integra cada fracción: $\\int \\dfrac{dx}{x - a} = \\ln|x - a|$.'] },
          { k: 'ejemplo', desde: 'E6.16', titulo: 'Fracciones simples y división previa', economica: false },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Calcula $\\int x e^{2x}\\,dx$.', correccion: '$u = x$, $dv = e^{2x}dx$, $v = e^{2x}/2$: $\\dfrac{x e^{2x}}{2} - \\dfrac{e^{2x}}{4} + C$.' },
      { enunciado: '2. Calcula $\\int \\dfrac{dx}{(x - 1)(x + 1)}$.', correccion: '$\\dfrac{1}{(x-1)(x+1)} = \\dfrac{1/2}{x - 1} - \\dfrac{1/2}{x + 1}$: $\\tfrac{1}{2}\\ln|x - 1| - \\tfrac{1}{2}\\ln|x + 1| + C$.' },
    ],
    mapa: [{ concepto: 'Por partes', formula: '$\\int u\\,dv = uv - \\int v\\,du$' }, { concepto: 'ILATE', formula: 'orden de preferencia para $u$' }, { concepto: 'Fracciones simples', formula: '$\\dfrac{A}{x - a} + \\dfrac{B}{x - b}$' }, { concepto: 'Integral', formula: '$\\int \\dfrac{dx}{x - a} = \\ln|x - a|$' }],
    caso: { empresa: 'BBVA', titulo: 'Valor presente de un flujo creciente', modelo: 'Un flujo de ingresos $f(t) = 1000t$ € al año descontado continuamente: $\\int t\\,e^{-rt}dt$ aparece al calcular su valor presente.', decision: 'La integral se resuelve por partes con $u = t$. Es la base de la valoración de proyectos con ingresos crecientes.', pregunta: '¿Por qué conviene $u = t$ y no $u = e^{-rt}$?' },
    aplicacion: [{ pregunta: '¿Dónde aparecen estas técnicas?', respuesta: 'En valor presente de flujos, en modelos de crecimiento logístico y en cualquier integral que mezcle polinomios con exponenciales o logaritmos.' }],
    curiosidad: { titulo: 'Por partes es la regla del producto al revés', t: 'Con la notación de Leibniz, $d(uv) = u\\,dv + v\\,du$; integrando ambos lados y despejando sale $\\int u\\,dv = uv - \\int v\\,du$. Brook Taylor la usó en forma moderna en 1715.' },
    errores: [
      { error: 'Elegir $u = e^x$ en $\\int x e^x dx$.', porque: 'No se aplica ILATE.', evitar: 'La parte algebraica ($x$) va antes que la exponencial.' },
      { error: 'Olvidar el signo menos de $-\\int v\\,du$.', porque: 'Se copia la fórmula deprisa.', evitar: 'Escribe la fórmula completa antes de sustituir.' },
      { error: 'Descomponer sin dividir antes.', porque: 'No se comparan los grados.', evitar: 'Si grado P ≥ grado Q, divide primero.' },
      { error: 'Escribir $\\ln(x - a)$ sin valor absoluto.', porque: 'Se olvida el dominio.', evitar: '$\\ln|x - a|$.' },
    ],
    resumen: ['Por partes: $\\int u\\,dv = uv - \\int v\\,du$, con $u$ según ILATE.', 'Racionales: dividir si hace falta, factorizar, descomponer, integrar logaritmos.'],
    proxima: { titulo: 'Tema 7 · Funciones de varias variables', href: '/temas/7/varias-variables-parciales/', descripcion: 'Cuando el coste depende de más de una cosa.' },
    verify: ['L6.4.p1', 'L6.4.p2'],
  },
];

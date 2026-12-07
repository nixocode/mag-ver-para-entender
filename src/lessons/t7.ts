import type { Leccion } from './types';

const HAE = 'Haeussler, E. F., Paul, R. S. y Wood, R. J. (2008). Matemáticas para administración y economía (12.ª ed.). Pearson Educación.';

export const t7: Leccion[] = [
  {
    tema: 7, slug: 'varias-variables-parciales', sesion: 1, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '17.1–17.3',
    titulo: 'Funciones de varias variables y derivadas parciales',
    subtitulo: 'Funciones de dos variables, curvas de nivel y derivadas parciales.',
    libroBase: `${HAE} Capítulo 17, secciones 17.1 «Funciones de varias variables», 17.2 «Derivadas parciales» y 17.3 «Aplicaciones de las derivadas parciales», pp. 745–760.`,
    objetivos: ['Evaluar una función de dos o más variables e interpretar su dominio en un contexto empresarial.', 'Representar $z = f(x, y)$ con su superficie y sus curvas de nivel (isocuantas, curvas de indiferencia).', 'Calcular derivadas parciales tratando las demás variables como constantes.', 'Interpretar $\\partial c/\\partial x$ y $\\partial c/\\partial y$ como costes marginales, y $P_L$, $P_K$ como productividades marginales.', 'Trabajar con la función Cobb–Douglas y sus rendimientos a escala.', 'Clasificar dos productos como competitivos o complementarios.'],
    paraEmpezar: 'Si mañana la fábrica hace una bici eléctrica más, ¿cuánto sube el coste?',
    introduccion: 'El coste de una fábrica de bicicletas depende de cuántas urbanas **y** cuántas eléctricas produce. Para medir el efecto de una sola variable hay que congelar las demás: eso es una derivada parcial.',
    pregunta: '¿Cómo se mide el efecto de una sola variable cuando la función depende de varias?',
    bloques: [
      {
        titulo: 'Funciones de varias variables', promesa: 'Superficies y mapas de curvas de nivel.',
        items: [
          { k: 'caja', etiqueta: 'Definición', t: ['Una función de dos variables asigna a cada par $(x, y)$ de su dominio un único número $z = f(x, y)$. Su gráfica es una **superficie**.', 'Sus **curvas de nivel** $f(x, y) = k$ son los puntos de igual altura: en economía, **isocuantas** (igual producción) y **curvas de indiferencia** (igual utilidad).'] },
          { k: 'practica', items: ['Coste conjunto $c(x, y)$; producción $P(L, K)$; demanda de A que depende de $p_A$ y $p_B$.', 'Leer un mapa de curvas de nivel es como leer un mapa topográfico: líneas juntas significan «pendiente fuerte».'] },
          { k: 'adv', t: 'El dominio también tiene sentido económico: cantidades y precios no negativos.' },
          { k: 'viz', id: 'superficie-y-niveles' },
          { k: 'ejemplo2', titulo: 'Coste conjunto de dos líneas de producción', enunciado: 'Una fábrica produce $x$ bicicletas urbanas e $y$ eléctricas por semana, con coste $c(x, y) = 0.05x^2 + 40x + 60y + 3000$ €. Calcula el coste de producir 100 urbanas y 50 eléctricas, y los costes marginales en ese punto.', planteamiento: 'Se evalúa $c$ en $(100, 50)$. Para $\\partial c/\\partial x$ se deriva tratando $y$ como constante; para $\\partial c/\\partial y$, tratando $x$ como constante.', pasos: [{ expr: '$c(100, 50) = 0.05 \\cdot 100^2 + 40 \\cdot 100 + 60 \\cdot 50 + 3000$' }, { expr: '$= 500 + 4000 + 3000 + 3000 = 10\\,500$' }, { expr: '$\\partial c/\\partial x = 0.1x + 40 \\to 0.1(100) + 40 = 50$' }, { expr: '$\\partial c/\\partial y = 60$', why: 'No depende de x ni de y.' }], resultado: '$c(100, 50) = 10\\,500$ €; $\\partial c/\\partial x = 50$ €/bici urbana; $\\partial c/\\partial y = 60$ €/bici eléctrica', interpretacion: 'Con 100 urbanas y 50 eléctricas, fabricar una urbana más (manteniendo las eléctricas) cuesta unos 50 €. Una eléctrica más cuesta 60 €, cualquiera que sea el volumen.', verify: ['T7.EJ1p', 'T7.EJ1a', 'T7.EJ1b', 'T7.EJ1c'] },
        ],
      },
      {
        titulo: 'Derivadas parciales', promesa: 'Una pendiente en un corte de la superficie.',
        items: [
          { k: 'caja', etiqueta: 'Definición', t: ['$\\dfrac{\\partial f}{\\partial x} = f_x(x, y) = \\lim_{h\\to0} \\dfrac{f(x + h, y) - f(x, y)}{h}$.', 'Se deriva respecto a $x$ **tratando $y$ como constante** (y simétricamente para $y$).'] },
          { k: 'p', t: 'Geométricamente, $f_x(a, b)$ es la pendiente de la curva que se obtiene al cortar la superficie con el plano $y = b$. Todas las reglas del Tema 4 siguen valiendo.' },
          { k: 'viz', id: 'corte-parcial' },
          { k: 'ejemplo2', titulo: 'Derivadas parciales de un polinomio', enunciado: 'Si $f(x, y) = x^3y^2 - 4xy + 2y^3$, encuentra $f_x$ y $f_y$, y evalúalas en $(1, 2)$.', pasos: [{ expr: '$f_x = 3x^2y^2 - 4y$', why: 'y es constante: $y^2$ y $2y^3$ se tratan como números.' }, { expr: '$f_y = 2x^3y - 4x + 6y^2$', why: 'x es constante.' }, { expr: '$f_x(1, 2) = 3 \\cdot 1 \\cdot 4 - 8 = 4$' }, { expr: '$f_y(1, 2) = 4 - 4 + 24 = 24$' }], resultado: '$f_x(1, 2) = 4$; $f_y(1, 2) = 24$', economica: false, interpretacion: 'Cerca de $(1, 2)$, $f$ es mucho más sensible a $y$ que a $x$.', otrasVias: [{ titulo: 'Definición por límite', pasos: [{ expr: '$f_x(1,2) = \\lim_{h\\to0} \\frac{f(1+h,2)-f(1,2)}{h}$' }, { expr: '$f(1+h,2) = 4(1+h)^3 - 8(1+h) + 16$' }, { expr: '$= \\lim_{h\\to0} (4 + 12h + 4h^2) = 4$ ✓' }] }], verify: ['T7.EJ2a', 'T7.EJ2b'] },
          { k: 'ejemplo2', titulo: 'Productividad marginal (Cobb–Douglas)', enunciado: 'Una planta tiene función de producción $P = 20L^{0.6}K^{0.4}$ ($L$ = horas de trabajo, $K$ = capital en miles de €). Con $L = 32$ y $K = 243$, calcula $P$ y las productividades marginales.', planteamiento: '$P_L$ y $P_K$ con la regla de la potencia, tratando la otra variable como constante. $32^{0.2} = 2$ y $243^{0.2} = 3$.', pasos: [{ expr: '$32^{0.6} = 8$; $243^{0.4} = 9$ ⇒ $P = 20 \\cdot 8 \\cdot 9 = 1440$' }, { expr: '$P_L = 0.6 \\cdot 20\\,L^{-0.4}K^{0.4} = 12 \\cdot \\dfrac{243^{0.4}}{32^{0.4}} = 12 \\cdot \\dfrac{9}{4} = 27$' }, { expr: '$P_K = 0.4 \\cdot 20\\,L^{0.6}K^{-0.6} = 8 \\cdot \\dfrac{32^{0.6}}{243^{0.6}} = 8 \\cdot \\dfrac{8}{27} = 64/27 \\approx 2.37$' }, { expr: 'Euler: $L P_L + K P_K = 32 \\cdot 27 + 243 \\cdot \\tfrac{64}{27} = 864 + 576 = 1440 = P$ ✓', why: 'Rendimientos constantes porque 0.6 + 0.4 = 1.' }], resultado: '$P = 1440$; $P_L = 27$ unidades/hora; $P_K \\approx 2.37$ unidades por mil €', interpretacion: 'Una hora más de trabajo aporta unas 27 unidades; mil euros más de capital, unas 2.4. A estos precios relativos, conviene contratar trabajo antes que capital.', verify: ['T7.EJ3p', 'T7.EJ3a', 'T7.EJ3b', 'T7.EJ3c', 'T7.EJ3d'] },
          { k: 'ejemplo2', titulo: '¿Competitivos o complementarios?', enunciado: 'Las demandas de dos marcas de café en cápsulas son $q_A = 200 - 3p_A + 2p_B$ y $q_B = 150 + p_A - 4p_B$. Clasifícalas.', pasos: [{ expr: '$\\partial q_A/\\partial p_B = 2 > 0$' }, { expr: '$\\partial q_B/\\partial p_A = 1 > 0$' }, { expr: 'Ambas positivas ⇒ competitivos (sustitutivos)' }], resultado: 'Productos competitivos', interpretacion: 'Si sube el precio de una marca, se vende más de la otra. Con signos negativos serían complementarios (cafetera y cápsulas).', verify: ['T7.EJ4a', 'T7.EJ4b'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Para $f(x, y) = x^2y + 3y^2$, calcula $f_x$ y $f_y$ en $(1, 2)$.', correccion: '$f_x = 2xy \\to 4$; $f_y = x^2 + 6y \\to 13$.' },
      { enunciado: '2. Con $P = 20L^{0.6}K^{0.4}$, ¿qué tipo de rendimientos a escala hay?', correccion: '$0.6 + 0.4 = 1$: rendimientos constantes (duplicar $L$ y $K$ duplica $P$).' },
    ],
    mapa: [{ concepto: 'Parciales', formula: '$f_x$, $f_y$: «la otra es constante»' }, { concepto: 'Curvas de nivel', formula: '$f(x, y) = k$' }, { concepto: 'Cobb–Douglas', formula: '$P = AL^aK^b$, $P_L = aP/L$, $P_K = bP/K$' }, { concepto: 'Competitivos', formula: '$\\partial q_A/\\partial p_B > 0$, $\\partial q_B/\\partial p_A > 0$' }, { concepto: 'Complementarios', formula: 'ambas $< 0$' }],
    caso: { empresa: 'Inditex', titulo: 'Coste conjunto de dos líneas en una planta de confección', modelo: '$c(x, y)$ con un término cruzado $0.02xy$: las dos líneas comparten maquinaria.', decision: 'Qué línea ampliar si la otra ya va al límite: el coste marginal de una depende del volumen de la otra.', pregunta: '¿Qué significa económicamente que $\\partial c/\\partial x$ dependa de $y$?' },
    aplicacion: [{ pregunta: '¿Para qué sirven las derivadas parciales?', respuesta: 'Para aislar el efecto de una decisión (una línea, un factor, un precio) cuando el resultado depende de varias.' }, { pregunta: '¿Y las curvas de nivel?', respuesta: 'Para ver combinaciones equivalentes: todas las mezclas de trabajo y capital que dan la misma producción.' }],
    curiosidad: { titulo: 'Cobb, Douglas y una función de 1928', t: 'El economista Paul Douglas y el matemático Charles Cobb ajustaron a datos de la industria estadounidense (1899–1922) una función $P = A L^a K^b$ y la publicaron en 1928 en la *American Economic Review*, con exponentes cercanos a 3/4 y 1/4. Douglas acabó siendo senador de Estados Unidos.' },
    errores: [
      { error: 'Derivar $y^2$ como $2y$ al calcular $f_x$.', porque: 'Hábito del Tema 4.', evitar: 'Tacha mentalmente la otra variable: «y es un número».' },
      { error: 'Olvidar que un término que solo contiene $y$ desaparece en $f_x$.', porque: 'Se deriva término a término sin mirar.', evitar: 'Revisa cada término.' },
      { error: 'Confundir productividad marginal con media ($P/L$).', porque: 'Las dos son «por unidad».', evitar: 'Marginal = derivada; media = cociente.' },
      { error: 'Clasificar competitivos mirando $\\partial q_A/\\partial p_A$.', porque: 'Se usa la derivada propia.', evitar: 'Deciden las derivadas **cruzadas**.' },
    ],
    resumen: ['Una función de varias variables se ve como superficie o como curvas de nivel.', '$f_x$ es la pendiente al cortar con $y$ fija.', 'Las reglas de derivación no cambian.', 'Cobb–Douglas con $a + b = 1$ tiene rendimientos constantes.', 'El signo de las parciales cruzadas clasifica competitivos y complementarios.'],
    proxima: { titulo: 'Extremos de funciones de dos variables', href: '/temas/7/extremos-dos-variables/', descripcion: 'Del punto más alto de una colina al mix de producción que maximiza el beneficio.' },
    verify: ['L7.1.p1'],
  },
  {
    tema: 7, slug: 'extremos-dos-variables', sesion: 2, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '17.5–17.7',
    titulo: 'Derivadas de orden superior, regla de la cadena y extremos libres',
    subtitulo: 'Derivadas parciales de segundo orden, puntos críticos y la prueba D para máximos, mínimos y sillas.',
    libroBase: `${HAE} Capítulo 17, secciones 17.5 «Derivadas parciales de orden superior», 17.6 «Regla de la cadena» y 17.7 «Máximos y mínimos para funciones de dos variables», pp. 763–777.`,
    objetivos: ['Calcular derivadas parciales de segundo orden y la derivada mixta.', 'Aplicar la regla de la cadena para funciones de varias variables.', 'Encontrar puntos críticos resolviendo $f_x = 0$ y $f_y = 0$.', 'Aplicar la prueba $D = f_{xx}f_{yy} - f_{xy}^2$.', 'Reconocer un punto silla.', 'Resolver problemas de beneficio con dos productos y de discriminación de precios.'],
    paraEmpezar: 'Una empresa vende dos productos. ¿Cuánto debe fabricar de cada uno?',
    introduccion: 'Con dos productos ya no basta una derivada: el beneficio depende de las dos cantidades y hay que anular las dos parciales a la vez.',
    pregunta: '¿Cómo se encuentran y clasifican los máximos y mínimos de una función de dos variables?',
    bloques: [
      {
        titulo: 'Segundo orden y regla de la cadena', promesa: 'Derivar dos veces y encadenar.',
        items: [
          { k: 'p', t: '$f_{xx}$, $f_{yy}$ y la mixta $f_{xy} = f_{yx}$ (para las funciones del curso). Regla de la cadena: si $z = f(x, y)$ con $x = x(t)$, $y = y(t)$, entonces $\\dfrac{dz}{dt} = f_x \\dfrac{dx}{dt} + f_y \\dfrac{dy}{dt}$.' },
          { k: 'ejemplo2', titulo: 'Regla de la cadena con dos variables', enunciado: '$z = x^2y$ con $x = 2t$, $y = t + 1$. Calcula $dz/dt$ en $t = 1$.', pasos: [{ expr: '$\\dfrac{dz}{dt} = f_x \\dfrac{dx}{dt} + f_y \\dfrac{dy}{dt}$' }, { expr: '$f_x = 2xy$, $f_y = x^2$' }, { expr: '$dx/dt = 2$, $dy/dt = 1$' }, { expr: 'En $t = 1$: $x = 2$, $y = 2$ ⇒ $\\dfrac{dz}{dt} = (2 \\cdot 2 \\cdot 2) \\cdot 2 + 2^2 \\cdot 1 = 16 + 4 = 20$' }], resultado: '$dz/dt = 20$ en $t = 1$', economica: false, otrasVias: [{ titulo: 'Sustituir primero', pasos: [{ expr: '$z = 4t^2(t + 1) = 4t^3 + 4t^2$' }, { expr: '$z\' = 12t^2 + 8t = 20$ en $t = 1$ ✓' }] }], verify: ['T7.EJ13p', 'T7.EJ13'] },
        ],
      },
      {
        titulo: 'Extremos libres', promesa: 'Puntos críticos y la prueba D.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Prueba de la segunda derivada (dos variables)', t: ['En un punto crítico $(a, b)$, con $D = f_{xx}f_{yy} - f_{xy}^2$:', '$D > 0$ y $f_{xx} < 0$ ⇒ máximo relativo · $D > 0$ y $f_{xx} > 0$ ⇒ mínimo relativo · $D < 0$ ⇒ punto silla · $D = 0$ ⇒ no concluye.'] },
          { k: 'adv', t: '$D = 0$ no significa «no hay extremo»: significa «esta prueba no decide» (como $f\'\'(a) = 0$ en el Tema 5).' },
          { k: 'viz', id: 'clasificador-puntos-criticos' },
          { k: 'ejemplo2', titulo: 'Un mínimo', enunciado: 'Halla y clasifica los puntos críticos de $f(x, y) = 2x^2 + y^2 - 2xy - 4x + 2y + 5$.', pasos: [{ expr: '$f_x = 4x - 2y - 4 = 0$; $f_y = 2y - 2x + 2 = 0$' }, { expr: 'De la segunda: $y = x - 1$. En la primera: $4x - 2(x - 1) - 4 = 2x - 2 = 0 \\Rightarrow x = 1$, $y = 0$' }, { expr: '$f_{xx} = 4$, $f_{yy} = 2$, $f_{xy} = -2$ ⇒ $D = 4 \\cdot 2 - (-2)^2 = 4 > 0$, $f_{xx} > 0$: mínimo' }, { expr: '$f(1, 0) = 2 - 4 + 5 = 3$' }], resultado: 'Mínimo relativo 3 en $(1, 0)$', economica: false, verify: ['T7.EJ5p', 'T7.EJ5a', 'T7.EJ5b', 'T7.EJ5c'] },
          { k: 'ejemplo2', titulo: 'Un punto silla', enunciado: 'Clasifica los puntos críticos de $f(x, y) = x^3 - 3x + y^2 - 4y$.', pasos: [{ expr: '$f_x = 3x^2 - 3 = 0 \\Rightarrow x = \\pm1$; $f_y = 2y - 4 = 0 \\Rightarrow y = 2$' }, { expr: '$f_{xx} = 6x$, $f_{yy} = 2$, $f_{xy} = 0$ ⇒ $D = 12x$' }, { expr: '$(1, 2)$: $D = 12 > 0$, $f_{xx} > 0$ ⇒ mínimo, $f = 1 - 3 + 4 - 8 = -6$' }, { expr: '$(-1, 2)$: $D = -12 < 0$ ⇒ punto silla, $f = -1 + 3 + 4 - 8 = -2$' }], resultado: 'Mínimo −6 en $(1, 2)$; punto silla en $(-1, 2)$', economica: false, interpretacion: 'En $(-1, 2)$ la superficie sube en una dirección y baja en otra, como una silla de montar.', verify: ['T7.EJ6p', 'T7.EJ6a', 'T7.EJ6b', 'T7.EJ6c'] },
        ],
      },
      {
        titulo: 'Aplicaciones: dos productos y dos mercados', promesa: 'IM = CM para cada producto.',
        items: [
          { k: 'ejemplo2', titulo: 'Beneficio con dos productos', enunciado: 'Una empresa vende A a 40 € y B a 50 €. Su coste es $c = x^2 + xy + y^2$. ¿Cuánto debe producir de cada uno?', pasos: [{ expr: '$B(x, y) = 40x + 50y - x^2 - xy - y^2$' }, { expr: '$B_x = 40 - 2x - y = 0$; $B_y = 50 - x - 2y = 0$' }, { expr: 'De la primera, $y = 40 - 2x$. En la segunda: $50 - x - 80 + 4x = 0 \\Rightarrow 3x = 30 \\Rightarrow x = 10$, $y = 20$' }, { expr: '$B_{xx} = -2$, $B_{yy} = -2$, $B_{xy} = -1$ ⇒ $D = (-2)(-2) - (-1)^2 = 3 > 0$, máximo' }, { expr: '$B(10, 20) = (400 + 1000) - (100 + 200 + 400) = 1400 - 700 = 700$' }], resultado: '10 unidades de A y 20 de B; beneficio máximo 700 €', interpretacion: 'Es el principio IM = CM del Tema 5 para cada producto: $40 = 2x + y$ y $50 = x + 2y$.', verify: ['T7.EJ7p', 'T7.EJ7a', 'T7.EJ7b', 'T7.EJ7c', 'T7.EJ7d'] },
          { k: 'ejemplo2', titulo: 'Discriminación de precios en dos mercados', enunciado: 'Un monopolista vende en A con $p_A = 120 - 2q_A$ y en B con $p_B = 90 - q_B$. Su coste es $c = 20(q_A + q_B) + 500$.', pasos: [{ expr: '$B = (120 - 2q_A)q_A + (90 - q_B)q_B - 20q_A - 20q_B - 500$' }, { expr: '$\\partial B/\\partial q_A = 120 - 4q_A - 20 = 100 - 4q_A = 0 \\Rightarrow q_A = 25$, $p_A = 70$' }, { expr: '$\\partial B/\\partial q_B = 90 - 2q_B - 20 = 70 - 2q_B = 0 \\Rightarrow q_B = 35$, $p_B = 55$' }, { expr: '$B = 70 \\cdot 25 + 55 \\cdot 35 - 20 \\cdot 60 - 500 = 1750 + 1925 - 1200 - 500 = 1975$' }], resultado: '$q_A = 25$ a 70 €, $q_B = 35$ a 55 €; beneficio 1975 €', interpretacion: 'El precio es más alto en el mercado menos sensible al precio.', verify: ['T7.EJ8p', 'T7.EJ8a', 'T7.EJ8b', 'T7.EJ8c', 'T7.EJ8d', 'T7.EJ8e'] },
        ],
      },
    ],
    practica: [
      { enunciado: '1. Halla y clasifica el punto crítico de $f(x, y) = x^2 + 2y^2 - 4x + 8y$.', correccion: '$f_x = 2x - 4 = 0$, $f_y = 4y + 8 = 0$: $(2, -2)$. $D = 2 \\cdot 4 = 8 > 0$, $f_{xx} > 0$: mínimo $f(2, -2) = -12$.' },
    ],
    mapa: [{ concepto: 'Puntos críticos', formula: '$f_x = f_y = 0$' }, { concepto: 'Prueba D', formula: '$D = f_{xx}f_{yy} - f_{xy}^2$' }, { concepto: 'Cadena', formula: '$dz/dt = f_x x\' + f_y y\'$' }, { concepto: 'Dos productos', formula: '$IM_i = CM_i$' }],
    caso: { empresa: 'Renfe', titulo: 'Business frente a turista', modelo: 'Dos segmentos con demandas distintas y un coste común por plaza.', decision: 'Fijar un precio por segmento (discriminación de precios) maximiza el beneficio total: más caro donde la demanda es menos sensible.', pregunta: '¿Qué hace falta para que la empresa pueda separar los dos mercados?' },
    aplicacion: [{ pregunta: '¿Para qué sirve la prueba D?', respuesta: 'Para confirmar que un mix de producción es realmente un máximo y no un punto silla.' }],
    curiosidad: { titulo: '¿Por qué «punto silla»?', t: 'La superficie $z = y^2 - x^2$ parece una silla de montar o una patata Pringles. Desde el punto crítico, hacia delante sube y hacia los lados baja: no es ni cima ni valle, aunque la pendiente sea 0 en todas las direcciones.' },
    errores: [
      { error: 'Olvidar $f_{xy}$ en $D$.', porque: 'Solo se miran las derivadas puras.', evitar: 'Escribe la fórmula completa antes de sustituir.' },
      { error: 'Concluir «máximo» solo porque $D > 0$.', porque: 'Se olvida el signo de $f_{xx}$.', evitar: '$D > 0$ dice «extremo»; $f_{xx}$ dice cuál.' },
      { error: 'No buscar todas las parejas $(x, y)$.', porque: 'Se resuelven las ecuaciones por separado.', evitar: 'Combina todas las soluciones de $f_x = 0$ con las de $f_y = 0$.' },
      { error: 'Tratar $D = 0$ como «no hay extremo».', porque: 'Se confunde con $D < 0$.', evitar: '$D = 0$: la prueba no concluye.' },
    ],
    resumen: ['Puntos críticos: $f_x = f_y = 0$.', 'Prueba D: máximo, mínimo, silla o no concluye.', 'Beneficio con dos productos: IM = CM para cada uno.'],
    proxima: { titulo: 'Optimización con restricciones: Lagrange', href: '/temas/7/lagrange/', descripcion: 'Cuando no se puede tener todo.' },
    verify: ['L7.2.p1'],
  },
  {
    tema: 7, slug: 'lagrange', sesion: 3, minutos: 90, fuente: 'propuesto', propuesto: true, haeussler: '17.8 (+17.9, 17.10)',
    titulo: 'Optimización con restricciones: multiplicadores de Lagrange',
    subtitulo: 'Optimización con una restricción por multiplicadores de Lagrange y el significado de λ.',
    libroBase: `${HAE} Capítulo 17, secciones 17.8 «Multiplicadores de Lagrange» (pp. 778–784), 17.9 «Rectas de regresión» (pp. 785–789) y 17.10 «Integrales múltiples» (pp. 790–793).`,
    objetivos: ['Plantear un problema de optimización con restricción de igualdad.', 'Construir $L = f - \\lambda(g - k)$ y resolver su sistema.', 'Interpretar $\\lambda$ como precio sombra.', 'Resolver problemas de coste mínimo y de producción máxima con presupuesto.', 'Comparar Lagrange con la sustitución de la restricción (Tema 5).', '(Opcional) Ajustar una recta de regresión por mínimos cuadrados.'],
    paraEmpezar: 'Tienes 16 000 € para trabajo y capital. ¿Cuánto de cada uno?',
    introduccion: 'En el Tema 5 usamos la restricción para eliminar una variable. Lagrange hace lo mismo de forma sistemática, y además regala un número, $\\lambda$, que dice cuánto vale relajar la restricción.',
    pregunta: '¿Cómo se optimiza una función de dos variables cuando las variables están ligadas por una restricción?',
    bloques: [
      {
        titulo: 'El método', promesa: 'Tangencia entre la curva de nivel y la restricción.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Multiplicadores de Lagrange', t: ['Para optimizar $f(x, y)$ sujeto a $g(x, y) = k$:', '1. Formar $L(x, y, \\lambda) = f(x, y) - \\lambda(g(x, y) - k)$.', '2. Resolver $L_x = 0$, $L_y = 0$, $L_\\lambda = 0$ (la última es la restricción).', '3. Evaluar $f$ en las soluciones.'] },
          { k: 'viz', id: 'lagrange-tangencia' },
          { k: 'adv', t: 'Nunca olvides la tercera ecuación (la restricción). Sin ella el sistema tiene infinitas soluciones.' },
          { k: 'ejemplo2', titulo: 'Repartir un pedido entre dos plantas', enunciado: 'Una empresa debe fabricar 300 unidades entre dos plantas. El coste total es $c = q_1^2 + 2q_2^2 + 100$. ¿Cómo debe repartir la producción?', planteamiento: 'Minimizar $c$ sujeto a $q_1 + q_2 = 300$.', pasos: [{ expr: '$L = q_1^2 + 2q_2^2 + 100 - \\lambda(q_1 + q_2 - 300)$' }, { expr: '$2q_1 - \\lambda = 0$; $4q_2 - \\lambda = 0$; $q_1 + q_2 = 300$' }, { expr: '$2q_1 = \\lambda = 4q_2 \\Rightarrow q_1 = 2q_2$; $2q_2 + q_2 = 300 \\Rightarrow q_2 = 100$, $q_1 = 200$, $\\lambda = 2 \\cdot 200 = 400$' }, { expr: '$c = 200^2 + 2 \\cdot 100^2 + 100 = 40\\,000 + 20\\,000 + 100 = 60\\,100$' }], resultado: '200 unidades en la planta 1 y 100 en la 2; coste mínimo 60 100 €; $\\lambda = 400$', interpretacion: 'Los costes marginales de ambas plantas se igualan ($2q_1 = 4q_2 = 400$). Una unidad más de pedido costaría unos 400 € (= λ).', otrasVias: [{ titulo: 'Sustitución (Tema 5)', pasos: [{ expr: '$q_2 = 300 - q_1$' }, { expr: '$c(q_1) = q_1^2 + 2(300 - q_1)^2 + 100$' }, { expr: '$c\' = 6q_1 - 1200 = 0 \\Rightarrow q_1 = 200$ ✓' }] }], verify: ['T7.EJ9p', 'T7.EJ9a', 'T7.EJ9b', 'T7.EJ9c', 'T7.EJ9d'] },
          { k: 'ejemplo2', titulo: 'Máxima producción con presupuesto', enunciado: '$P = 50\\sqrt{LK}$, con la hora de trabajo a 20 € y la unidad de capital a 80 €. Presupuesto: 16 000 €.', pasos: [{ expr: '$L = 50L^{1/2}K^{1/2} - \\lambda(20L + 80K - 16\\,000)$' }, { expr: '$25L^{-1/2}K^{1/2} = 20\\lambda$; $25L^{1/2}K^{-1/2} = 80\\lambda$. Dividiendo una entre otra: $\\dfrac{K}{L} = \\dfrac{20}{80} \\Rightarrow L = 4K$' }, { expr: '$20 \\cdot 4K + 80K = 160K = 16\\,000 \\Rightarrow K = 100$, $L = 400$' }, { expr: '$P = 50\\sqrt{400 \\cdot 100} = 50 \\cdot 200 = 10\\,000$' }, { expr: '$\\lambda = \\dfrac{25 \\cdot 100^{1/2}/400^{1/2}}{20} = \\dfrac{12.5}{20} = 0.625$' }], resultado: '$L = 400$ h, $K = 100$; $P_{\\max} = 10\\,000$; $\\lambda = 0.625$', interpretacion: 'Con exponentes ½ y ½ se gasta la mitad del presupuesto en cada factor. Cada euro extra añade unas 0.625 unidades: es el precio sombra del presupuesto.', verify: ['T7.EJ10p', 'T7.EJ10a', 'T7.EJ10b', 'T7.EJ10c', 'T7.EJ10d'] },
        ],
      },
      {
        titulo: '(Opcional) Recta de regresión', promesa: 'Minimizar la suma de cuadrados.',
        items: [
          { k: 'caja', etiqueta: 'Regla', titulo: 'Mínimos cuadrados', t: ['$b = \\dfrac{n\\sum xy - \\sum x \\sum y}{n\\sum x^2 - (\\sum x)^2}$, $a = \\bar y - b\\bar x$.'] },
          { k: 'ejemplo2', titulo: 'Recta de regresión', enunciado: 'Ajusta $y = a + bx$ a los datos $(1, 3), (2, 5), (3, 6), (4, 8), (5, 9)$ y prevé $y$ para $x = 6$.', pasos: [{ expr: '$\\sum x = 15$, $\\sum y = 31$, $\\sum xy = 108$, $\\sum x^2 = 55$' }, { expr: '$b = \\dfrac{5 \\cdot 108 - 15 \\cdot 31}{5 \\cdot 55 - 15^2} = \\dfrac{540 - 465}{275 - 225} = \\dfrac{75}{50} = 1.5$' }, { expr: '$a = \\bar y - b\\,\\bar x = \\tfrac{31}{5} - 1.5 \\cdot \\tfrac{15}{5} = 6.2 - 4.5 = 1.7$' }, { expr: '$y(6) = 1.7 + 1.5 \\cdot 6 = 10.7$' }], resultado: '$y = 1.7 + 1.5x$; para $x = 6$, $y = 10.7$', economica: false, verify: ['T7.EJ11p', 'T7.EJ11a', 'T7.EJ11b', 'T7.EJ11c'] },
        ],
      },
    ],
    practica: [{ enunciado: '1. Maximiza $f = xy$ sujeto a $x + y = 20$.', correccion: '$y = \\lambda$, $x = \\lambda$, $x + y = 20$: $(10, 10)$, máximo 100, $\\lambda = 10$.' }],
    mapa: [{ concepto: 'Lagrangiana', formula: '$L = f - \\lambda(g - k)$' }, { concepto: 'Sistema', formula: '$L_x = L_y = L_\\lambda = 0$' }, { concepto: 'Tangencia', formula: '$\\nabla f \\parallel \\nabla g$' }, { concepto: 'Precio sombra', formula: '$\\lambda \\approx \\Delta f/\\Delta k$' }],
    caso: { empresa: 'Repsol', titulo: 'Reparto de producción entre dos refinerías', modelo: 'Minimizar el coste total con un volumen total fijo.', decision: 'En el óptimo los costes marginales de las dos refinerías se igualan; λ dice cuánto cuesta un barril más de pedido.', pregunta: '¿Qué pasaría con el reparto si una refinería se volviera más eficiente?' },
    aplicacion: [{ pregunta: '¿Para qué sirve λ?', respuesta: 'Para saber cuánto vale un euro más de presupuesto o una unidad más de capacidad, sin resolver el problema de nuevo.' }],
    curiosidad: { titulo: 'Lagrange y la mecánica (1788)', t: 'Joseph-Louis Lagrange introdujo sus multiplicadores para estudiar sistemas mecánicos con ligaduras en su *Mécanique analytique* (1788). Paul Samuelson los llevó al corazón de la economía en *Foundations of Economic Analysis* (1947); desde entonces λ se lee como un «precio sombra».' },
    errores: [
      { error: 'Olvidar la ecuación de la restricción.', porque: 'Solo se igualan a cero las parciales en x e y.', evitar: 'Tres incógnitas, tres ecuaciones.' },
      { error: 'Dividir ecuaciones sin comprobar que nada es 0.', porque: 'Se busca el atajo.', evitar: 'Comprueba los casos con 0 aparte.' },
      { error: 'Interpretar λ con el signo cambiado.', porque: 'Depende de cómo se escriba L.', evitar: 'Usa siempre $f - \\lambda(g - k)$.' },
      { error: 'Dar solo $x$ e $y$ cuando se pide el valor óptimo.', porque: 'Se olvida el paso 5 de la guía.', evitar: 'Evalúa $f$ en la solución.' },
    ],
    resumen: ['$L = f - \\lambda(g - k)$ y tres ecuaciones.', 'En el óptimo, la curva de nivel es tangente a la restricción.', 'λ es el precio sombra.', 'Con dos variables, la sustitución es una alternativa.'],
    proxima: { titulo: 'Tema 8 · Matrices y operaciones', href: '/temas/8/matrices-operaciones/', descripcion: 'Una tabla de datos que se puede multiplicar.' },
    verify: ['L7.3.p1'],
  },
];

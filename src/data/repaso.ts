// /repaso · «Guía de estudio autónomo para el examen final» (Prof. Seguí, curso 2026/27).
// Plan, prompts and simulacro statements follow the guide. The simulacro results are ours and every number is
// recomputed in verify/verify_all.py (ids SIM1.* and SIM2.*). Text fields accept inline KaTeX between $…$.

export const condiciones = [
  'Sin apuntes ni notas de ningún tipo.',
  'Con calculadora. Cualquier otro dispositivo (móvil, auriculares, gafas inteligentes…) supone el suspenso.',
  'Todo se responde a mano en las hojas del examen, con los pasos justificados.',
];

export const ideas = [
  { titulo: 'Recordar antes que releer', t: 'En el examen no tendrás apuntes, así que cada día empieza escribiendo de memoria las fórmulas y los pasos del tema.' },
  { titulo: 'Papel y lápiz siempre', t: 'Todo ejercicio se resuelve a mano y completo antes de enseñárselo a la IA, cuidando la justificación de cada paso.' },
  { titulo: 'Espaciar y mezclar', t: 'Cada tema vuelve varias veces en las tres semanas. Los días de repaso mezclado y los simulacros te obligan a reconocer qué método usar sin que nadie te lo diga.' },
];

export const ciclo = [
  { paso: 'Recuperar', min: 10, ia: false, t: 'En una hoja en blanco, escribe las fórmulas, criterios y pasos del tema del día. Después compáralo con el resumen del tema.', prompt: 'B1' },
  { paso: 'Entender', min: 20, ia: true, t: 'Con NotebookLM, trabaja solo lo que falló en el paso anterior.', prompt: 'B2' },
  { paso: 'Practicar', min: 50, ia: false, t: 'Entre 4 y 6 ejercicios a mano: primero los prioritarios del tema y después ejercicios parecidos que te genere NotebookLM.', prompt: 'C1' },
  { paso: 'Comprobar', min: 15, ia: true, t: 'Con la solución de la presentación o, en los ejercicios generados, pidiendo a NotebookLM que verifique tu resultado y localice el primer paso erróneo.', prompt: 'D2' },
  { paso: 'Registrar', min: 5, ia: false, t: 'Anota cada fallo en tu bitácora de errores.', prompt: '' },
];

/** Tema → presentaciones del cuaderno de NotebookLM y ejercicios prioritarios (apartado 3 de la guía). */
export const cuaderno = [
  { tema: 1, nombre: 'Álgebra', presentaciones: 'Actividad de repaso de álgebra (capítulos 0 y 1)', prioritarios: 'Ecuaciones cuadráticas y sumatorias' },
  { tema: 2, nombre: 'Funciones', presentaciones: 'Gráficas y simetría de funciones', prioritarios: 'Simetría e intersecciones con los ejes' },
  { tema: 3, nombre: 'Límites y continuidad', presentaciones: 'S1 Límites · S2 Continuidad', prioritarios: 'S1: límites con factorización y al infinito' },
  { tema: 4, nombre: 'Diferenciación', presentaciones: 'S1 La derivada · S2 Razón de cambio, producto y cociente · S3 Regla de la cadena', prioritarios: 'S1: reglas con potencias y raíces · S2: producto y cociente' },
  { tema: 5, nombre: 'Aplicaciones de la derivada', presentaciones: 'S1 Extremos y concavidad · S2 Segunda derivada y optimización', prioritarios: 'S1: estudio completo de polinomios · S2: monopolista y beneficio máximo' },
  { tema: 6, nombre: 'Cálculo integral', presentaciones: 'S1 Integración inmediata · S2 Integración y teorema fundamental · S3 Aplicaciones de la integral definida', prioritarios: 'S1: inmediatas y coste total · S2: sustitución e integral definida · S3: área bajo una curva' },
  { tema: 7, nombre: 'Varias variables', presentaciones: 'S1 Funciones de varias variables · S2 Optimización y Hessiana · S3 Multiplicadores de Lagrange', prioritarios: 'S1: parciales en un punto · S2: Hessiana · S3: Lagrange con presupuesto' },
  { tema: 8, nombre: 'Sistemas matriciales', presentaciones: 'S1 Matrices · S2 Representación matricial y determinantes · S3 Resolución de sistemas', prioritarios: 'S2: determinantes 3×3 · S3: regla de Cramer' },
];

export const normas = [
  'Primero el papel, después la IA. Ningún ejercicio se pega en el chat sin haberlo intentado a mano.',
  'Pide ejercicios parecidos, pistas y correcciones, nunca «resuélveme esto».',
  'Si la IA y la solución de la presentación no coinciden, vale la de la presentación. Anótalo en la bitácora y tráelo al repaso.',
  'NotebookLM puede equivocarse en un cálculo. Comprueba siempre los resultados sustituyendo, derivando o evaluando.',
  'No subas datos personales al cuaderno.',
  'Al escribir tus procedimientos en el chat, hazlo en línea: x^2, sqrt(x), [1,1,1; 2,-1,1; 1,2,-1].',
];

export type Dia = { n: number; semana: number; fecha: string; tema: string; temas: number[]; que: string; evidencia: string; prompts: string[]; tipo: 'tema' | 'mezcla' | 'simulacro' | 'cierre' };
/** Quince días de estudio (apartado 4). Las fechas son las de la guía. */
export const calendario: Dia[] = [
  { n: 1, semana: 1, fecha: '21/12', tema: 'Diagnóstico + T1 + T2', temas: [1, 2], que: 'Diagnóstico de los 8 temas. Ecuaciones, sumatorias, simetría de funciones y cortes con los ejes.', evidencia: 'Tabla de diagnóstico', prompts: ['A1', 'B1', 'C1'], tipo: 'tema' },
  { n: 2, semana: 1, fecha: '22/12', tema: 'T3', temas: [3], que: 'Límites (factorización, límites al infinito) y continuidad.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 3, semana: 1, fecha: '23/12', tema: 'T4 (S1)', temas: [4], que: 'La derivada y sus reglas básicas: potencias, raíces, 1/x.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 4, semana: 1, fecha: '24/12', tema: 'T4 (S2–S3)', temas: [4], que: 'Producto, cociente y regla de la cadena.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C2'], tipo: 'tema' },
  { n: 5, semana: 1, fecha: '25/12', tema: 'T5 (S1)', temas: [5], que: 'Crecimiento, extremos relativos y absolutos, concavidad, inflexión.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C4'], tipo: 'tema' },
  { n: 6, semana: 2, fecha: '28/12', tema: 'T5 (S2) + repaso T1–T5', temas: [5], que: 'Segunda derivada y optimización en la empresa. Después, tres ejercicios rápidos de T1–T5.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 7, semana: 2, fecha: '29/12', tema: 'T6 (S1–S2)', temas: [6], que: 'Integrales inmediatas, condiciones iniciales y sustitución.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 8, semana: 2, fecha: '30/12', tema: 'T6 (S2–S3)', temas: [6], que: 'Integral definida, teorema fundamental, áreas y excedentes.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C3'], tipo: 'tema' },
  { n: 9, semana: 2, fecha: '31/12', tema: 'Repaso mezclado T4–T6', temas: [4, 5, 6], que: 'Cinco ejercicios seguidos de temas distintos, 50 minutos, sin pistas.', evidencia: 'Hoja corregida', prompts: ['D1'], tipo: 'mezcla' },
  { n: 10, semana: 2, fecha: '01/01', tema: 'Simulacro 1', temas: [1, 2, 3, 4, 5, 6], que: 'T1–T6, en tiempo real, sin apuntes ni IA, con calculadora. Autocorrección.', evidencia: 'Simulacro 1 corregido', prompts: ['E1'], tipo: 'simulacro' },
  { n: 11, semana: 3, fecha: '01/01', tema: 'T7 (S1–S2)', temas: [7], que: 'Derivadas parciales, puntos críticos y Hessiana.', evidencia: 'Bitácora', prompts: ['B1', 'B2', 'C1'], tipo: 'tema' },
  { n: 12, semana: 3, fecha: '03/01', tema: 'T7 (S3)', temas: [7], que: 'Multiplicadores de Lagrange y sus aplicaciones.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 13, semana: 3, fecha: '04/01', tema: 'T8', temas: [8], que: 'Matrices, determinantes y resolución de sistemas.', evidencia: 'Bitácora', prompts: ['B1', 'B3', 'C1'], tipo: 'tema' },
  { n: 14, semana: 3, fecha: '05/01', tema: 'Simulacro 2', temas: [1, 2, 3, 4, 5, 6, 7, 8], que: 'Temario completo, en condiciones de examen. Autocorrección.', evidencia: 'Simulacro 2 corregido', prompts: ['E1'], tipo: 'simulacro' },
  { n: 15, semana: 3, fecha: '06/01', tema: 'Cierre', temas: [], que: 'Dos ejercicios parecidos de cada uno de tus tres temas con peor nota en los simulacros. Revisión final de la bitácora y 5 dudas para el repaso.', evidencia: 'Informe de dudas', prompts: ['C1', 'E2', 'E3'], tipo: 'cierre' },
];

export type Prompt = { id: string; titulo: string; cuando: string; texto: string; studio?: boolean };
export type GrupoPrompts = { letra: string; nombre: string; nota?: string; prompts: Prompt[] };
/** Banco de prompts (apartado 5). Lo que va entre corchetes se sustituye antes de pegarlo. */
export const prompts: GrupoPrompts[] = [
  { letra: 'A', nombre: 'Diagnóstico', prompts: [
    { id: 'A1', titulo: 'Diagnóstico del temario', cuando: 'Día 1', texto: 'Modo diagnóstico. Hazme dos preguntas cortas de cada tema, de T1 a T8, de una en una: una sobre un procedimiento clave y otra de calcular algo rápido o decir el primer paso. No me digas la respuesta hasta el final. Al terminar, dame una tabla con los ocho temas, lo que domino y lo que me falta.' },
  ] },
  { letra: 'B', nombre: 'Memorizar y entender', prompts: [
    { id: 'B1', titulo: 'Recuperación de memoria', cuando: 'Inicio del día', texto: 'Hoy repaso [tema]. Pregúntame, de una en una, lo que debo saber de memoria de ese tema: fórmulas, criterios y orden de los pasos de los procedimientos clave. Contesto sin mirar. Al final dime qué he olvidado o he dicho mal.' },
    { id: 'B2', titulo: 'Explicación de un punto concreto', cuando: 'Cuando algo no encaja', texto: 'No entiendo bien [punto, p. ej. por qué con D>0 y fxx>0 hay un mínimo]. Explícamelo en pocas frases con un ejemplo de la presentación y su lectura económica si la tiene. Después hazme dos preguntas para comprobarlo.' },
    { id: 'B3', titulo: 'Repaso espaciado', cuando: 'Primeros 10 minutos', texto: 'Hazme 8 preguntas rápidas: 4 del [tema de hace dos días] y 4 del [tema de hace una semana]. Solo fórmulas, criterios y primer paso. De una en una; al final, las que he fallado.' },
  ] },
  { letra: 'C', nombre: 'Práctica', prompts: [
    { id: 'C1', titulo: 'Ejercicio parecido', cuando: 'Después de los prioritarios', texto: 'Ejercicio parecido de [tema]. Créame un ejercicio como los ejercicios propuestos de la presentación, con otros números que den resultados limpios. No me des la solución: te mandaré mi resolución.' },
    { id: 'C2', titulo: 'Pistas graduadas', cuando: 'Cuando te atascas', texto: 'Me he atascado en este ejercicio: [enunciado]. Llevo esto: [mis pasos]. Dame solo la pista de nivel 1. Si te pido más, pasa al nivel 2 y luego al 3, sin resolverlo entero.' },
    { id: 'C3', titulo: 'Variante con trampa', cuando: 'Cuando ya te sale', texto: 'Ya me sale el ejercicio normal de [procedimiento, p. ej. área bajo una curva]. Dame una variante que me obligue a pensar distinto (p. ej. una función sin simetría, una parábola por debajo del eje, un punto silla, un límite con el grado mayor en el denominador). Sin solución.' },
    { id: 'C4', titulo: 'Justificación escrita', cuando: 'Para pulir la redacción', texto: 'Esta es mi respuesta a un ejercicio de [tema]: [respuesta completa]. Revísala como lo haría un corrector: ¿está bien justificada?, ¿falta algún paso que debería escribir (demostrar una simetría, confirmar un máximo, interpretar el resultado)? Dime qué añadiría.' },
  ] },
  { letra: 'D', nombre: 'Repaso mezclado y corrección', prompts: [
    { id: 'D1', titulo: 'Repaso mezclado', cuando: 'Día 9 o cuando quieras', texto: 'Modo repaso mezclado. Dame cinco ejercicios seguidos de [T4, T5 y T6], uno por procedimiento clave, en un solo mensaje. Tengo [50] minutos y no te pediré pistas. Cuando te mande mis respuestas, corrígelas apartado por apartado y dime qué nota tendría sobre 10.' },
    { id: 'D2', titulo: 'Corrección de un procedimiento', cuando: 'Al comprobar', texto: 'Modo corrección. Enunciado: [enunciado]. Mi resolución paso a paso: [pasos]. Mi resultado: [resultado]. Compruébalo (sustituyendo, derivando o evaluando). Si hay un error, señala solo el PRIMER paso incorrecto y por qué.' },
  ] },
  { letra: 'E', nombre: 'Simulacros y cierre', prompts: [
    { id: 'E1', titulo: 'Analizar un simulacro', cuando: 'Días 10 y 14', texto: 'He hecho el simulacro [1/2]. Mis puntos por ejercicio y tema son: [lista]. Y estos son mis errores: [lista]. ¿En qué temas pierdo más y por qué tipo de fallo (concepto, álgebra, planteamiento, justificación, despiste)? Dame 3 acciones para los días que quedan.' },
    { id: 'E2', titulo: 'Plan desde la bitácora', cuando: 'Día 15', texto: 'Esta es mi bitácora de errores: [pegar tabla]. Agrúpalos por tema y por tipo. Dime cuáles se repiten y escribe para cada uno una regla corta que pueda recordar en el examen (p. ej. "en áreas, primero los cortes y el signo").' },
    { id: 'E3', titulo: 'Dudas para el repaso', cuando: 'Día 15', texto: 'Con mi bitácora y mis simulacros, ayúdame a redactar mis 5 dudas más importantes para el repaso. Cada una debe decir el tema, el ejercicio y qué no entiendo exactamente. No las resuelvas.' },
  ] },
  { letra: 'F', nombre: 'Herramientas del panel Studio', nota: 'Estos textos se pegan en el cuadro de personalización de cada herramienta del panel Studio, no en el chat. El audio sirve para repasar fuera de casa, no para practicar: no sustituye ningún día de ejercicios.', prompts: [
    { id: 'F1', titulo: 'Tarjetas de memoria', cuando: 'Panel Studio', studio: true, texto: 'Tarjetas de [tema], centradas en sus procedimientos clave. Por delante: una fórmula para completar, un criterio o "¿qué haces primero si…?". Por detrás: la respuesta corta y la presentación de origen. Incluye cuándo NO se puede aplicar cada regla.' },
    { id: 'F2', titulo: 'Test', cuando: 'Panel Studio', studio: true, texto: 'Test de 10 preguntas sobre [tema]: la mitad de cálculo corto y la otra mitad de detectar el error en un procedimiento. Los distractores deben ser errores típicos de las diapositivas de "Errores frecuentes".' },
    { id: 'F3', titulo: 'Resumen en audio', cuando: 'Panel Studio', studio: true, texto: 'Resumen de 8 minutos de [tema] para un estudiante de empresa: qué herramientas tiene, cuándo se usa cada una, su lectura económica y los errores más comunes.' },
  ] },
];

export const tiposError = ['Concepto', 'Álgebra o cálculo', 'Planteamiento', 'Falta de justificación', 'Despiste'] as const;
export const bitacoraEjemplos = [
  { fecha: 'Ejemplo', tema: 'T4', ejercicio: 'S2, ejercicio parecido 3', tipo: 'Concepto', mal: 'En el cociente puse los términos del numerador al revés', regla: 'Cociente: (abajo · derivada de arriba − arriba · derivada de abajo) / abajo²' },
  { fecha: 'Ejemplo', tema: 'T6', ejercicio: 'Simulacro 2, ejercicio 8', tipo: 'Planteamiento', mal: 'Di un área negativa porque la parábola estaba bajo el eje', regla: 'Primero los cortes y el signo; el área es el valor absoluto' },
];

export const entregas = [
  { que: 'Simulacros 1 y 2', contiene: 'Escaneo de tu hoja resuelta a mano, autocorregida en otro color, con los puntos de cada ejercicio.', cuando: 'Días 10 y 14' },
  { que: 'Informe final de dudas', contiene: 'Tus 5 dudas concretas (prompt E3), cada una con su tema.', cuando: 'Día 15' },
];

export type EjSim = { n: number; tema: number; enunciado: string; resultado: string[]; verify: string };
export type Simulacro = { id: 's1' | 's2'; titulo: string; dia: number; alcance: string; nota: string; factor: number; ejercicios: EjSim[] };
export const simulacros: Simulacro[] = [
  { id: 's1', titulo: 'Simulacro 1', dia: 10, alcance: 'Temas 1 a 6', nota: 'Nota sobre 10 (1 punto por ejercicio)', factor: 1, ejercicios: [
    { n: 1, tema: 1, enunciado: 'a) Resuelva $3x^2 + 5x - 2 = 0$. b) Calcule $\\sum_{k=1}^{4} (3k - 1)$.', resultado: ['a) $x = \\frac{-5 \\pm \\sqrt{25 + 24}}{6} = \\frac{-5 \\pm 7}{6}$: $x = \\frac{1}{3}$ y $x = -2$.', 'b) $2 + 5 + 8 + 11 = 26$.'], verify: 'SIM1.1' },
    { n: 2, tema: 2, enunciado: 'Sea $f(x) = x^4 - 4x^2$. a) Estudie su simetría y justifíquela algebraicamente. b) Calcule los cortes con ambos ejes.', resultado: ['a) $f(-x) = (-x)^4 - 4(-x)^2 = x^4 - 4x^2 = f(x)$: función par, simétrica respecto al eje $y$.', 'b) Eje $y$: $(0, 0)$. Eje $x$: $x^2(x^2 - 4) = 0 \\Rightarrow x = 0, \\pm 2$.'], verify: 'SIM1.2' },
    { n: 3, tema: 3, enunciado: 'a) $\\lim_{x \\to -1} \\dfrac{x^2 + 3x + 2}{x + 1}$. b) $\\lim_{x \\to \\infty} \\dfrac{4x^3 - x}{2x^3 + 7x^2}$.', resultado: ['a) Forma $0/0$: $\\frac{(x + 1)(x + 2)}{x + 1} = x + 2 \\to 1$.', 'b) Mismo grado: cociente de coeficientes principales, $4/2 = 2$.'], verify: 'SIM1.3' },
    { n: 4, tema: 3, enunciado: 'Estudie la continuidad de $f(x) = \\dfrac{x^2 - 1}{x - 1}$ en $x = 1$ y clasifique la discontinuidad.', resultado: ['$f(1)$ no existe (división entre 0), pero $\\lim_{x \\to 1} f(x) = \\lim (x + 1) = 2$.', 'No es continua en $x = 1$: discontinuidad **evitable** (el límite existe y es finito).'], verify: 'SIM1.4' },
    { n: 5, tema: 4, enunciado: 'Derive: a) $f(x) = 2x^5 + \\dfrac{3}{x} - 4\\sqrt{x}$. b) $g(x) = (3x^2 - 1)(x + 4)$, por la regla del producto. c) $k(x) = \\dfrac{3x - 2}{x + 2}$, por la regla del cociente.', resultado: ["a) $f'(x) = 10x^4 - \\dfrac{3}{x^2} - \\dfrac{2}{\\sqrt{x}}$.", "b) $g'(x) = 6x(x + 4) + (3x^2 - 1) = 9x^2 + 24x - 1$.", "c) $k'(x) = \\dfrac{3(x + 2) - (3x - 2)}{(x + 2)^2} = \\dfrac{8}{(x + 2)^2}$."], verify: 'SIM1.5' },
    { n: 6, tema: 4, enunciado: 'Derive $y = (3x^2 + 1)^4$ con la regla de la cadena.', resultado: ["$y' = 4(3x^2 + 1)^3 \\cdot 6x = 24x(3x^2 + 1)^3$."], verify: 'SIM1.6' },
    { n: 7, tema: 5, enunciado: 'Sea $f(x) = x^3 - 3x^2 - 9x + 5$. a) Crecimiento, decrecimiento y extremos relativos. b) Concavidad y punto de inflexión.', resultado: ["a) $f'(x) = 3x^2 - 6x - 9 = 3(x - 3)(x + 1)$. Crece en $(-\\infty, -1) \\cup (3, \\infty)$ y decrece en $(-1, 3)$. Máximo relativo $(-1, 10)$; mínimo relativo $(3, -22)$.", "b) $f''(x) = 6x - 6$: cóncava hacia abajo en $(-\\infty, 1)$, hacia arriba en $(1, \\infty)$. Punto de inflexión $(1, -6)$."], verify: 'SIM1.7' },
    { n: 8, tema: 5, enunciado: 'Un monopolista tiene demanda $p = 180 - 3q$ y coste $c(q) = q^2 + 20q + 800$. a) Escriba $B(q)$. b) Halle $q$, $p$ y $B$ máximos y confirme el máximo con la segunda derivada.', resultado: ['a) $B(q) = (180 - 3q)q - (q^2 + 20q + 800) = -4q^2 + 160q - 800$.', "b) $B'(q) = -8q + 160 = 0 \\Rightarrow q = 20$; $p = 180 - 60 = 120$ €; $B(20) = 800$ €. $B''(q) = -8 < 0$: máximo."], verify: 'SIM1.8' },
    { n: 9, tema: 6, enunciado: 'a) $\\int \\left(4x^3 + 2x - \\dfrac{5}{x} + e^x\\right) dx$. b) $\\int x^2(x^3 + 2)^4\\,dx$ por sustitución. c) El coste marginal es $\\dfrac{dc}{dq} = 0.4q + 10$ y los costes fijos son 300 €. Obtenga $c(q)$ y el coste de 30 unidades.', resultado: ['a) $x^4 + x^2 - 5\\ln|x| + e^x + C$.', 'b) $u = x^3 + 2$, $du = 3x^2\\,dx$: $\\frac{1}{3}\\int u^4\\,du = \\dfrac{(x^3 + 2)^5}{15} + C$.', 'c) $c(q) = 0.2q^2 + 10q + 300$; $c(30) = 180 + 300 + 300 = 780$ €.'], verify: 'SIM1.9' },
    { n: 10, tema: 6, enunciado: 'a) $\\int_0^2 (3x^2 + 1)\\,dx$ con el teorema fundamental. b) Área de la región limitada por $y = 4x - x^2$ y el eje $x$.', resultado: ['a) $[x^3 + x]_0^2 = 8 + 2 = 10$.', 'b) Cortes en $x = 0$ y $x = 4$; la parábola está por encima del eje: $\\int_0^4 (4x - x^2)\\,dx = 32 - \\frac{64}{3} = \\frac{32}{3} \\approx 10.67$.'], verify: 'SIM1.10' },
  ] },
  { id: 's2', titulo: 'Simulacro 2', dia: 14, alcance: 'Temario completo', nota: 'Nota = puntos × 10/12 (1 punto por ejercicio)', factor: 10 / 12, ejercicios: [
    { n: 1, tema: 1, enunciado: 'a) Resuelva $2x^2 + 3x - 2 = 0$. b) Calcule $\\sum_{k=1}^{6} (4k - 3)$.', resultado: ['a) $x = \\frac{-3 \\pm \\sqrt{9 + 16}}{4} = \\frac{-3 \\pm 5}{4}$: $x = \\frac{1}{2}$ y $x = -2$.', 'b) $1 + 5 + 9 + 13 + 17 + 21 = 66$.'], verify: 'SIM2.1' },
    { n: 2, tema: 2, enunciado: 'Sea $h(x) = x^3 - 9x$. a) Estudie su simetría y justifíquela algebraicamente. b) Calcule los cortes con ambos ejes.', resultado: ['a) $h(-x) = -x^3 + 9x = -h(x)$: función impar, simétrica respecto al origen.', 'b) Eje $y$: $(0, 0)$. Eje $x$: $x(x^2 - 9) = 0 \\Rightarrow x = 0, \\pm 3$.'], verify: 'SIM2.2' },
    { n: 3, tema: 3, enunciado: 'a) $\\lim_{x \\to 5} \\dfrac{x^2 - 3x - 10}{x - 5}$. b) $\\lim_{x \\to \\infty} \\dfrac{2x^2 + 5}{6x^2 - x + 3}$.', resultado: ['a) Forma $0/0$: $\\frac{(x - 5)(x + 2)}{x - 5} = x + 2 \\to 7$.', 'b) Mismo grado: $2/6 = \\frac{1}{3}$.'], verify: 'SIM2.3' },
    { n: 4, tema: 4, enunciado: 'Derive: a) $f(x) = x^6 - \\dfrac{7}{x} + 8\\sqrt{x}$. b) $g(x) = (2x^2 - 3)(x + 5)$, por la regla del producto. c) $k(x) = \\dfrac{x + 4}{2x - 1}$, por la regla del cociente.', resultado: ["a) $f'(x) = 6x^5 + \\dfrac{7}{x^2} + \\dfrac{4}{\\sqrt{x}}$.", "b) $g'(x) = 4x(x + 5) + (2x^2 - 3) = 6x^2 + 20x - 3$.", "c) $k'(x) = \\dfrac{(2x - 1) - 2(x + 4)}{(2x - 1)^2} = \\dfrac{-9}{(2x - 1)^2}$."], verify: 'SIM2.4' },
    { n: 5, tema: 5, enunciado: 'Sea $f(x) = -x^3 + 3x^2 + 9x - 2$. a) Crecimiento, decrecimiento y extremos relativos. b) Concavidad y punto de inflexión.', resultado: ["a) $f'(x) = -3x^2 + 6x + 9 = -3(x - 3)(x + 1)$. Decrece en $(-\\infty, -1) \\cup (3, \\infty)$ y crece en $(-1, 3)$. Mínimo relativo $(-1, -7)$; máximo relativo $(3, 25)$.", "b) $f''(x) = -6x + 6$: cóncava hacia arriba en $(-\\infty, 1)$, hacia abajo en $(1, \\infty)$. Punto de inflexión $(1, 9)$."], verify: 'SIM2.5' },
    { n: 6, tema: 5, enunciado: 'Un monopolista tiene demanda $p = 300 - 4q$ y coste $c(q) = 2q^2 + 60q + 1500$. a) Escriba $B(q)$. b) Halle $q$, $p$ y $B$ máximos y confirme el máximo con la segunda derivada.', resultado: ['a) $B(q) = (300 - 4q)q - (2q^2 + 60q + 1500) = -6q^2 + 240q - 1500$.', "b) $B'(q) = -12q + 240 = 0 \\Rightarrow q = 20$; $p = 300 - 80 = 220$ €; $B(20) = 900$ €. $B''(q) = -12 < 0$: máximo."], verify: 'SIM2.6' },
    { n: 7, tema: 6, enunciado: 'a) $\\int \\left(9x^2 - 6x + \\dfrac{2}{x} - e^x\\right) dx$. b) $\\int x(x^2 - 4)^5\\,dx$ por sustitución. c) El coste marginal es $\\dfrac{dc}{dq} = 0.8q + 6$ y los costes fijos son 400 €. Obtenga $c(q)$ y el coste de 25 unidades.', resultado: ['a) $3x^3 - 3x^2 + 2\\ln|x| - e^x + C$.', 'b) $u = x^2 - 4$, $du = 2x\\,dx$: $\\frac{1}{2}\\int u^5\\,du = \\dfrac{(x^2 - 4)^6}{12} + C$.', 'c) $c(q) = 0.4q^2 + 6q + 400$; $c(25) = 250 + 150 + 400 = 800$ €.'], verify: 'SIM2.7' },
    { n: 8, tema: 6, enunciado: 'a) $\\int_1^4 (4x - 1)\\,dx$ con el teorema fundamental. b) Área de la región limitada por $y = x^2 - 3x$ y el eje $x$.', resultado: ['a) $[2x^2 - x]_1^4 = 28 - 1 = 27$.', 'b) Cortes en $x = 0$ y $x = 3$; entre ellos la parábola está **bajo** el eje: $\\int_0^3 (x^2 - 3x)\\,dx = -\\frac{9}{2}$, así que el área es $\\frac{9}{2} = 4.5$.'], verify: 'SIM2.8' },
    { n: 9, tema: 6, enunciado: 'La demanda de un producto es $p = 50 - 0.5q$ y la oferta $p = 10 + 0.5q$. Halle el equilibrio y los excedentes del consumidor y del productor.', resultado: ['Equilibrio: $50 - 0.5q = 10 + 0.5q \\Rightarrow q_0 = 40$, $p_0 = 30$ €.', '$EC = \\int_0^{40} (50 - 0.5q - 30)\\,dq = 800 - 400 = 400$ €.', '$EP = \\int_0^{40} (30 - 10 - 0.5q)\\,dq = 800 - 400 = 400$ €.'], verify: 'SIM2.9' },
    { n: 10, tema: 7, enunciado: 'a) Para $g(x, y) = x^2y^3 + 5xy - 2x$, calcule $\\partial g/\\partial x$ y $\\partial g/\\partial y$ en $(2, 1)$. b) Halle y clasifique con la Hessiana el punto crítico de $h(x, y) = x^2 + 2y^2 - 2xy - 2x + 4y$. c) Un consumidor con utilidad $U(x, y) = xy$ tiene el presupuesto $3x + 2y = 120$. Use Lagrange para hallar $(x, y)$ óptimo y $\\lambda$.', resultado: ['a) $g_x = 2xy^3 + 5y - 2 = 7$; $g_y = 3x^2y^2 + 5x = 22$ en $(2, 1)$.', 'b) $h_x = 2x - 2y - 2 = 0$, $h_y = 4y - 2x + 4 = 0 \\Rightarrow (0, -1)$. $D = 2 \\cdot 4 - (-2)^2 = 4 > 0$ y $h_{xx} = 2 > 0$: mínimo, $h(0, -1) = -2$.', 'c) $y = 3\\lambda$, $x = 2\\lambda$, $3x + 2y = 120 \\Rightarrow \\lambda = 10$, $(x, y) = (20, 30)$, $U = 600$.'], verify: 'SIM2.10' },
    { n: 11, tema: 8, enunciado: 'Una empresa de distribución alimentaria quiere evitar desperdicio con tres medidas: donación a bancos de alimentos ($x$), venta de excedentes con descuento ($y$) y compostaje ($z$), en miles de toneladas al año. Sus requisitos dan el sistema $x + y + z = 9$; $x - y + 2z = 7$; $2x + y - z = 3$. Resuélvalo por la regla de Cramer e interprete el resultado.', resultado: ['$\\det(A) = 7$; $\\det(A_x) = 14$, $\\det(A_y) = 21$, $\\det(A_z) = 28$.', '$x = 2$, $y = 3$, $z = 4$: 2 000 t a donación, 3 000 t a venta con descuento y 4 000 t a compostaje al año.'], verify: 'SIM2.11' },
    { n: 12, tema: 8, enunciado: 'Calcule la inversa de $A = \\begin{pmatrix} 2 & 1 \\\\ 5 & 3 \\end{pmatrix}$ y compruebe que $A \\cdot A^{-1} = I$.', resultado: ['$\\det(A) = 6 - 5 = 1$; $A^{-1} = \\begin{pmatrix} 3 & -1 \\\\ -5 & 2 \\end{pmatrix}$.', '$A \\cdot A^{-1} = \\begin{pmatrix} 6 - 5 & -2 + 2 \\\\ 15 - 15 & -5 + 6 \\end{pmatrix} = I$ ✓'], verify: 'SIM2.12' },
  ] },
];

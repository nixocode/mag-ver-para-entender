// Appendix C · official formulario (exam notation: Ln, sen, tg). Examples are checked in verify_all.py (FORM.*).
export type Fila = { simple: string; simpleD?: string; comp?: string; compD?: string; ej?: string; donde?: string[]; verify?: string };
const L4 = ['derivada-y-reglas'], CAD = ['regla-de-la-cadena'], EXP = ['exponenciales-elasticidad'], INT = ['diferenciales-integral-indefinida', 'teorema-fundamental'];
export const derivadas: Fila[] = [
  { simple: 'y = x^n', simpleD: "y' = n\\,x^{n-1}", comp: 'y = f^n(x)', compD: "y' = n\\,f^{n-1}(x)\\,f'(x)", ej: "y = (3x - 1)^4 \\Rightarrow y' = 12(3x - 1)^3", donde: [...L4, ...CAD], verify: 'FORM.D1' },
  { simple: 'y = \\sqrt{x}', simpleD: "y' = \\dfrac{1}{2\\sqrt{x}}", comp: 'y = \\sqrt{f(x)}', compD: "y' = \\dfrac{f'(x)}{2\\sqrt{f(x)}}", ej: "y = \\sqrt{x^2 + 9} \\Rightarrow y' = \\dfrac{x}{\\sqrt{x^2 + 9}}", donde: CAD, verify: 'FORM.D2' },
  { simple: 'y = \\sqrt[n]{x}', simpleD: "y' = \\dfrac{1}{n\\sqrt[n]{x^{n-1}}}", comp: 'y = \\sqrt[n]{f(x)}', compD: "y' = \\dfrac{f'(x)}{n\\sqrt[n]{f(x)^{n-1}}}", donde: L4 },
  { simple: 'y = a^x', simpleD: "y' = a^x\\,\\mathrm{Ln}(a)", comp: 'y = a^{f(x)}', compD: "y' = a^{f(x)}\\,f'(x)\\,\\mathrm{Ln}(a)", donde: EXP },
  { simple: 'y = e^x', simpleD: "y' = e^x", comp: 'y = e^{f(x)}', compD: "y' = e^{f(x)}\\,f'(x)", ej: "y = x e^{2x} \\Rightarrow y' = e^{2x}(1 + 2x)", donde: EXP, verify: 'FORM.D3' },
  { simple: 'y = \\log_a x', simpleD: "y' = \\dfrac{1}{x\\,\\mathrm{Ln}(a)}", comp: 'y = \\log_a f(x)', compD: "y' = \\dfrac{f'(x)}{f(x)\\,\\mathrm{Ln}(a)}", donde: EXP },
  { simple: 'y = \\mathrm{Ln}(x)', simpleD: "y' = \\dfrac{1}{x}", comp: 'y = \\mathrm{Ln}(f(x))', compD: "y' = \\dfrac{f'(x)}{f(x)}", ej: "y = \\mathrm{Ln}(3x^2 + 1) \\Rightarrow y' = \\dfrac{6x}{3x^2 + 1}", donde: EXP, verify: 'FORM.D4' },
  { simple: 'y = \\mathrm{sen}(x)', simpleD: "y' = \\cos(x)", comp: 'y = \\mathrm{sen}(f(x))', compD: "y' = f'(x)\\cos(f(x))" },
  { simple: 'y = \\cos(x)', simpleD: "y' = -\\mathrm{sen}(x)", comp: 'y = \\cos(f(x))', compD: "y' = -f'(x)\\,\\mathrm{sen}(f(x))" },
  { simple: 'y = \\mathrm{tg}(x)', simpleD: "y' = 1 + \\mathrm{tg}^2(x) = \\dfrac{1}{\\cos^2(x)}", comp: 'y = \\mathrm{tg}(f(x))', compD: "y' = f'(x)(1 + \\mathrm{tg}^2(f(x))) = \\dfrac{f'(x)}{\\cos^2(f(x))}" },
  { simple: 'y = \\mathrm{arcsen}(x)', simpleD: "y' = \\dfrac{1}{\\sqrt{1 - x^2}}", comp: 'y = \\mathrm{arcsen}\\,f(x)', compD: "y' = \\dfrac{f'(x)}{\\sqrt{1 - f^2(x)}}" },
  { simple: 'y = \\arccos(x)', simpleD: "y' = \\dfrac{-1}{\\sqrt{1 - x^2}}", comp: 'y = \\arccos f(x)', compD: "y' = \\dfrac{-f'(x)}{\\sqrt{1 - f^2(x)}}" },
  { simple: 'y = \\mathrm{arctg}(x)', simpleD: "y' = \\dfrac{1}{1 + x^2}", comp: 'y = \\mathrm{arctg}\\,f(x)', compD: "y' = \\dfrac{f'(x)}{1 + f^2(x)}" },
];
export const reglas: { nombre: string; f: string; donde: string[] }[] = [
  { nombre: 'Constante', f: "y = k \\Rightarrow y' = 0", donde: L4 },
  { nombre: 'Producto por un número', f: "y = k\\,f(x) \\Rightarrow y' = k\\,f'(x)", donde: L4 },
  { nombre: 'Suma o resta', f: "y = f(x) \\pm g(x) \\Rightarrow y' = f'(x) \\pm g'(x)", donde: L4 },
  { nombre: 'Producto', f: "y = f(x)\\,g(x) \\Rightarrow y' = f'(x)\\,g(x) + f(x)\\,g'(x)", donde: ['razon-de-cambio-producto-cociente'] },
  { nombre: 'División', f: "y = \\dfrac{f(x)}{g(x)} \\Rightarrow y' = \\dfrac{f'(x)\\,g(x) - f(x)\\,g'(x)}{g^2(x)}", donde: ['razon-de-cambio-producto-cociente'] },
  { nombre: 'Regla de la cadena', f: "y = f(g(x)) \\Rightarrow y' = f'(g(x))\\,g'(x)", donde: CAD },
];
export const integrales: Fila[] = [
  { simple: '\\int dx = x + C', donde: INT },
  { simple: '\\int k\\,dx = kx + C', donde: INT },
  { simple: '\\int x^n dx = \\dfrac{x^{n+1}}{n + 1} + C\;(n \\neq -1)', comp: "\\int u^n u'\\,dx = \\dfrac{u^{n+1}}{n + 1} + C\;(n \\neq -1)", ej: '\\int 2x(x^2 + 3)^5 dx = \\dfrac{(x^2 + 3)^6}{6} + C', donde: INT, verify: 'FORM.I1' },
  { simple: '\\int \\dfrac{1}{x}\\,dx = \\ln|x| + C', comp: "\\int \\dfrac{u'}{u}\\,dx = \\ln|u| + C", ej: '\\int \\dfrac{2x}{x^2 + 1}\\,dx = \\ln(x^2 + 1) + C', donde: INT, verify: 'FORM.I2' },
  { simple: '\\int e^x dx = e^x + C', comp: "\\int e^u u'\\,dx = e^u + C", ej: '\\int e^{5x} dx = \\dfrac{e^{5x}}{5} + C', donde: INT, verify: 'FORM.I3' },
  { simple: '\\int a^x dx = \\dfrac{a^x}{\\ln a} + C', comp: "\\int a^u u'\\,dx = \\dfrac{a^u}{\\ln a} + C", donde: INT },
  { simple: '\\int \\cos x\\,dx = \\mathrm{sen}\\,x + C', comp: "\\int \\cos u\\,u'\\,dx = \\mathrm{sen}\\,u + C" },
  { simple: '\\int \\mathrm{sen}\\,x\\,dx = -\\cos x + C', comp: "\\int \\mathrm{sen}\\,u\\,u'\\,dx = -\\cos u + C" },
  { simple: '\\int \\dfrac{1}{\\cos^2 x}\\,dx = \\mathrm{tg}\\,x + C', comp: "\\int \\dfrac{u'}{\\cos^2 u}\\,dx = \\mathrm{tg}\\,u + C" },
  { simple: '\\int (1 + \\mathrm{tg}^2 x)\\,dx = \\mathrm{tg}\\,x + C', comp: "\\int (1 + \\mathrm{tg}^2 u)\\,u'\\,dx = \\mathrm{tg}\\,u + C" },
  { simple: '\\int \\dfrac{-1}{\\mathrm{sen}^2 x}\\,dx = \\mathrm{cotg}\\,x + C', comp: "\\int \\dfrac{-u'}{\\mathrm{sen}^2 u}\\,dx = \\mathrm{cotg}\\,u + C" },
  { simple: '\\int \\dfrac{1}{1 + x^2}\\,dx = \\mathrm{arctg}\\,x + C', comp: "\\int \\dfrac{u'}{1 + u^2}\\,dx = \\mathrm{arctg}\\,u + C" },
  { simple: '\\int \\dfrac{-1}{1 + x^2}\\,dx = \\mathrm{arccotg}\\,x + C', comp: "\\int \\dfrac{-u'}{1 + u^2}\\,dx = \\mathrm{arccotg}\\,u + C" },
  { simple: '\\int \\dfrac{1}{\\sqrt{1 - x^2}}\\,dx = \\mathrm{arcsen}\\,x + C', comp: "\\int \\dfrac{u'}{\\sqrt{1 - u^2}}\\,dx = \\mathrm{arcsen}\\,u + C" },
  { simple: '\\int \\dfrac{-1}{\\sqrt{1 - x^2}}\\,dx = \\arccos x + C', comp: "\\int \\dfrac{-u'}{\\sqrt{1 - u^2}}\\,dx = \\arccos u + C" },
];
export const metodos: { nombre: string; t: string[]; donde?: string[] }[] = [
  { nombre: 'Integral indefinida', t: ["$F$ es una primitiva de $f$ si $F'(x) = f(x)$, y se escribe $\\int f(x)\\,dx = F(x) + C$."], donde: ['diferenciales-integral-indefinida'] },
  { nombre: 'Propiedades', t: ['$\\int [f(x) \\pm g(x)]\\,dx = \\int f(x)\\,dx \\pm \\int g(x)\\,dx$.'], donde: ['diferenciales-integral-indefinida'] },
  { nombre: 'Sustitución', t: ['Se introduce una variable $t$ que sustituye a una expresión de $x$, de forma que la integral se transforma en otra más fácil de integrar.'], donde: ['teorema-fundamental'] },
  { nombre: 'Por partes', t: ['$\\int u\\,dv = u\\,v - \\int v\\,du$.'], donde: ['partes-y-racionales'] },
  { nombre: 'Funciones racionales $\\int \\frac{P(x)}{Q(x)}\\,dx$', t: ['Si grado $P \\geq$ grado $Q$: dividir primero, $\\int \\frac{P}{Q}\\,dx = \\int C(x)\\,dx + \\int \\frac{R(x)}{Q(x)}\\,dx$.', 'Si grado $P <$ grado $Q$, raíces reales simples: $\\sum \\int \\frac{A}{x - a}\\,dx$.', 'Raíces múltiples: $\\frac{A_1}{x - a} + \\frac{A_2}{(x - a)^2} + \\dots + \\frac{A_p}{(x - a)^p}$.', 'Una raíz real y dos complejas conjugadas: $\\int \\frac{A}{x - a}\\,dx + \\int \\frac{Mx + N}{px^2 + qx + r}\\,dx$.'], donde: ['partes-y-racionales'] },
  { nombre: 'Funciones circulares $\\int \\mathrm{sen}^m x \\cos^n x\\,dx$', t: ['Si $m$ o $n$ es impar: cambio $\\mathrm{sen}\\,x = t$ o $\\cos x = t$.', 'Si ambos son pares: fórmulas del ángulo doble.'] },
];

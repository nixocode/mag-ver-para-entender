// What each exercise asks for, ready to fill in: [what is printed before it, the answer].
// A text is a line with number boxes, in the markup of games/examprep/Mates.tsx. The rest are formulas, intervals and options.
// Every value is worked out again in verify/verify_all.py (ids PT.*).
import type { RespuestaT } from '@/content/schemas';
export type OtraT = Extract<RespuestaT, { tipo: 'expresion' | 'intervalo' | 'opcion' }>;
export type Parte = readonly [antes: string, r: string | OtraT];

const expr = (valor: string, variables = ['x']): OtraT => ({ tipo: 'expresion', valor, variables });
const itv = (valor: string): OtraT => ({ tipo: 'intervalo', valor });
const op = (correcta: number, ...opciones: string[]): OtraT => ({ tipo: 'opcion', opciones, correcta });
const si = op(0, 'Sí', 'No'), no = op(1, 'Sí', 'No'), sim = (k: number) => op(k, 'Par', 'Impar', 'Ninguna'), cuantas = (k: number) => op(k, 'Una', 'Infinitas', 'Ninguna');

export const partes: Record<string, readonly Parte[]> = {
  // Tema 1
  'E1.1': [['=', expr('x^2*y', ['x', 'y'])]],
  'E1.2': [['=', '⟦4⟧√⟦2⟧']],
  'E1.3': [['a)', '⟦2⟧x(x ⟦±−2⟧)(x ⟦±2⟧)'], ['b)', '(⟦2⟧x ⟦±−1⟧)(⟦3⟧x ⟦±2⟧)']],
  'E1.4': [['Resultado:', '⟦1⟧'], ['Válido para x distinto de', '⟦−3⟧, ⟦−2⟧ y ⟦3⟧']],
  'E1.5': [['x =', '⟦14⟧']],
  'E1.6': [['', 'x = ⟦−1/3⟧ y x = ⟦2⟧']],
  'E1.7': [['a)', '⟦400⟧ unidades'], ['b) Al menos', '⟦500⟧ unidades']],
  'E1.8': [['x ∈', itv('[3,inf)')]],
  'E1.9': [['a)', itv('[496,504]')], ['b)', itv('(1,4)')]],
  'E1.10': [['§k = 1;5§ (2k + 1) =', '⟦35⟧'], ['§i = 1;10§ 3 =', '⟦30⟧']],
  // Tema 2
  'E2.1': [['Dom f =', itv('[2,5) U (5,inf)')]],
  'E2.2': [['=', '⟦4⟧x ⟦±2⟧h ⟦±−3⟧']],
  'E2.3': [['C(12) =', '⟦15⟧ €'], ['C(35) =', '⟦24⟧ €'], ['¿Da un salto en x = 20?', no]],
  'E2.4': [['(v∘d)(x) =', '⟦1,21⟧x ⟦±−12,1⟧'], ['(d∘v)(x) =', '⟦1,21⟧x ⟦±−10⟧'], ['(v∘d)(100) =', '⟦108,9⟧ €'], ['(d∘v)(100) =', '⟦111⟧ €'], ['¿Importa el orden?', si]],
  'E2.5': [['f^{−1}(x) =', '[[⟦5⟧x ⟦±2⟧//⟦3⟧]]']],
  'E2.6': [['a) f es', sim(0)], ['b) g es', sim(1)], ['c) h es', sim(2)]],
  'E2.7': [['Eje y:', '(0, ⟦−40⟧)'], ['Eje x:', '(⟦4⟧, 0) y (⟦10⟧, 0)']],
  // Tema 3
  'E3.1': [['Límite:', '⟦4⟧']],
  'E3.2': [['Límite:', '⟦−1/4⟧']],
  'E3.3': [['a)', '⟦5/2⟧'], ['b)', '⟦0⟧'], ['c)', '⟦∞⟧']],
  'E3.4': [['lím_{x→3^{−}} f(x) =', '⟦7⟧'], ['lím_{x→3^{+}} f(x) =', '⟦8⟧'], ['¿Existe lím_{x→3} f(x)?', no]],
  'E3.5': [['Si x → 2^{+}:', '⟦∞⟧'], ['Si x → 2^{−}:', '⟦−∞⟧'], ['Asíntota vertical:', 'x = ⟦2⟧']],
  'E3.6': [['Evitable:', 'x = ⟦1⟧, con límite ⟦−1⟧'], ['Infinita:', 'x = ⟦2⟧']],
  'E3.7': [['a =', '⟦6⟧ €']],
  'E3.8': [['a)', itv('(-inf,-3) U (4,inf)')], ['b)', itv('[-1,3)')]],
  'E3.9': [['Tiende a', '⟦60⟧ %']],
  'E3.10': [['Límite:', '⟦6⟧x ⟦±−1⟧']],
  // Tema 4
  'E4.1': [['y′ =', '⟦20⟧x^{4} ⟦±−6⟧x ⟦±7⟧'], ['y′(1) =', '⟦21⟧']],
  'E4.2': [['y′ =', expr('3/sqrt(x) + 8/x^3')]],
  'E4.3': [['y =', '⟦10⟧x ⟦±−15⟧']],
  'E4.4': [['y′ =', '⟦6⟧x^{2} ⟦±−10⟧x ⟦±−3⟧']],
  'E4.5': [['y′ =', expr('7/(x + 2)^2')]],
  'E4.6': [['a) y′ =', expr('10*x*(x^2 + 1)^4')], ['b) y′ =', expr('3*x/sqrt(3*x^2 + 4)')]],
  'E4.7': [['c′(q) =', '⟦0,03⟧q^{2} ⟦±−1,2⟧q ⟦±25⟧'], ['c′(30) =', '⟦16⟧ €']],
  'E4.8': [['r′(q) =', '[[⟦1600⟧//(q + 4)^{2}]]'], ['r′(16) =', '⟦4⟧ €']],
  'E4.9': [['Estimación: Δc ≈', '⟦16⟧ €'], ['Aumento exacto: Δc =', '⟦16,31⟧ €']],
  'E4.10': [['Relativa:', '⟦5/9⟧'], ['Porcentual:', '⟦≈55,56⟧ %']],
  // Tema 5
  'E5.1': [['Crece en', '(−∞, ⟦1⟧) y (⟦3⟧, +∞)'], ['Decrece en', '(⟦1⟧, ⟦3⟧)'], ['Máximo relativo:', '(⟦1⟧, ⟦5⟧)'], ['Mínimo relativo:', '(⟦3⟧, ⟦1⟧)']],
  'E5.2': [['Máximo relativo:', '(⟦−2⟧, ⟦20⟧)'], ['Mínimo relativo:', '(⟦1⟧, ⟦−7⟧)']],
  'E5.3': [['a) Mínimo relativo:', '(⟦3⟧, ⟦−27⟧)'], ['En x = 0 hay', op(2, 'un máximo', 'un mínimo', 'ningún extremo')], ['b) Inflexión:', '(⟦0⟧, ⟦0⟧) y (⟦2⟧, ⟦−16⟧)']],
  'E5.4': [['Máximo absoluto:', '⟦65⟧ en x = ⟦5⟧'], ['Mínimo absoluto:', '⟦−16⟧ en x = ⟦2⟧']],
  'E5.5': [['Cóncava hacia abajo en', '(−∞, ⟦3⟧)'], ['Cóncava hacia arriba en', '(⟦3⟧, +∞)'], ['Punto de inflexión:', '(⟦3⟧, ⟦18⟧)']],
  'E5.6': [['', 'x = ⟦150⟧ m, y = ⟦100⟧ m'], ['Área máxima:', '⟦15000⟧ m²']],
  'E5.7': [['Cuota:', '⟦45⟧ €'], ['Socios:', '⟦900⟧'], ['Ingreso máximo:', '⟦40500⟧ €']],
  'E5.8': [['q =', '⟦50⟧'], ['Coste promedio mínimo:', '⟦70⟧ €']],
  'E5.9': [['', 'q = ⟦20⟧, p = ⟦120⟧ €'], ['Beneficio máximo:', '⟦1300⟧ €']],
  'E5.10': [['Tamaño del pedido:', '⟦600⟧ unidades'], ['Pedidos al año:', '⟦20⟧'], ['Coste mínimo:', '⟦3600⟧ €']],
  // Tema 6
  'E6.1': [['=', '⟦2⟧x^{3} ⟦±−2⟧x^{2} ⟦±5⟧x + C']],
  'E6.2': [['=', expr('3*log(x) + 2*exp(x) - (2/3)*x^(3/2)')]],
  'E6.3': [['c(q) =', '⟦0,3⟧q^{2} ⟦±12⟧q ⟦±500⟧'], ['c(40) =', '⟦1460⟧ €']],
  'E6.4': [['p =', '⟦300⟧ ⟦±−2⟧q']],
  'E6.5': [['=', expr('(3*x^2 + 1)^5/5')]],
  'E6.6': [['a)', expr('exp(x^2)/2')], ['b)', expr('log(x^2 + 3*x + 7)')]],
  'E6.7': [['=', expr('x^2/2 + 2*x + log(x + 2)')]],
  'E6.8': [['=', '⟦18⟧']],
  'E6.9': [['=', '⟦1/2⟧ ln ⟦5⟧ ≈ ⟦≈0,8047⟧']],
  'E6.10': [['Área:', '⟦23/3⟧']],
  'E6.11': [['Área:', '⟦4/3⟧']],
  'E6.12': [['Equilibrio:', 'q₀ = ⟦16⟧, p₀ = ⟦58⟧ €'], ['Excedente del consumidor:', '⟦256⟧ €'], ['Excedente del productor:', '⟦384⟧ €']],
  'E6.13': [['Ingreso total ≈', '⟦≈7154,18⟧ €']],
  'E6.14': [['Trapecio:', '⟦16⟧ MWh'], ['Simpson ≈', '⟦≈15,33⟧ MWh']],
  'E6.17': [['=', '⟦1⟧']],
  // Tema 7
  'P7.1': [['f_{x} =', '⟦6⟧xy ⟦±−2⟧y^{3}'], ['f_{y} =', '⟦3⟧x^{2} ⟦±−6⟧xy^{2}'], ['En (1, −1):', 'f_{x} = ⟦−4⟧, f_{y} = ⟦−3⟧']],
  'P7.2': [['∂c/∂x =', '⟦36⟧ €'], ['∂c/∂y =', '⟦49⟧ €']],
  'P7.3': [['P =', '⟦240⟧'], ['P_{L} =', '⟦11,25⟧'], ['P_{K} =', '⟦20/27⟧']],
  'P7.4': [['Punto crítico:', '(⟦2⟧, ⟦1⟧)'], ['Es un', op(1, 'máximo relativo', 'mínimo relativo', 'punto de silla')], ['f vale ahí', '⟦−3⟧']],
  'P7.5': [['Mínimo relativo:', '(⟦2⟧, ⟦1⟧)'], ['Máximo relativo:', '(⟦−2⟧, ⟦−1⟧)'], ['Puntos de silla:', '(⟦2⟧, ⟦−1⟧) y (⟦−2⟧, ⟦1⟧)']],
  'P7.6': [['', 'x = ⟦12⟧, y = ⟦6⟧'], ['Beneficio máximo:', '⟦288⟧ €']],
  'P7.7': [['', 'x = ⟦30⟧, y = ⟦20⟧, λ = ⟦10⟧'], ['Máximo:', '⟦600⟧']],
  'P7.8': [['', 'x = ⟦30⟧, y = ⟦60⟧, λ = ⟦120⟧'], ['Coste mínimo:', '⟦5400⟧']],
  'P7.9': [['', 'x = ⟦100⟧, y = ⟦100⟧, λ = ⟦0,1⟧']],
  'P7.10': [['y =', '⟦2⟧ ⟦±1,1⟧x']],
  // Tema 8
  'P8.1': [['2A − B =', '‖⟦−2⟧,⟦−5⟧;⟦7⟧,⟦−2⟧‖'], ['AB =', '‖⟦6⟧,⟦−3⟧;⟦12⟧,⟦3⟧‖']],
  'P8.2': [['(AB)ᵀ = BᵀAᵀ =', '‖⟦6⟧,⟦12⟧;⟦−3⟧,⟦3⟧‖'], ['AᵀBᵀ =', '‖⟦7⟧,⟦5⟧;⟦−8⟧,⟦2⟧‖']],
  'P8.3': [['', 'x = ⟦2⟧, y = ⟦1⟧, z = ⟦2⟧']],
  'P8.4': [['Soluciones:', cuantas(1)], ['Con z = 3t:', 'x = ⟦2⟧ ⟦±−1⟧t, y = ⟦1⟧ ⟦±2⟧t']],
  'P8.5': [['Soluciones:', cuantas(2)]],
  'P8.6': [['det =', '⟦−9⟧'], ['¿Es invertible?', si]],
  'P8.7': [['A^{−1} =', '‖⟦0,6⟧,⟦−0,7⟧;⟦−0,2⟧,⟦0,4⟧‖']],
  'P8.8': [['', 'Δ = ⟦−10⟧, Δ_{x} = ⟦−20⟧'], ['x =', '⟦2⟧']],
};

/** The two mock exams (src/data/repaso.ts), by the id of their check. */
export const partesSim: Record<string, readonly Parte[]> = {
  'SIM1.1': [['a)', 'x = ⟦1/3⟧ y x = ⟦−2⟧'], ['b)', '⟦26⟧']],
  'SIM1.2': [['a) f es', sim(0)], ['b) Eje y:', '(0, ⟦0⟧)'], ['Eje x: x =', '⟦−2⟧, ⟦0⟧ y ⟦2⟧']],
  'SIM1.3': [['a)', '⟦1⟧'], ['b)', '⟦2⟧']],
  'SIM1.4': [['Límite en x = 1:', '⟦2⟧'], ['¿Es continua en x = 1?', no], ['Discontinuidad', op(0, 'evitable', 'de salto', 'infinita')]],
  'SIM1.5': [['a) f′(x) =', '⟦10⟧x^{4} + [[⟦−3⟧//x^{2}]] + [[⟦−2⟧//√(x)]]'], ['b) g′(x) =', '⟦9⟧x^{2} ⟦±24⟧x ⟦±−1⟧'], ['c) k′(x) =', '[[⟦8⟧//(x + 2)^{2}]]']],
  'SIM1.6': [['y′ =', '⟦24⟧x(3x^{2} + 1)^{⟦3⟧}']],
  'SIM1.7': [['a) Crece en', '(−∞, ⟦−1⟧) y (⟦3⟧, +∞)'], ['Decrece en', '(⟦−1⟧, ⟦3⟧)'], ['Máximo relativo:', '(⟦−1⟧, ⟦10⟧)'], ['Mínimo relativo:', '(⟦3⟧, ⟦−22⟧)'], ['b) Cóncava hacia abajo en', '(−∞, ⟦1⟧)'], ['Cóncava hacia arriba en', '(⟦1⟧, +∞)'], ['Punto de inflexión:', '(⟦1⟧, ⟦−6⟧)']],
  'SIM1.8': [['a) B(q) =', '⟦−4⟧q^{2} ⟦±160⟧q ⟦±−800⟧'], ['b)', 'q = ⟦20⟧, p = ⟦120⟧ €'], ['Beneficio máximo:', '⟦800⟧ €'], ['B″(q) =', '⟦−8⟧']],
  'SIM1.9': [['a)', 'x^{⟦4⟧} + x^{⟦2⟧} ⟦±−5⟧ ln|x| + e^{x} + C'], ['b)', '[[(x^{3} + 2)^{⟦5⟧}//⟦15⟧]] + C'], ['c) c(q) =', '⟦0,2⟧q^{2} ⟦±10⟧q ⟦±300⟧'], ['c(30) =', '⟦780⟧ €']],
  'SIM1.10': [['a)', '⟦10⟧'], ['b) Área:', '⟦32/3⟧']],
  'SIM2.1': [['a)', 'x = ⟦1/2⟧ y x = ⟦−2⟧'], ['b)', '⟦66⟧']],
  'SIM2.2': [['a) h es', sim(1)], ['b) Eje y:', '(0, ⟦0⟧)'], ['Eje x: x =', '⟦−3⟧, ⟦0⟧ y ⟦3⟧']],
  'SIM2.3': [['a)', '⟦7⟧'], ['b)', '⟦1/3⟧']],
  'SIM2.4': [['a) f′(x) =', '⟦6⟧x^{5} + [[⟦7⟧//x^{2}]] + [[⟦4⟧//√(x)]]'], ['b) g′(x) =', '⟦6⟧x^{2} ⟦±20⟧x ⟦±−3⟧'], ['c) k′(x) =', '[[⟦−9⟧//(2x − 1)^{2}]]']],
  'SIM2.5': [['a) Decrece en', '(−∞, ⟦−1⟧) y (⟦3⟧, +∞)'], ['Crece en', '(⟦−1⟧, ⟦3⟧)'], ['Máximo relativo:', '(⟦3⟧, ⟦25⟧)'], ['Mínimo relativo:', '(⟦−1⟧, ⟦−7⟧)'], ['b) Cóncava hacia arriba en', '(−∞, ⟦1⟧)'], ['Cóncava hacia abajo en', '(⟦1⟧, +∞)'], ['Punto de inflexión:', '(⟦1⟧, ⟦9⟧)']],
  'SIM2.6': [['a) B(q) =', '⟦−6⟧q^{2} ⟦±240⟧q ⟦±−1500⟧'], ['b)', 'q = ⟦20⟧, p = ⟦220⟧ €'], ['Beneficio máximo:', '⟦900⟧ €'], ['B″(q) =', '⟦−12⟧']],
  'SIM2.7': [['a)', '⟦3⟧x^{3} ⟦±−3⟧x^{2} ⟦±2⟧ ln|x| − e^{x} + C'], ['b)', '[[(x^{2} − 4)^{⟦6⟧}//⟦12⟧]] + C'], ['c) c(q) =', '⟦0,4⟧q^{2} ⟦±6⟧q ⟦±400⟧'], ['c(25) =', '⟦800⟧ €']],
  'SIM2.8': [['a)', '⟦27⟧'], ['b) Área:', '⟦9/2⟧']],
  'SIM2.9': [['Equilibrio:', 'q₀ = ⟦40⟧, p₀ = ⟦30⟧ €'], ['Excedente del consumidor:', '⟦400⟧ €'], ['Excedente del productor:', '⟦400⟧ €']],
  'SIM2.10': [['a) En (2, 1):', '∂g/∂x = ⟦7⟧, ∂g/∂y = ⟦22⟧'], ['b) Punto crítico:', '(⟦0⟧, ⟦−1⟧)'], ['Es un', op(1, 'máximo relativo', 'mínimo relativo', 'punto de silla')], ['c)', 'x = ⟦20⟧, y = ⟦30⟧, λ = ⟦10⟧']],
  'SIM2.11': [['', 'det(A) = ⟦7⟧'], ['', 'det(A_{x}) = ⟦14⟧, det(A_{y}) = ⟦21⟧, det(A_{z}) = ⟦28⟧'], ['', 'x = ⟦2⟧, y = ⟦3⟧, z = ⟦4⟧']],
  'SIM2.12': [['A^{−1} =', '‖⟦3⟧,⟦−1⟧;⟦−5⟧,⟦2⟧‖']],
};

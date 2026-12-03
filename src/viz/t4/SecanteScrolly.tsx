import Scrolly, { type ScrollyStep } from '../core/Scrolly';
import SecanteTangente, { type State } from './SecanteTangente';

const steps: ScrollyStep<State>[] = [
  { state: { q: 2.5, showTangent: false }, text: 'Con Q lejos de P, la secante PQ es una mala aproximación de la curva cerca de P: su pendiente es $3.5$.' },
  { state: { q: 1.5, showTangent: false }, text: 'Acerca Q. Con $x_Q = 1.5$ la pendiente baja a $2.5$.' },
  { state: { q: 1.1, showTangent: false }, text: 'Con $x_Q = 1.1$ ya vale $2.1$. Cada paso la acerca más a $2$.' },
  { state: { q: 1.01, showTangent: true }, text: 'En el límite, cuando $h \\to 0$, la secante se convierte en la tangente $y = 2x - 1$: la derivada en un punto, $f\'(1) = 2$.' },
];
export default function SecanteScrolly() { return <Scrolly steps={steps} Viz={SecanteTangente} />; }

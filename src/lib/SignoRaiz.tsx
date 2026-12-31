import { TRAZO_RAIZ } from './formulas';
/** The root sign of formulas.ts, for React. Goes inside .mt-raiz, before the element that holds what is under the root. */
export const SignoRaiz = () => <><svg viewBox="0 0 12 24" preserveAspectRatio="none" aria-hidden="true"><path d={TRAZO_RAIZ} /></svg><span className="sr-only">√</span></>;

// The four sections of the site. The header, the tabs under it and the footer are all drawn from this list.
export type Pestana = { href: string; t: string };
export type Seccion = { t: string; href: string; prefijos: string[]; tabs: Pestana[] };
export const secciones: Seccion[] = [
  { t: 'Mapa', href: '/', prefijos: ['/temas/'], tabs: [] },
  { t: 'Practicar', href: '/juegos/', prefijos: ['/juegos/', '/visuales/', '/ejercicios/', '/imprimir/'], tabs: [{ href: '/juegos/', t: 'Juegos' }, { href: '/visuales/', t: 'Visuales' }, { href: '/ejercicios/', t: 'Ejercicios' }] },
  { t: 'Exam prep', href: '/exam-prep/', prefijos: ['/exam-prep/', '/repaso/', '/examen/'], tabs: [{ href: '/exam-prep/', t: 'Plan y juegos' }, { href: '/examen/', t: 'Simulacros' }, { href: '/repaso/', t: 'Repaso con IA' }] },
  { t: 'Fórmulas', href: '/formulario/', prefijos: ['/formulario/', '/metodo/', '/glosario/'], tabs: [{ href: '/formulario/', t: 'Formulario' }, { href: '/metodo/', t: 'Método' }, { href: '/glosario/', t: 'Glosario' }] },
];
const barra = (p: string) => (p.endsWith('/') ? p : `${p}/`);
export const seccionDe = (path: string): Seccion | undefined => { const p = barra(path); return secciones.find((s) => p === s.href || s.prefijos.some((x) => p.startsWith(x))); };
/** The tabs show on the pages of a section that belong to no tema; tema pages carry the tema line instead. */
export const pestanaDe = (path: string): Pestana | undefined => { const p = barra(path); return seccionDe(p)?.tabs.find((t) => p.startsWith(t.href)); };

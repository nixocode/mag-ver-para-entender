// Course metadata (§2). Exam dates live here, never in components.
export const course = {
  nombre: 'Matemáticas Aplicadas a la Gestión',
  sigla: 'MAG',
  sitio: 'Ver para entender',
  url: 'https://nixocode.github.io/mag-ver-para-entender/', // public address, for share previews
  profesor: 'Prof. Dr. Luis Seguí',
  examenFinal: { fecha: '2027-01-20T11:00:00+01:00', etiqueta: 'Examen final · 20 ene 2027 · 11:00 · todo el temario' },
  revision: '2027-01-27',
  revaluacion: { fecha: '2027-02-03T11:00:00+01:00', etiqueta: 'Revaluación · 3 feb 2027 · 11:00' },
  // Flag from §13.1: the teacher's own worked examples/cases are shown only once he gives permission.
  useTeacherExamples: false,
} as const;

export type TemaMeta = { n: number; slug: string; titulo: string; promesa: string; propuesto: boolean };
export const temas: TemaMeta[] = [
  { n: 1, slug: '1', titulo: 'Números reales', promesa: 'El álgebra que sostiene todo lo demás.', propuesto: false },
  { n: 2, slug: '2', titulo: 'Funciones y gráficas', promesa: 'De la fórmula a la imagen.', propuesto: false },
  { n: 3, slug: '3', titulo: 'Límites y continuidad', promesa: 'Acercarse sin tocar.', propuesto: false },
  { n: 4, slug: '4', titulo: 'Diferenciación', promesa: 'De la secante a la tangente: el coste marginal.', propuesto: false },
  { n: 5, slug: '5', titulo: 'Optimización', promesa: 'Dónde una función alcanza su mejor valor.', propuesto: false },
  { n: 6, slug: '6', titulo: 'Cálculo integral', promesa: 'De los rectángulos al área exacta.', propuesto: false },
  { n: 7, slug: '7', titulo: 'Funciones de varias variables', promesa: 'Superficies, parciales y Lagrange.', propuesto: true },
  { n: 8, slug: '8', titulo: 'Sistemas matriciales', promesa: 'Matrices, Gauss y Leontief.', propuesto: true },
];

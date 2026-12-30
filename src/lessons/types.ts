// Lesson data model: one object = one of the teacher's sessions (§3.1 anatomy). Text fields accept
// inline KaTeX between $…$ and are rendered with mathHtml(). Worked examples can be pulled from the
// verified seed bank (`desde: 'E5.6'`) so every number on a lesson page is checked by verify_all.py.
import type { Paso } from '@/components/method/StepReveal.tsx';

export type Item =
  | { k: 'p'; t: string }
  | { k: 'caja'; etiqueta: string; titulo?: string; t: string | string[] }
  | { k: 'practica'; items: string[] }
  | { k: 'adv'; t: string }
  | { k: 'viz'; id: string }
  | { k: 'ejemplo'; desde: string; titulo: string; interpretacion?: string; economica?: boolean; otrasVias?: { titulo: string; pasos: Paso[] }[] }
  | { k: 'ejemplo2'; titulo: string; enunciado: string; planteamiento?: string; pasos: Paso[]; resultado: string; interpretacion?: string; economica?: boolean; otrasVias?: { titulo: string; pasos: Paso[] }[]; verify: string[] }
  | { k: 'casio'; ruta: string }
  | { k: 'lista'; items: string[] };

export type Bloque = { titulo: string; promesa: string; items: Item[] };

export type Leccion = {
  tema: number; slug: string; sesion: number; titulo: string; subtitulo: string; minutos: number;
  /** Name on the course map and the tema line: two or three words. */
  corto: string;
  propuesto?: boolean; fuente: 'slides' | 'propuesto'; haeussler: string; libroBase: string;
  objetivos: string[]; paraEmpezar: string; introduccion: string; pregunta: string;
  bloques: Bloque[];
  practica: { enunciado: string; correccion: string }[];
  consolidacion?: { repaso: string[]; debate: string[] };
  mapa: { concepto: string; formula: string }[];
  caso: { empresa: string; titulo: string; modelo: string; decision: string; pregunta: string };
  aplicacion: { pregunta: string; respuesta: string }[];
  curiosidad: { titulo: string; t: string };
  errores: { error: string; porque: string; evitar: string }[];
  encuentra?: { enunciado: string; lineas: string[]; errorEn: number; explicacion: string };
  resumen: string[];
  proxima: { titulo: string; href: string; descripcion: string };
  /** Verifier ids covering numbers that appear in this lesson's own text (not in seed exercises). */
  verify?: string[];
};

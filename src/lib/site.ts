// Build-time helpers shared by pages (never imported by islands).
import { getCollection } from 'astro:content';
import type { EjercicioT } from '@/content/schemas';
import { partes } from '@/data/partes';
import { lecciones, leccionHref } from '@/lessons/index';
import type { QuizQ } from '@/components/quiz/Quiz';

const nat = (s: string) => s.split(/[.]/).map((p) => p.replace(/\D/g, '').padStart(3, '0')).join('.');
export async function ejercicios(): Promise<EjercicioT[]> {
  const all = (await getCollection('ejercicios')).map((e) => e.data);
  return all.sort((a, b) => a.tema - b.tema || nat(a.id).localeCompare(nat(b.id)));
}
export const leccionDe = (e: Pick<EjercicioT, 'tema' | 'leccion'>) => lecciones.find((l) => l.tema === e.tema && l.slug === e.leccion);
export function aQuiz(e: EjercicioT): QuizQ {
  const l = leccionDe(e);
  return {
    id: e.id, tema: e.tema, enunciado: e.enunciado, respuesta: e.respuesta, diagnosticos: e.diagnosticos, resultado: e.resultado,
    leccionHref: l ? leccionHref(l) : `/temas/${e.tema}/`, leccionTitulo: l?.titulo ?? `Tema ${e.tema}`,
    primitiva: e.tema === 6 && /∫/.test(e.enunciado), examen: e.examen,
  };
}
export const gradable = (e: EjercicioT) => e.id in partes;

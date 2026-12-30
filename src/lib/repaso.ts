// What /repaso/ and the two mock exams of /examen/ keep in this browser, under one key: the ticked days of the guide's
// calendar, the log of mistakes and the points of each mock exam.
export type Fallo = { f: string; tema: string; ejercicio: string; tipo: string; mal: string; regla: string };
/** Mock exam (`s1`, `s2`) → number of the exercise → points as chosen in its menu; '' means not scored. */
export type Puntos = Record<string, Record<string, string>>;
export type Repaso = { dias: number[]; bit: Fallo[]; sim: Puntos };
export const K_REPASO = 'mag:v1:repaso';

export function leerRepaso(): Repaso {
  try {
    const j = JSON.parse(localStorage.getItem(K_REPASO) ?? '{}') as Partial<Repaso> | null;
    return { dias: Array.isArray(j?.dias) ? j.dias.filter((n) => typeof n === 'number') : [], bit: Array.isArray(j?.bit) ? j.bit : [], sim: j?.sim && typeof j.sim === 'object' ? j.sim : {} };
  } catch { return { dias: [], bit: [], sim: {} }; }
}

/** Reads what is stored, changes it and saves it, so two open pages never overwrite each other. */
export function cambiarRepaso(fn: (r: Repaso) => void): Repaso {
  const r = leerRepaso();
  fn(r);
  try { localStorage.setItem(K_REPASO, JSON.stringify(r)); } catch { /* storage blocked: the page still works */ }
  window.dispatchEvent(new Event('avance'));
  return r;
}

/** Points so far, and the grade out of 10 once every exercise has been scored. */
export function notaDe(puntos: Record<string, string> | undefined, ejercicios: number, factor: number): { puntos: number; hechos: number; nota: number | null } {
  const v = Object.values(puntos ?? {}).filter((x) => x !== '').map(Number), s = v.reduce((a, b) => a + b, 0);
  return { puntos: s, hechos: v.length, nota: v.length === ejercicios ? Math.round(s * factor * 100) / 100 : null };
}

/** "3 de 10 corregidos" or "nota 7,5 de 10"; undefined before the first exercise is scored. */
export function textoNota(puntos: Record<string, string> | undefined, ejercicios: number, factor: number): string | undefined {
  const x = notaDe(puntos, ejercicios, factor);
  return x.nota !== null ? `nota ${x.nota.toLocaleString('es-ES')} de 10` : x.hechos ? `${x.hechos} de ${ejercicios} corregidos` : undefined;
}

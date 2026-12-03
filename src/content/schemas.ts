// Zod schemas (§9.2). Imported by src/content.config.ts and by unit tests.
import { z } from 'astro/zod';

export const Hint = z.object({ titulo: z.enum(['Qué herramienta', 'Planteamiento', 'El paso clave']), texto: z.string() });
export const Paso = z.object({ expr: z.string(), why: z.string().optional() });
export const Respuesta = z.discriminatedUnion('tipo', [
  z.object({ tipo: z.literal('numero'), valor: z.number(), tolerancia: z.number().default(1e-2), unidades: z.string().optional() }),
  z.object({ tipo: z.literal('expresion'), valor: z.string(), variables: z.array(z.string()) }),
  z.object({ tipo: z.literal('intervalo'), valor: z.string() }),
  z.object({ tipo: z.literal('conjunto'), valor: z.array(z.string()) }),
  z.object({ tipo: z.literal('matriz'), valor: z.array(z.array(z.number())), tolerancia: z.number().default(1e-6) }),
  z.object({ tipo: z.literal('opcion'), opciones: z.array(z.string()), correcta: z.number() }),
  z.object({ tipo: z.literal('abierta') }),
]);
export const Ejercicio = z.object({
  id: z.string(), tema: z.number().int().min(1).max(8), leccion: z.string(),
  nivel: z.enum(['basico', 'intermedio', 'avanzado', 'examen']), propuesto: z.boolean().default(false),
  contexto: z.object({ empresa: z.string(), sector: z.string() }).optional(),
  enunciado: z.string(), pistas: z.array(Hint).length(3),
  planteamiento: z.string(), pasos: z.array(Paso), resultado: z.string(), interpretacion: z.string().optional(),
  otrasVias: z.array(z.object({ titulo: z.string(), pasos: z.array(Paso) })).default([]),
  diagnosticos: z.array(z.object({ valor: z.union([z.number(), z.string()]), mensaje: z.string() })).default([]),
  respuesta: Respuesta, verify: z.array(z.string()).min(1),
  referencias: z.object({ haeussler: z.string().optional(), clase: z.string().optional() }).default({}),
  minutos: z.number().default(8), examen: z.boolean().default(false), explorable: z.string().optional(),
});
export type EjercicioT = z.infer<typeof Ejercicio>;
export type RespuestaT = z.infer<typeof Respuesta>;

export const Leccion = z.object({
  title: z.string(), tema: z.number().int().min(1).max(8), sesion: z.number().int(), slug: z.string(),
  subtitulo: z.string(), fuente: z.enum(['slides', 'propuesto']), haeussler: z.string(), minutos: z.number().optional(),
});
export const Tema = z.object({
  n: z.number().int().min(1).max(8), titulo: z.string(), promesa: z.string(), propuesto: z.boolean().default(false),
  objetivos: z.array(z.string()).default([]),
});

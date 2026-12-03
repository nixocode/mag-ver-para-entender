import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { Ejercicio, Leccion, Tema } from './content/schemas';

const ejercicios = defineCollection({
  loader: glob({ pattern: 't*/*.yaml', base: './src/content/ejercicios', generateId: ({ data }) => String(data.id) }),
  schema: Ejercicio,
});
const lecciones = defineCollection({ loader: glob({ pattern: '**/*.mdx', base: './src/content/lecciones' }), schema: Leccion });
const temas = defineCollection({ loader: glob({ pattern: '*.yaml', base: './src/content/temas' }), schema: Tema });

export const collections = { ejercicios, lecciones, temas };

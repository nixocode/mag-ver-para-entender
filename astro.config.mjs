// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

// Lessons and exercises of the first version that are not in the course any more: their addresses go to the page that has that part now.
const lecciones = {
  '2/exponenciales-logaritmos': '2/', '2/rectas-parabolas-sistemas': '2/', '4/exponenciales-elasticidad': '4/', '5/asintotas': '5/', '6/partes-y-racionales': '6/',
  '8/sistemas-gauss': '8/resolucion-sistemas/', '8/determinantes-inversa-leontief': '8/representacion-determinantes/',
};
const ejercicios = ['E2.8', 'E2.9', 'E2.10', 'E2.11', 'E4.11', 'E4.12', 'E4.13', 'E4.14', 'E5.11', 'E6.15', 'E6.16', 'P8.9', 'P8.10'];
const redirects = Object.fromEntries([
  ...Object.entries(lecciones).map(([de, a]) => [`/temas/${de}`, `/temas/${a}`]),
  ...ejercicios.map((id) => [`/ejercicios/${id}`, `/ejercicios/tema/${id[1]}/`]),
]);

export default defineConfig({
  site: 'https://nixocode.github.io', // GitHub Pages; scripts/relativize.mjs makes every URL relative, so no base path is needed
  output: 'static',
  build: { assets: 'assets' }, // not "_astro": some static hosts reserve names starting with "_"
  trailingSlash: 'ignore',
  redirects,
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' }, // links start loading on hover/touch, so pages open instantly
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml' }]],
  },
  integrations: [mdx(), react()],
  vite: { build: { assetsInlineLimit: (f) => (f.endsWith('.woff2') ? false : undefined) } }, // the small maths fonts load when a page needs them
});

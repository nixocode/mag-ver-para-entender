// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';

export default defineConfig({
  site: 'https://nixocode.github.io', // GitHub Pages; scripts/relativize.mjs makes every URL relative, so no base path is needed
  output: 'static',
  build: { assets: 'assets' }, // not "_astro": some static hosts reserve names starting with "_"
  trailingSlash: 'ignore',
  prefetch: { prefetchAll: true, defaultStrategy: 'hover' }, // links start loading on hover/touch, so pages open instantly
  markdown: {
    remarkPlugins: [remarkMath],
    rehypePlugins: [[rehypeKatex, { output: 'htmlAndMathml' }]],
  },
  integrations: [mdx(), react()],
  vite: { build: { assetsInlineLimit: (f) => (f.endsWith('.woff2') ? false : undefined) } }, // the small maths fonts load when a page needs them
});

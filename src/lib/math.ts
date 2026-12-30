import katex from 'katex';
import { formula } from './formulas';
import './formulas.css';

// Minimal inline markup for prose outside $…$ (applied to escaped text): **bold**, *italic*, lím_{x→3} and Σ_{k=1}^{5}.
const inline = (s: string) => s.replace(/_\{([^{}]*)\}/g, '<sub>$1</sub>').replace(/\^\{([^{}]*)\}/g, '<sup>$1</sup>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');

/** Render a string with optional $…$ (inline) / $$…$$ (display) KaTeX segments to HTML. Plain text is escaped, and the formulas in it are drawn (see formulas.ts). */
const cache = new Map<string, string>();
export function mathHtml(src: string): string {
  const hit = cache.get(src); if (hit !== undefined) return hit;
  const out = render(src);
  if (cache.size > 2000) cache.clear();
  cache.set(src, out);
  return out;
}
function render(src: string): string {
  // Each $…$ leaves a private character in its place, so that **bold** can go around it.
  const mates: string[] = [], largo: number[] = [];
  const texto = src.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (_m, bloque?: string, linea?: string) => {
    mates.push(katex.renderToString((bloque ?? linea)!, { displayMode: bloque !== undefined, throwOnError: false, output: 'htmlAndMathml' }));
    largo.push(bloque !== undefined ? Infinity : linea!.length);
    return String.fromCharCode(0xe000 + mates.length - 1);
  });
  // A short formula stays with the bracket before it and the comma after it: "(" or "," never end up alone on a line.
  return inline(formula(texto)).replace(/([(«]?)([\ue000-\uf8ff])([.,;:?!)»%]*)/g, (_m, a: string, c: string, z: string) => {
    const i = c.charCodeAt(0) - 0xe000;
    return (a || z) && largo[i] <= 32 ? `<span class="mt-u">${a}${mates[i]}${z}</span>` : a + mates[i] + z;
  });
}

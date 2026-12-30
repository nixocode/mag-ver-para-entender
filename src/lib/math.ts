import katex from 'katex';
import { formula } from './formulas';
import { renglones } from './renglones';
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
  const mates: string[] = [];
  const texto = src.replace(/\$\$([^$]+)\$\$|\$([^$]+)\$/g, (m, bloque: string | undefined, linea: string | undefined, i: number) => {
    const html = katex.renderToString((bloque ?? linea)!, { displayMode: bloque !== undefined, throwOnError: false, output: 'htmlAndMathml' });
    mates.push(bloque !== undefined ? html : renglones(html, /[⇒→] $/.test(src.slice(0, i)) ? 1.4 : 0, src.startsWith(' ✓', i + m.length) ? 1.2 : 0));
    return String.fromCharCode(0xe000 + mates.length - 1);
  });
  // A formula stays with the bracket or the arrow before it, and with the comma or the ✓ after it: none of them is left alone on a line.
  return inline(formula(texto)).replace(/((?:[⇒→]\u00a0)?[(«]?)([\ue000-\uf8ff])([.,;:?!)»%]*(?:\u00a0✓)?)/g, (_m, a: string, c: string, z: string) => {
    const h = mates[c.charCodeAt(0) - 0xe000]; return a || z || h.includes('<wbr>') ? `<span class="mt-u">${a}${h}${z}</span>` : h;
  });
}

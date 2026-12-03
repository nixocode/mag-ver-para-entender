import katex from 'katex';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Minimal inline markdown for lesson prose: **bold** and *italic* (applied to escaped, non-math text only).
const inline = (s: string) => s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/(^|[\s(«])\*([^*\s][^*]*)\*/g, '$1<em>$2</em>');

/** Render a string with optional $…$ (inline) / $$…$$ (display) KaTeX segments to HTML. Plain text is escaped. */
export function mathHtml(src: string): string {
  const parts = src.split(/(\$\$[^$]+\$\$|\$[^$]+\$)/g);
  return parts.map((p) => {
    if (p.startsWith('$$') && p.endsWith('$$') && p.length > 4) return katex.renderToString(p.slice(2, -2), { displayMode: true, throwOnError: false, output: 'htmlAndMathml' });
    if (p.startsWith('$') && p.endsWith('$') && p.length > 2) return katex.renderToString(p.slice(1, -1), { throwOnError: false, output: 'htmlAndMathml' });
    return inline(esc(p));
  }).join('');
}

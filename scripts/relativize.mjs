// Make a built site work from any sub-path (e.g. a private Artifact preview): every root-absolute URL in
// HTML/CSS becomes relative, directory links get an explicit index.html, and <html data-root> tells client
// code (src/lib/link.ts) how to build links at runtime. Usage: node scripts/relativize.mjs dist out
import { cpSync, readdirSync, readFileSync, writeFileSync, statSync, rmSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const [src = 'dist', out = 'dist-rel'] = process.argv.slice(2);
rmSync(out, { recursive: true, force: true });
cpSync(src, out, { recursive: true });

const walk = (d) => readdirSync(d).flatMap((f) => { const p = join(d, f); return statSync(p).isDirectory() ? walk(p) : [p]; });
const files = walk(out);
// KaTeX ships woff2 + woff + ttf; every browser we target uses the woff2 listed first, so drop the fallbacks.
for (const f of files) if (/\/assets\/KaTeX_.*\.(woff|ttf)$/.test(f)) rmSync(f);

const fixPath = (p) => {
  const m = p.match(/^([^?#]*)(.*)$/);
  let path = m[1];
  if (path === '' || path.endsWith('/')) path += 'index.html';
  return path + m[2];
};
let nHtml = 0;
for (const f of walk(out)) {
  const rel = relative(out, f).split(sep).join('/');
  if (f.endsWith('.html')) {
    const depth = rel.split('/').length - 1;
    const prefix = depth ? '../'.repeat(depth) : './';
    let s = readFileSync(f, 'utf8');
    s = s.replace(/data-root="\/"/, `data-root="${prefix}"`);
    // Attributes that point inside the site.
    s = s.replace(/(\s(?:href|src|component-url|renderer-url|before-hydration-url|action|poster)=)(["'])\/(?!\/)([^"']*)\2/g, (_, a, q, p) => `${a}${q}${prefix}${fixPath(p)}${q}`);
    s = s.replace(/(content="\d+;\s*url=)\/(?!\/)([^"]*)"/g, (_, a, p) => `${a}${prefix}${fixPath(p)}"`); // the pages that only redirect
    // Anything else that names a hashed asset (inline module imports, CSS url()).
    s = s.replace(/(["'(])\/assets\//g, `$1${prefix}assets/`);
    writeFileSync(f, s); nHtml++;
  } else if (f.endsWith('.css')) {
    const s = readFileSync(f, 'utf8').replace(/url\(\s*(["']?)\/assets\//g, 'url($1./');
    writeFileSync(f, s);
  }
}
// Sanity: no root-absolute internal URLs left in HTML attributes.
const left = [];
for (const f of walk(out).filter((x) => x.endsWith('.html'))) {
  const s = readFileSync(f, 'utf8');
  const m = s.match(/\s(?:href|src|component-url|renderer-url)=["']\/(?!\/)[^"']*/g);
  if (m) left.push(`${relative(out, f)}: ${m.slice(0, 3).join(' ')}`);
}
console.log(`relativized ${nHtml} pages → ${out} (${walk(out).length} files)`);
if (left.length) { console.error('Absolute URLs left:\n' + left.join('\n')); process.exit(1); }

// Client-side links that survive static hosting under any path (e.g. the private Artifact preview).
// Base.astro sets <html data-root="/">; scripts/relativize.mjs rewrites it to "../../" per page.
export function link(path: string): string {
  if (typeof document === 'undefined') return path;
  const root = document.documentElement.dataset.root || '/';
  if (root === '/' || !path.startsWith('/')) return path;
  const m = path.match(/^([^?#]*)(.*)$/)!;
  let p = m[1].replace(/^\//, '');
  if (p === '' || p.endsWith('/')) p += 'index.html';
  return root + p + m[2];
}

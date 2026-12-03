import type { P } from './Plot';
import { fmt } from './Plot';

/** Roots of f on [a,b] by sampling + bisection (also catches touching roots via |f| minima). */
export function roots(f: (x: number) => number, a: number, b: number, n = 2000): number[] {
  const out: number[] = [];
  let xp = a, fp = f(a);
  for (let i = 1; i <= n; i++) {
    const x = a + ((b - a) * i) / n; const fx = f(x);
    if (Number.isFinite(fp) && Number.isFinite(fx)) {
      if (fp === 0) out.push(xp);
      else if (fp * fx < 0) { let lo = xp, hi = x; for (let k = 0; k < 60; k++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } out.push((lo + hi) / 2); }
    }
    xp = x; fp = fx;
  }
  // touching roots: local minima of |f| close to 0
  for (let i = 1; i < n; i++) {
    const x0 = a + ((b - a) * (i - 1)) / n, x1 = a + ((b - a) * i) / n, x2 = a + ((b - a) * (i + 1)) / n;
    const v = Math.abs(f(x1));
    if (v < 1e-6 && v <= Math.abs(f(x0)) && v <= Math.abs(f(x2)) && !out.some((r) => Math.abs(r - x1) < (b - a) / n * 3)) out.push(x1);
  }
  return [...new Set(out.map((r) => Math.round(r * 1e6) / 1e6))].sort((u, v) => u - v);
}

export const d1 = (f: (x: number) => number, h = 1e-5) => (x: number) => (f(x + h) - f(x - h)) / (2 * h);
export const d2 = (f: (x: number) => number, h = 1e-4) => (x: number) => (f(x + h) - 2 * f(x) + f(x - h)) / (h * h);
export const sgn = (v: number) => (Math.abs(v) < 1e-7 ? 0 : v > 0 ? 1 : -1);
export const S = ({ v }: { v: number }) => (sgn(v) > 0 ? <span className="pos">+</span> : sgn(v) < 0 ? <span className="neg">−</span> : <span>0</span>);
export const nice = (x: number) => {
  for (const d of [1, 2, 3, 4, 5, 6]) { const n = Math.round(x * d); if (Math.abs(n / d - x) < 1e-6) return d === 1 ? fmt(n, 0) : `${n < 0 ? '−' : ''}${Math.abs(n)}/${d}`; }
  return fmt(x, 3);
};
export const num = (p: P, k: string) => p[k] as number;

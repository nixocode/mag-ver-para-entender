import { describe, expect, it } from 'vitest';
import { juegos } from '@/config/juegos';
import { juegosEP } from '@/games/examprep/gen';
import { muestras } from '@/games/muestras';
import { seeded, rondaDerivada, rondaExtremo, rondaLimite, rondaArea, puntosArea, rondaMercado, qDemanda, qOferta, puntosMercado, Q, rondaGauss, intercambia, escala, suma, esIdentidad, estrellas, type Mat } from '@/games/gen';

const SEEDS = Array.from({ length: 300 }, (_, i) => i + 1);
const near = (a: number, b: number, tol = 1e-4) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));

describe('juegos config', () => {
  it('the games page has an example for every question game, and for nothing else', () => expect(Object.keys(muestras).sort()).toEqual(juegosEP.map((j) => j.id).sort()));
  it('ids are unique and link to lessons', () => {
    expect(new Set(juegos.map((j) => j.id)).size).toBe(juegos.length);
    for (const j of juegos) expect(j.leccion).toMatch(/^\/temas\/\d\/[a-z-]+\/$/);
  });
});

describe('derivada', () => {
  it('exactly one option is f′ and the three options differ', () => {
    for (const s of SEEDS) {
      const r = rondaDerivada(seeded(s));
      const ok = r.opciones.filter((o) => o.correcta);
      expect(ok).toHaveLength(1);
      const xs = [-1.3, -0.4, 0.7, 1.6];
      for (const x of xs) { const h = 1e-5; expect(near(ok[0].g(x), (r.f(x + h) - r.f(x - h)) / (2 * h), 1e-3)).toBe(true); }
      for (let i = 0; i < 3; i++) for (let j = i + 1; j < 3; j++) expect(xs.some((x) => Math.abs(r.opciones[i].g(x) - r.opciones[j].g(x)) > 1e-6)).toBe(true);
    }
  });
});

describe('extremo', () => {
  it('the type matches the sign change of f′ or the discriminant', () => {
    for (const s of SEEDS) {
      const r = rondaExtremo(seeded(s));
      if (r.dim === 1) {
        const l = r.f1(r.c - 0.1), d = r.f1(r.c + 0.1);
        const esperado = l < 0 && d > 0 ? 'min' : l > 0 && d < 0 ? 'max' : 'ninguno';
        expect(r.tipo).toBe(esperado);
      } else {
        const ring = Array.from({ length: 24 }, (_, k) => r.f(Math.cos(k * Math.PI / 12), Math.sin(k * Math.PI / 12)));
        const esperado = ring.every((v) => v > 0) ? 'min' : ring.every((v) => v < 0) ? 'max' : 'silla';
        expect(r.tipo).toBe(esperado);
        expect(r.D).toBe(4 * r.A * r.C - r.B * r.B);
      }
    }
  });
});

describe('limite', () => {
  it('the answer matches the function near a, and options are distinct', () => {
    const lee = (v: number) => (v > 1e5 ? '+∞' : v < -1e5 ? '−∞' : String(+v.toFixed(2)).replace('-', '−'));
    for (const s of SEEDS) {
      const r = rondaLimite(seeded(s));
      const e = 1e-7, li = lee(r.izq(r.a - e)), ld = lee(r.der(r.a + e));
      const esperado = r.lado === 'izq' ? li : r.lado === 'der' ? ld : li === ld ? li : 'No existe';
      expect(r.respuesta).toBe(esperado);
      expect(new Set(r.opciones).size).toBe(r.opciones.length);
      expect(r.opciones).toContain(r.respuesta);
      expect(r.opciones.length).toBeGreaterThanOrEqual(3);
    }
  });
});

describe('area', () => {
  it('the exact area matches Simpson and the curve stays positive', () => {
    for (const s of SEEDS) {
      const r = rondaArea(seeded(s));
      const n = 200, h = (r.b - r.a) / n;
      let S = r.f(r.a) + r.f(r.b);
      for (let i = 1; i < n; i++) S += (i % 2 ? 4 : 2) * r.f(r.a + i * h);
      expect(near(r.exacta, (S * h) / 3, 1e-9)).toBe(true);
      expect(r.exacta).toBeGreaterThan(0);
    }
    expect(puntosArea(10, 10)).toBe(100);
    expect(puntosArea(13, 10)).toBe(0);
    expect(puntosArea(11.5, 10)).toBe(50);
  });
});

describe('mercado', () => {
  it('demand equals supply at the equilibrium price', () => {
    for (const s of SEEDS) {
      const m = rondaMercado(seeded(s));
      expect(m.qEq).toBeGreaterThan(0);
      expect(near(qDemanda(m, m.pEq), m.qEq, 1e-9)).toBe(true);
      expect(near(qOferta(m, m.pEq), m.qEq, 1e-9)).toBe(true);
      expect(puntosMercado(m.pEq, m)).toBe(100);
      expect(puntosMercado(m.pEq + 3, m)).toBe(70);
    }
  });
});

describe('gauss', () => {
  it('Q arithmetic and parsing', () => {
    expect(new Q(2, 4).toString()).toBe('1/2');
    expect(new Q(3, -6).toString()).toBe('−1/2');
    expect(new Q(1, 3).add(new Q(1, 6)).toString()).toBe('1/2');
    expect(new Q(2, 3).mul(new Q(3, 2)).eq(1)).toBe(true);
    expect(Q.parse('−3')?.eq(-3)).toBe(true);
    expect(Q.parse('1/4')?.toString()).toBe('1/4');
    expect(Q.parse('0,5')?.toString()).toBe('1/2');
    expect(Q.parse('2/0')).toBeNull();
    expect(Q.parse('abc')).toBeNull();
    expect(estrellas(4, 4)).toBe(3); expect(estrellas(7, 4)).toBe(2); expect(estrellas(8, 4)).toBe(1);
  });
  it('the planted solution solves the system and Gauss–Jordan reaches the identity', () => {
    for (const s of SEEDS) for (const n of [2, 3] as const) {
      const g = rondaGauss(seeded(s), n);
      g.M.forEach((row) => { const lhs = row.slice(0, n).reduce((acc, v, j) => acc.add(v.mul(new Q(g.sol[j]))), new Q(0)); expect(lhs.add(row[n].neg()).isZero()).toBe(true); });
      let M: Mat = g.M;
      for (let c = 0; c < n; c++) {
        const p = M.findIndex((row, i) => i >= c && !row[c].isZero());
        if (p !== c) M = intercambia(M, p, c);
        M = escala(M, c, M[c][c].inv());
        for (let i = 0; i < n; i++) if (i !== c && !M[i][c].isZero()) M = suma(M, i, c, M[i][c].neg());
      }
      expect(esIdentidad(M)).toBe(true);
      M.forEach((row, i) => expect(row[n].eq(g.sol[i])).toBe(true));
    }
  });
});

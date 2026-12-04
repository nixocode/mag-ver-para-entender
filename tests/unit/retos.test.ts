import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { verifierIds } from '../../scripts/import_seed.ts';
import { retos } from '@/config/retos';
import { catalogo } from '@/viz/catalogo';
import type { PlotConfig, P } from '@/viz/core/Plot';
import { configs as c1 } from '@/viz/t1/configs';
import { configs as c2 } from '@/viz/t2/configs';
import { configs as c3 } from '@/viz/t3/configs';
import { configs as c4 } from '@/viz/t4/configs';
import { configs as c5 } from '@/viz/t5/configs';
import { configs2 as c52 } from '@/viz/t5/configs2';
import { configs as c6 } from '@/viz/t6/configs';
import { configs as c7 } from '@/viz/t7/configs';
import { configs as c8 } from '@/viz/t8/configs';

const cfgs: Record<string, PlotConfig> = { ...c1, ...c2, ...c3, ...c4, ...c5, ...c52, ...c6, ...c7, ...c8 };
const vids = verifierIds(readFileSync('verify/verify_all.py', 'utf8'));
const ejIds = new Set((YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as { id: string }[]).map((e) => e.id));
const defaults = (c: PlotConfig): P => Object.fromEntries(c.params.map((q) => [q.key, q.init])) as P;

describe('retos visuales', () => {
  it('have unique ids and two featured per tema', () => {
    expect(new Set(retos.map((r) => r.id)).size).toBe(retos.length);
    for (let t = 1; t <= 8; t++) expect(retos.filter((r) => r.tema === t && r.portada).length, `tema ${t}`).toBe(2);
  });
  it.each(retos.map((r) => [r.id, r] as const))('%s: explorable, exercises and verifier ids exist', (_id, r) => {
    expect(catalogo.find((v) => v.id === r.viz)?.tema).toBe(r.tema);
    expect(cfgs[r.viz], r.viz).toBeDefined();
    expect(r.ej.length).toBeGreaterThan(0);
    for (const e of r.ej) expect(ejIds.has(e), e).toBe(true);
    for (const v of r.verify) expect(vids.has(v), v).toBe(true);
  });
  it.each(retos.map((r) => [r.id, r] as const))('%s: the start does not solve it and the solution does', (_id, r) => {
    const c = cfgs[r.viz];
    const start = { ...defaults(c), ...(r.initial ?? {}) } as P;
    const sol = { ...start, ...r.sol } as P;
    expect(r.ok(start)).toBe(false);
    expect(r.ok(sol)).toBe(true);
    for (const [k, v] of Object.entries({ ...(r.initial ?? {}), ...r.sol })) {
      const q = c.params.find((x) => x.key === k);
      expect(q, `${r.viz}.${k}`).toBeDefined();
      if (q && 'options' in q) expect(q.options.map((o) => o.v)).toContain(v);
      if (q && 'min' in q) {
        expect(v as number).toBeGreaterThanOrEqual(q.min);
        expect(v as number).toBeLessThanOrEqual(q.max);
        expect(Math.abs(Math.round(((v as number) - 0) / q.step) * q.step - (v as number))).toBeLessThan(1e-9);
      }
    }
  });
});

import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand, verifierIds } from '../../scripts/import_seed.ts';
import { Ejercicio } from '@/content/schemas';
import { comprobar } from '@/lib/check';

const seed = YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8'));
const ids = verifierIds(readFileSync('verify/verify_all.py', 'utf8'));

describe('seed bank', () => {
  it('has 93 exercises', () => expect(seed).toHaveLength(93));
  it.each(seed as { id: string }[])('$id expands to a valid schema object with known verify ids', (e) => {
    const full = Ejercicio.parse(expand(e as never));
    expect(full.pistas.map((p) => p.titulo)).toEqual(['Qué herramienta', 'Planteamiento', 'El paso clave']);
    for (const v of full.verify) expect(ids.has(v)).toBe(true);
  });
  it('every gradable answer passes its own checker (golden self-check)', () => {
    for (const e of seed) {
      const r = Ejercicio.parse(expand(e)).respuesta;
      let input = '';
      if (r.tipo === 'numero') input = String(r.valor);
      else if (r.tipo === 'expresion') input = r.valor;
      else if (r.tipo === 'intervalo') input = r.valor;
      else if (r.tipo === 'conjunto') input = r.valor.join('; ');
      else if (r.tipo === 'matriz') input = r.valor.map((row) => row.join(' ')).join('\n');
      else if (r.tipo === 'opcion') input = String(r.correcta);
      else continue;
      expect(comprobar(input, r).ok, `${e.id}: ${input}`).toBe(true);
    }
  });
  it('diagnostic values are never the correct answer', () => {
    for (const e of seed) for (const d of e.diagnosticos ?? []) {
      const r = Ejercicio.parse(expand(e)).respuesta;
      expect(comprobar(String(d.valor), r).ok, `${e.id} diag ${d.valor}`).toBe(false);
    }
  });
});

describe('lesson pages', async () => {
  const { lecciones } = await import('@/lessons/index');
  const seedIds = new Set((seed as { id: string }[]).map((e) => e.id));
  it('25 lessons across the 8 temas', () => expect(lecciones.length).toBe(25));
  it.each(lecciones.map((l) => [l.slug, l] as const))('%s: every verify id exists and every seed example exists', (_s, l) => {
    for (const v of l.verify ?? []) expect(ids.has(v), v).toBe(true);
    for (const b of l.bloques) for (const it_ of b.items) {
      if (it_.k === 'ejemplo') expect(seedIds.has(it_.desde), it_.desde).toBe(true);
      if (it_.k === 'ejemplo2') for (const v of it_.verify) expect(ids.has(v), v).toBe(true);
    }
  });
});

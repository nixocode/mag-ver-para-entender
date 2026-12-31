// Every exercise page, filled in the way a student does it: hint ladder, one line wrong (only that line is marked), each known
// mistake with its message, everything right, and the worked solution (and every "otra vía") opens. No console errors.
import { test, expect, type Locator } from '@playwright/test';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand } from '../../scripts/import_seed.ts';
import { Ejercicio } from '../../src/content/schemas';
import { partes, type Parte } from '../../src/data/partes';

const seed = (YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as unknown[]).map((e) => Ejercicio.parse(expand(e as never)));
const cajas = (r: string) => [...r.matchAll(/⟦[±≈]*([^⟧]*)⟧/g)].map((m) => m[1]);
const valor = (v: string) => { const [a, b = '1'] = v.replace('−', '-').replace(',', '.').split('/'); return Number(a) / Number(b); };
/** Writes a number whatever the box had before: "+1" clears its sign. */
const numero = async (caja: Locator, v: string) => { await caja.fill('+1'); await caja.fill(/^[-−]/.test(v) ? `-${v.slice(1)}` : `+${v}`); };
async function intervalo(fila: Locator, s: string) {
  const ps = [...s.matchAll(/([[(])([^,]+),([^\])]+)([\])])/g)];
  while (await fila.locator('.itv__t').count() < ps.length) await fila.getByRole('button', { name: /Añadir tramo/ }).click();
  while (await fila.locator('.itv__t').count() > ps.length) await fila.getByRole('button', { name: 'Quitar tramo' }).click();
  for (const [j, [, i, a, b, d]] of ps.entries()) {
    const t = fila.locator('.itv__t').nth(j), corchetes = t.locator('.itv__c');
    for (const [k, v] of [a, b].entries()) await numero(t.locator('input').nth(k), v.replace('inf', '∞'));
    for (const [k, c] of [i, d].entries()) if (await corchetes.nth(k).locator('[aria-hidden]').textContent() !== c) await corchetes.nth(k).click();
  }
}
/** Fills in a line: with the right answer, or with what is given for each of its boxes. */
async function linea(fila: Locator, r: Parte[1], otro?: string) {
  if (typeof r === 'string') { const v = otro?.split('|') ?? cajas(r); for (let k = 0; k < v.length; k++) await numero(fila.locator('input').nth(k), v[k]); }
  else if (r.tipo === 'opcion') await fila.getByRole('radio').nth(otro ? Number(otro) : r.correcta).check();
  else if (r.tipo === 'intervalo') await intervalo(fila, otro ?? r.valor);
  else { const b = fila.getByRole('button', { name: 'Escribir como texto' }); if (await b.count()) await b.click(); await fila.getByRole('textbox').fill(otro ?? r.valor); }
}

for (const e of seed) {
  test(`exercise ${e.id}`, async ({ page }) => {
    const errs: string[] = [], ps = partes[e.id], r = e.respuesta;
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (x) => errs.push(x.message));
    await page.goto(`/ejercicios/${e.id}/`);
    await page.locator('astro-island:not([ssr]) article.ejercicio').waitFor(); // hydrated: buttons respond
    const ej = page.locator('article.ejercicio'), filas = ej.locator('.parte'), fb = ej.locator('.feedback'), comprueba = () => ej.getByRole('button', { name: 'Comprobar', exact: true }).click();
    await ej.getByRole('button', { name: 'Necesito una pista' }).click();
    for (let i = 2; i <= 3; i++) await ej.getByRole('button', { name: new RegExp(`^Pista ${i} ·`) }).click();
    await expect(ej.locator('.pista')).toHaveCount(3);

    await expect(filas).toHaveCount(ps.length);
    for (const [i, [, x]] of ps.entries()) await linea(filas.nth(i), x);
    const [, p0] = ps[0], c0 = typeof p0 === 'string' ? cajas(p0) : [];
    await linea(filas.first(), p0, typeof p0 === 'string' ? ['123,456', ...c0.slice(1)].join('|') : p0.tipo === 'opcion' ? String((p0.correcta + 1) % p0.opciones.length) : p0.tipo === 'intervalo' ? '(0,1)' : `${p0.valor} + 7*x`);
    await comprueba();
    await expect(fb).toContainText('✕');
    await expect(ej.locator('.parte__m--ko')).toHaveCount(1); await expect(ej.locator('.parte__m--ok')).toHaveCount(ps.length - 1);
    await expect(filas.first().locator('.parte__m--ko')).toHaveCount(1);
    await linea(filas.first(), p0);
    await expect(ej.locator('.parte__m--ko')).toHaveCount(0); // correcting a line takes its mark away

    for (const d of e.diagnosticos) {
      const casi = (v: string) => r.tipo === 'numero' && Math.abs(valor(v) - r.valor) < 1e-3 * Math.max(1, Math.abs(r.valor)), i = r.tipo === 'numero' ? ps.findIndex(([, x]) => typeof x === 'string' && cajas(x).some(casi)) : 0, x = ps[i][1];
      await linea(filas.nth(i), x, typeof x === 'string' ? (typeof d.valor === 'number' ? cajas(x).map((v) => (casi(v) ? String(d.valor) : v)).join('|') : '10|−10') : d.valor as string);
      await comprueba(); await expect(fb, `known mistake ${d.valor}`).toContainText(d.mensaje.slice(0, 30));
      await linea(filas.nth(i), x);
    }
    await comprueba();
    await expect(fb).toContainText('¡Correcto!'); await expect(ej.locator('.parte__m--ok')).toHaveCount(ps.length);
    expect(await page.evaluate((id) => JSON.parse(localStorage.getItem('mag:v1:progress')!)[id], e.id)).toMatchObject({ estado: 'comprobado', pistasUsadas: 3, intentos: 2 + e.diagnosticos.length });

    await ej.getByRole('button', { name: 'Ver resolución paso a paso' }).click();
    const sol = ej.locator('.ejercicio__sol');
    await expect(sol).toBeVisible();
    const all = sol.getByRole('button', { name: 'Mostrar todo' });
    if (await all.count() && await all.first().isEnabled()) await all.first().click();
    await expect(sol.locator('.step-reveal__step:not([hidden])')).toHaveCount(e.pasos.length);
    for (let i = 0; i < e.otrasVias.length; i++) {
      await sol.getByRole('tab').nth(i + 1).click();
      await expect(sol.locator('.step-reveal__h')).toContainText('Otra vía');
    }
    await expect(page.locator('body')).not.toContainText(/NaN|undefined|\[object Object\]/);
    expect(errs).toEqual([]);
  });
}

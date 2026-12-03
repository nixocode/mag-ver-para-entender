// Every exercise page: hint ladder, the golden answer is accepted, a wrong answer is rejected (with its
// diagnostic message when one is seeded), and the worked solution (and every "otra vía") opens. No console errors.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import YAML from 'yaml';
import { expand } from '../../scripts/import_seed.ts';
import { Ejercicio } from '../../src/content/schemas';

const seed = (YAML.parse(readFileSync('content-src/seed/ejercicios_seed.yaml', 'utf8')) as unknown[]).map((e) => Ejercicio.parse(expand(e as never)));
const golden = (r: (typeof seed)[number]['respuesta']) =>
  r.tipo === 'numero' ? String(r.valor) : r.tipo === 'expresion' || r.tipo === 'intervalo' ? r.valor : r.tipo === 'conjunto' ? r.valor.join('; ') : r.tipo === 'matriz' ? r.valor.map((row) => row.join(' ')).join('\n') : r.tipo === 'opcion' ? String(r.correcta) : '';

for (const e of seed) {
  test(`exercise ${e.id}`, async ({ page }) => {
    const errs: string[] = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (x) => errs.push(x.message));
    await page.goto(`/ejercicios/${e.id}/`);
    await page.locator('astro-island:not([ssr]) article.ejercicio').waitFor(); // hydrated: buttons respond
    const ej = page.locator('article.ejercicio');
    await ej.getByRole('button', { name: 'Necesito una pista' }).click();
    for (let i = 2; i <= 3; i++) await ej.getByRole('button', { name: new RegExp(`^Pista ${i} ·`) }).click();
    await expect(ej.locator('.pista')).toHaveCount(3);
    const r = e.respuesta;
    if (r.tipo !== 'abierta') {
      const input = ej.locator('.ejercicio__check .input');
      const fill = async (v: string) => (r.tipo === 'opcion' ? input.selectOption(v) : input.fill(v));
      const fb = ej.locator('.feedback');
      if (r.tipo !== 'opcion') {
        await fill('123456.789');
        await ej.getByRole('button', { name: 'Comprobar' }).click();
        await expect(fb).toContainText('✕');
        for (const d of e.diagnosticos) {
          await fill(String(d.valor));
          await ej.getByRole('button', { name: 'Comprobar' }).click();
          await expect(fb, `diagnostic ${d.valor}`).toContainText(d.mensaje.slice(0, 30));
        }
      }
      await fill(golden(r));
      await ej.getByRole('button', { name: 'Comprobar' }).click();
      await expect(fb, `golden ${golden(r)}`).toContainText('¡Correcto!');
    }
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

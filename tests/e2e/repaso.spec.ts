import { test, expect } from '@playwright/test';

test.describe('/repaso', () => {
  test('calendar ticks persist and move the progress bar', async ({ page }) => {
    await page.goto('/repaso/');
    await page.locator('[data-dia-ok="3"]').check();
    await expect(page.locator('[data-prog-n]')).toHaveText('1');
    await page.reload();
    await expect(page.locator('[data-dia-ok="3"]')).toBeChecked();
    await expect(page.locator('[data-dia="3"]')).toHaveClass(/dia--hecho/);
  });

  test('prompt copy fills in the chosen tema', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/repaso/');
    await page.selectOption('[data-pr-tema]', { label: 'T6 · Cálculo integral' });
    await page.locator('[data-copy="B1"]').click();
    await expect(page.locator('[data-pr-status]')).toContainText('B1 copiado');
    const txt = await page.evaluate(() => navigator.clipboard.readText());
    expect(txt).toContain('Hoy repaso T6 Cálculo integral.');
    expect(txt).not.toContain('[tema]');
  });

  test('bitácora adds a row, keeps it after reload and copies it as a table', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/repaso/');
    const f = page.locator('[data-bit-form]');
    await f.locator('select[name=tema]').selectOption('T5');
    await f.locator('input[name=ejercicio]').fill('Simulacro 1, ej. 8');
    await f.locator('select[name=tipo]').selectOption('Planteamiento');
    await f.locator('input[name=mal]').fill('Olvidé restar el coste');
    await f.locator('input[name=regla]').fill('B = I − C antes de derivar');
    await f.getByRole('button', { name: 'Añadir a la bitácora' }).click();
    await expect(page.locator('[data-bit-n]')).toHaveText('1 error anotado');
    await page.reload();
    await expect(page.locator('[data-bit-body] tr:not(.bit__ej)')).toHaveCount(1);
    await page.locator('[data-bit-copy]').click();
    const txt = await page.evaluate(() => navigator.clipboard.readText());
    expect(txt).toContain('T5 | Simulacro 1, ej. 8 | Planteamiento');
  });

  test('simulacro 2 scores out of 12 and converts to a grade over 10', async ({ page }) => {
    await page.goto('/repaso/#s2');
    const sim = page.locator('[data-sim="s2"]');
    const sels = sim.locator('[data-pt]');
    await expect(sels).toHaveCount(12);
    for (let i = 0; i < 12; i++) await sels.nth(i).selectOption(i < 9 ? '1' : '0');
    await expect(sim.locator('[data-sim-pts]')).toHaveText('9');
    await expect(sim.locator('[data-sim-nota]')).toHaveText('7,5 / 10');
    await sim.getByText('Ver resultado del ejercicio 11').click();
    await expect(sim.getByText(/2 000 t a donación/)).toBeVisible();
  });
});

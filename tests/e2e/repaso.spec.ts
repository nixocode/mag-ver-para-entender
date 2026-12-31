// The review guide (/repaso/) and the mock exams (/examen/).
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test.describe('/repaso', () => {
  test('calendar ticks persist and move the progress bar', async ({ page }) => {
    await page.goto('/repaso/#calendario');
    await page.locator('[data-dia-ok="3"]').check();
    await expect(page.locator('[data-prog-n]')).toHaveText('1');
    await page.reload();
    await expect(page.locator('[data-dia-ok="3"]')).toBeChecked();
    await expect(page.locator('[data-dia="3"]')).toHaveClass(/dia--hecho/);
  });

  test('prompt copy fills in the chosen tema', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/repaso/#prompts');
    await page.selectOption('[data-pr-tema]', { label: 'T6 · Cálculo integral' });
    await page.locator('[data-copy="B1"]').click();
    await expect(page.locator('[data-pr-status]')).toContainText('B1 copiado');
    const txt = await page.evaluate(() => navigator.clipboard.readText());
    expect(txt).toContain('Hoy repaso T6 Cálculo integral.');
    expect(txt).not.toContain('[tema]');
  });

  test('bitácora adds a row, keeps it after reload and copies it as a table', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/repaso/#bitacora');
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

  test('shows one part at a time and never counts it as a session', async ({ page }) => {
    const abiertos = () => page.locator('.paso').evaluateAll((ps) => ps.filter((p) => (p as HTMLElement).offsetHeight > 0).map((p) => p.id));
    await page.goto('/repaso/');
    expect(await abiertos()).toEqual(['como']);
    await page.getByRole('link', { name: 'Prompt B2' }).click();
    expect(await abiertos()).toEqual(['prompts']);
    await expect(page.locator('#p-B2')).toBeInViewport();
    await page.getByRole('navigation', { name: 'Apartados de la guía' }).getByRole('link', { name: 'Bitácora de errores' }).click();
    expect(await abiertos()).toEqual(['bitacora']);
    await page.goBack();
    expect(await abiertos()).toEqual(['prompts']);
    expect(await page.evaluate(() => [localStorage.getItem('mag:v1:lecciones'), localStorage.getItem('mag:v1:ultimo')])).toEqual([null, null]);
    await expect(page.getByRole('button', { name: 'Marcar la sesión como hecha' })).toHaveCount(0);
  });
});

test.describe('/examen', () => {
  test('old links to the mock exams open their new pages', async ({ page }) => {
    for (const [viejo, nuevo] of [['#s1', '/examen/1/'], ['#s2', '/examen/2/'], ['#simulacros', '/examen/']]) {
      await page.goto('about:blank');
      await page.goto(`/repaso/${viejo}`);
      await expect(page).toHaveURL(new RegExp(`${nuevo}$`));
    }
  });

  test('mock exam 2: scores out of 12, grade over 10, and the result everywhere else', async ({ page }) => {
    await page.goto('/examen/2/');
    const sels = page.locator('[data-pt]');
    await expect(sels).toHaveCount(12);
    await expect(page.locator('[data-sim-n]')).toBeHidden();
    for (let i = 0; i < 12; i++) await sels.nth(i).selectOption(i < 9 ? '1' : '0');
    await expect(page.locator('[data-sim-pts]')).toHaveText('9');
    await expect(page.locator('[data-sim-nota]')).toHaveText('7,5 / 10');
    await page.getByText('Ver resultado del ejercicio 11').click();
    await expect(page.getByText(/2 000 t a donación/)).toBeVisible();
    await page.reload();
    await expect(page.locator('[data-sim-nota]')).toHaveText('7,5 / 10');
    await page.goto('/examen/');
    await expect(page.locator('.sims')).toContainText('nota 7,5 de 10');
    await page.goto('/progreso/');
    await expect(page.locator('.prog__sim')).toHaveText(/Simulacro 1: sin hacer\s*Simulacro 2: nota 7,5 de 10/);
    await page.goto('/');
    await expect(page.locator('[data-mapa] [data-parada="f:s2"]')).toHaveAttribute('data-estado', 'hecha');
    await expect(page.locator('[data-mapa] [data-parada="f:s1"]')).toHaveAttribute('data-estado', 'nada');
  });

  test('the boxes correct an exercise and give its points, which can still be changed', async ({ page }) => {
    await page.goto('/examen/2/');
    const e = page.locator('.sim__e').nth(10), pts = e.getByLabel(/^Puntos del ejercicio 11/), comprueba = () => e.getByRole('button', { name: 'Comprobar', exact: true }).click();
    await e.getByText('Comprobar el ejercicio 11').click();
    for (const [n, v] of [['det(A)', '7'], ['det(Ax)', '14'], ['det(Ay)', '21'], ['det(Az)', '28'], ['x', '2'], ['y', '3'], ['z', '5']]) await e.getByLabel(n, { exact: true }).fill(v);
    await comprueba();
    await expect(e.locator('.feedback')).toHaveText('✕ Tienes bien 2 de 3. Revisa lo que tiene ✗. 0,75 puntos.');
    await expect(pts).toHaveValue('0.75');
    expect((await new AxeBuilder({ page: page as never }).include('.sim__e:nth-child(11)').analyze()).violations.filter((v) => ['serious', 'critical'].includes(v.impact ?? ''))).toEqual([]);
    await e.getByLabel('z', { exact: true }).fill('4');
    await comprueba();
    await expect(e.locator('.feedback')).toHaveText('✓ ¡Correcto! 1 punto.');
    await expect(pts).toHaveValue('1');
    await page.reload();
    await expect(pts).toHaveValue('1');
    await pts.selectOption('0.5');
    await expect(page.locator('[data-sim-pts]')).toHaveText('0,5');
  });

  test('every exercise of the mock exams takes its boxes on a phone', async ({ browser }) => {
    const page = await (await browser.newContext({ viewport: { width: 390, height: 800 }, hasTouch: true, isMobile: true })).newPage();
    for (const [n, total] of [[1, 10], [2, 12]]) {
      await page.goto(`/examen/${n}/`);
      for (let i = 1; i <= total; i++) await page.getByText(`Comprobar el ejercicio ${i}`, { exact: true }).tap();
      await expect(page.locator('.sim__e .partes')).toHaveCount(total);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
    }
    await page.locator('.sim__e').last().locator('input').first().tap(); // the keypad of the site, not the one of the phone
    await page.getByRole('group', { name: 'Teclado' }).getByRole('button', { name: '3', exact: true }).tap();
    await expect(page.locator('.sim__e').last().locator('input').first()).toHaveValue('3');
    await page.close();
  });

  test('the timer stays in view, pauses, survives a reload and starts again', async ({ page }) => {
    await page.clock.install({ time: new Date('2027-01-03T10:00:00Z') });
    await page.goto('/examen/1/');
    const t = page.locator('[data-crono-t]');
    await expect(t).toHaveText('90:00');
    await page.getByRole('button', { name: 'Empezar' }).click();
    await page.clock.runFor(61_000);
    await expect(t).toHaveText('88:59');
    await page.locator('[data-pt="10"]').scrollIntoViewIfNeeded();
    await expect(t).toBeInViewport();
    await page.getByRole('button', { name: 'Pausar' }).click();
    await page.clock.runFor(60_000);
    await expect(t).toHaveText('88:59');
    await page.reload(); // still paused at the same time
    await expect(t).toHaveText('88:59');
    await page.getByRole('button', { name: 'Seguir' }).click();
    await page.reload(); // and still running
    await expect(page.getByRole('button', { name: 'Pausar' })).toBeVisible();
    await page.clock.runFor(88 * 60_000 + 59_000);
    await expect(t).toHaveText('00:00');
    await expect(page.getByRole('button', { name: 'Tiempo' })).toBeDisabled();
    await page.getByRole('button', { name: 'Reiniciar' }).click();
    await expect(t).toHaveText('90:00');
  });
});

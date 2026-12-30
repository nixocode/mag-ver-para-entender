import { test, expect, type Page } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const pages = ['/', '/kit/', '/visuales/', '/visuales/5/', '/juegos/', '/juegos/gauss/', '/juegos/mercado/', '/ejercicios/', '/ejercicios/E5.6/', '/temas/', '/temas/5/', '/temas/5/segunda-derivada-optimizacion/', '/temas/8/resolucion-sistemas/', '/repaso/', '/exam-prep/', '/exam-prep/1/', '/exam-prep/6/', '/exam-prep/8/', '/metodo/', '/formulario/', '/examen/', '/glosario/', '/buscar/', '/acerca/', '/progreso/', '/imprimir/5/'];

async function axe(page: Page) {
  const r = await new AxeBuilder({ page: page as never }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
  return r.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical');
}

for (const theme of ['light', 'dark'] as const) {
  for (const path of pages) {
    test(`axe: ${path} (${theme}) has no serious/critical violations`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme });
      await page.goto(path);
      await page.waitForLoadState('networkidle');
      const v = await axe(page);
      expect(v.map((x) => `${x.id}: ${x.nodes.length} nodes · ${x.nodes[0]?.target}`)).toEqual([]);
    });
  }
}

test('no horizontal scroll at 390px', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  for (const path of pages) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test('seed exercise E5.6: full hint flow, diagnostic and correct answer', async ({ page }) => {
  await page.goto('/ejercicios/E5.6/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.waitForSelector('astro-island:not([ssr])');
  const ex = page.locator('.ejercicio');
  await ex.getByRole('button', { name: 'Necesito una pista' }).click();
  await expect(ex.getByText('Pista 1 · Qué herramienta')).toBeVisible();
  await ex.getByRole('button', { name: /Pista 2 · Planteamiento/ }).click();
  await ex.getByRole('button', { name: /Pista 3 · El paso clave/ }).click();
  await expect(ex.getByText('Pista 3 · El paso clave')).toBeVisible();
  const input = ex.getByLabel('Área máxima');
  await input.fill('22500');
  await ex.getByRole('button', { name: 'Comprobar' }).click();
  await expect(ex.getByText(/valla interior añade un tercer tramo/)).toBeVisible();
  await ex.getByLabel('x', { exact: true }).fill('150'); await ex.getByLabel('y', { exact: true }).fill('100'); await input.fill('15 000');
  await ex.getByRole('button', { name: 'Comprobar' }).click();
  await expect(ex.getByText('✓ ¡Correcto!')).toBeVisible();
  await ex.getByRole('button', { name: 'Ver resolución paso a paso' }).click();
  await ex.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(ex.getByText(/A = 150·100 = 15 000 m²/)).toBeVisible();
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mag:v1:progress') || '{}')['E5.6']);
  expect(saved).toMatchObject({ estado: 'comprobado', pistasUsadas: 3, intentos: 2 });
});

test('secante-tangente: keyboard handle moves Q and updates the Lectura', async ({ page }) => {
  await page.goto('/kit/');
  await page.locator('#explorable').scrollIntoViewIfNeeded();
  await page.waitForSelector('#explorable astro-island:not([ssr])');
  const viz = page.locator('#explorable [data-viz="secante-tangente"]');
  const handle = viz.getByRole('slider', { name: 'Punto Q sobre la curva' });
  await handle.focus();
  await expect(handle).toHaveAttribute('aria-valuenow', '2.5');
  await page.keyboard.press('Shift+ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '2.25');
  await page.keyboard.press('ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '2.24');
  await expect(viz.locator('.lectura')).toContainText('x = 2.24');
  for (let i = 0; i < 124; i++) await page.keyboard.press('ArrowLeft');
  await expect(handle).toHaveAttribute('aria-valuenow', '1');
  await expect(viz.locator('.lectura')).toContainText('f′(1) = 2');
});

test('secante-tangente: deep link ?viz=secante-tangente&x=1.2', async ({ page }) => {
  await page.goto('/?viz=secante-tangente&x=1.2');
  await page.waitForSelector('astro-island:not([ssr])');
  await expect(page.getByRole('slider', { name: 'Punto Q sobre la curva' }).first()).toHaveAttribute('aria-valuenow', '1.2');
});

test('secante-tangente renders a static SVG without JavaScript', async ({ browser }) => {
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto('/');
  await expect(page.locator('[data-viz="secante-tangente"] svg polyline.viz-curve')).toHaveCount(1);
  await expect(page.locator('[data-viz="secante-tangente"] .lectura')).toContainText('pendiente 3.500');
  await ctx.close();
});

test('scrolly drives the explorable state', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/kit/#scrolly');
  const steps = page.locator('.scrolly__step');
  await steps.nth(3).scrollIntoViewIfNeeded();
  await page.mouse.wheel(0, 200);
  await expect(page.locator('.scrolly [role=slider]')).toHaveAttribute('aria-valuenow', '1.01', { timeout: 5000 });
});

test('theme toggle switches to dark and persists', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/kit/');
  await page.getByRole('button', { name: /Cambiar tema/ }).click(); // → claro
  await page.getByRole('button', { name: /Cambiar tema/ }).click(); // → oscuro
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
});

test('exam mode: 10 questions, one per tema at least, scored at the end', async ({ page }) => {
  await page.goto('/examen/');
  await page.getByRole('button', { name: 'Empezar simulacro' }).click();
  await expect(page.locator('.quiz__q')).toHaveCount(10);
  const temas = await page.locator('.quiz__q .eyebrow').allTextContents();
  expect(new Set(temas.map((t) => t.split(' · ')[0])).size).toBe(8);
  await page.getByRole('button', { name: 'Entregar y corregir' }).click();
  await expect(page.locator('.quiz__big')).toHaveText('0/10');
});

test('search finds a lesson and an exercise', async ({ page }) => {
  await page.goto('/buscar/?q=lagrange');
  await expect(page.locator('.bus__r li').first()).toContainText('Lagrange');
  await page.fill('[data-q]', 'E5.6');
  await expect(page.locator('.bus__r li').first()).toContainText('E5.6');
});

test('exercise filters by tema from the query string', async ({ page }) => {
  await page.goto('/ejercicios/?tema=8');
  await expect(page.locator('[data-n]')).toHaveText('8 ejercicios');
});

test('phone menu opens and navigates', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await page.locator('.site-header__menu summary').click();
  await page.getByRole('navigation', { name: 'Principal (móvil)' }).getByRole('link', { name: 'Método' }).click();
  await expect(page).toHaveURL(/\/metodo\/$/);
});

test('worked example reveals one step at a time and uncovers the result at the end', async ({ page }) => {
  await page.goto('/temas/2/funciones/');
  const ej = page.locator('#ejemplo-1');
  await ej.scrollIntoViewIfNeeded();
  await page.waitForSelector('#ejemplo-1 astro-island:not([ssr])');
  const steps = ej.locator('.step-reveal__step');
  await expect(steps.nth(0)).toBeVisible();
  await expect(steps.nth(1)).toBeHidden();
  await expect(ej).toHaveAttribute('data-cubierto', '');
  await ej.getByRole('button', { name: 'Siguiente paso' }).click();
  await expect(steps.nth(1)).toBeVisible();
  await ej.getByRole('button', { name: 'Mostrar todo' }).click();
  await expect(steps.last()).toBeVisible();
  await expect(ej).not.toHaveAttribute('data-cubierto', '');
});

test('home story deck: one card at a time, next/prev, arrow keys, dot jump and wrap-around', async ({ page }) => {
  await page.goto('/');
  const deck = page.locator('[data-stories]');
  const cards = deck.locator('[data-card]');
  const n = await cards.count();
  expect(n).toBe(17);
  const visible = async () => (await cards.evaluateAll((cs) => cs.map((c, i) => ((c as HTMLElement).hidden ? -1 : i)).filter((i) => i >= 0)));
  expect(await visible()).toEqual([0]);
  await deck.locator('.stories__card:not([hidden]) .stories__next').click();
  expect(await visible()).toEqual([1]);
  await expect(deck.locator('.stories__card[data-card="1"] astro-island:not([ssr])').first()).toBeAttached();
  await deck.getByRole('button', { name: 'Tarjeta anterior' }).click();
  expect(await visible()).toEqual([0]);
  await deck.locator('.stories__stage').focus();
  await page.keyboard.press('ArrowRight');
  expect(await visible()).toEqual([1]);
  await deck.locator('.stories__dot').nth(n - 1).click();
  expect(await visible()).toEqual([n - 1]);
  await expect(deck.getByRole('button', { name: 'Tarjeta siguiente' })).toBeDisabled();
  await expect(deck.locator('.stories__card:not([hidden]) .stories__next')).toHaveAttribute('href', /visuales/);
  await deck.locator('.stories__stage').focus();
  await page.keyboard.press('ArrowRight');
  expect(await visible()).toEqual([0]);
});

test('visual challenge: moving the explorable to the target marks it done and saves it', async ({ page }) => {
  await page.goto('/visuales/5/');
  const card = page.locator('[data-reto="V5.1"]');
  await card.scrollIntoViewIfNeeded();
  await page.waitForSelector('[data-reto="V5.1"] astro-island:not([ssr])');
  await expect(card.locator('.reto')).not.toHaveAttribute('data-ok', 'true');
  const slider = card.locator('input[type=range]').first();
  await slider.fill('120');
  await expect(card.locator('.reto')).toHaveAttribute('data-ok', 'true');
  await expect(card.locator('.reto__estado')).toContainText('480');
  await expect(card.locator('[data-hecho]')).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem('mag:v1:retos'))).toContain('V5.1');
  const other = page.locator('[data-reto="V5.4"]');
  await other.scrollIntoViewIfNeeded();
  await page.waitForSelector('[data-reto="V5.4"] astro-island:not([ssr])');
  await other.getByRole('button', { name: 'Ver la solución' }).click();
  await expect(other.locator('.reto')).toHaveAttribute('data-ok', 'true');
  expect(await page.evaluate(() => localStorage.getItem('mag:v1:retos'))).not.toContain('V5.4');
});

test('games: every game renders a round and an answer moves to the next round', async ({ page }) => {
  const accion: Record<string, (p: Page) => Promise<void>> = {
    derivada: (p) => p.locator('.jg-opciones button').first().click(),
    extremo: (p) => p.locator('.jg-opciones button').first().click(),
    limite: (p) => p.locator('.jg-opciones button').first().click(),
    area: (p) => p.getByRole('button', { name: 'Comprobar' }).click(),
    mercado: (p) => p.getByRole('button', { name: 'Fijar precio' }).click(),
    gauss: (p) => p.getByRole('button', { name: 'Me rindo' }).click(),
  };
  for (const [id, act] of Object.entries(accion)) {
    await page.goto(`/juegos/${id}/`);
    await expect(page.locator('.jg-marcador')).toContainText('Ronda 1');
    await act(page);
    const sig = page.getByRole('button', { name: /Siguiente ronda/ });
    await expect(sig).toBeFocused();
    await sig.click();
    await expect(page.locator('.jg-marcador')).toContainText('Ronda 2');
  }
});

test('games: a full game ends with a score and saves the record', async ({ page }) => {
  await page.goto('/juegos/extremo/');
  for (let k = 0; k < 10; k++) {
    await page.locator('.jg-opciones button').first().click();
    await page.getByRole('button', { name: /Siguiente ronda|Ver resultado/ }).click();
  }
  await expect(page.locator('.jg-final')).toBeVisible();
  const n = Number((await page.locator('.jg-final__n').innerText()).split(/\s/)[0]);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('mag:v1:juegos') ?? '{}').extremo ?? 0);
  expect(saved).toBe(n);
  await page.goto('/juegos/');
  if (n > 0) await expect(page.locator('[data-mejor="extremo"]').first()).toContainText(`Récord ${n}`);
});

// The graphs, on /lab/, which has all of them.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, devices, type Page } from '@playwright/test';

const viz = async (page: Page, id: string) => { const f = page.locator(`[data-viz="${id}"]`); await f.scrollIntoViewIfNeeded(); await expect(page.locator('astro-island[ssr]', { has: f })).toHaveCount(0); return f; };

test('a function that jumps is drawn in pieces, with a full dot and an open one', async ({ page }) => {
  await page.goto('/lab/');
  let f = await viz(page, 'limites-laterales');
  const trozos = async () => ((await f.locator('path.viz-curve').first().getAttribute('d'))!.match(/M/g) ?? []).length;
  expect(await trozos()).toBe(2); // 150 + 10x up to 10, 200 + 8x after it
  const y = (sel: string) => f.locator(`path.viz-curve ~ ${sel}`).evaluateAll((cs) => cs.map((c) => Math.round(Number(c.getAttribute('cy')))));
  const [lleno] = await y('.viz-point--main'), [abierto] = await y('.viz-point--open');
  expect(lleno).toBeGreaterThan(abierto); // f(10) = 250 is below 280
  f = await viz(page, 'funcion-a-trozos'); expect(await trozos()).toBe(3);
  await f.locator('select').selectOption('luz'); expect(await trozos()).toBe(1); // this rate does not jump
  f = await viz(page, 'asintota-vertical'); expect(await trozos()).toBe(1); await expect(f.locator('path.viz-curve ~ circle')).toHaveCount(0);
});

test('every graph, with every option: formulas drawn, minus signs, no black areas, nothing wider than a phone', async ({ browser }) => {
  test.setTimeout(120_000);
  const { defaultBrowserType: _, ...iphone } = devices['iPhone 13'], page = await (await browser.newContext(iphone)).newPage();
  await page.goto('/lab/');
  const ids = await page.locator('[data-viz]').evaluateAll((x) => x.map((y) => (y as HTMLElement).dataset.viz!)); expect(ids.length).toBeGreaterThan(45);
  for (const id of ids) {
    const f = await viz(page, id);
    const mira = async (estado: string) => {
      expect(await f.innerText(), `${id}, ${estado}`).not.toMatch(/(?:^|[\s(=,:·])-\d|[\^_]\{|\^[\d(a-zA-Z−-]|\b[A-Za-z]_[A-Za-z0-9]|\[\[|\]\]|undefined|NaN/m);
      expect(await f.evaluate((x) => x.scrollWidth - x.clientWidth), `${id}, ${estado}: width`).toBeLessThanOrEqual(1);
      expect(await f.locator('.viz-area, .viz-poly').evaluateAll((as) => as.filter((a) => getComputedStyle(a).fill === 'rgb(0, 0, 0)').length), `${id}, ${estado}: black`).toBe(0);
    };
    await mira('at the start');
    const ls = f.locator('select'), rs = f.locator('.explorable__ops input');
    for (let i = 0; i < (await ls.count()); i++) for (const v of await ls.nth(i).locator('option').evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value))) { await ls.nth(i).selectOption(v); await mira(v); }
    for (let i = 0; i < (await rs.count()); i++) { await rs.nth(i).check(); await mira(`option ${i + 1}`); }
  }
});

for (const esquema of ['light', 'dark'] as const) test(`accessibility of the graphs with options, ${esquema}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: esquema, reducedMotion: 'reduce' });
  await page.goto('/lab/');
  let a = new AxeBuilder({ page: page as never }); for (const id of ['cero-entre-cero', 'terminos-dominantes', 'sustitucion-patron', 'superficie-y-niveles', 'excedentes', 'producto-matrices']) { await viz(page, id); a = a.include(`[data-viz="${id}"]`); }
  expect((await a.withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze()).violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`)).toEqual([]);
});

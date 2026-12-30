// Formulas on a phone, and the Fórmulas section.
import { test, expect, type Page } from '@playwright/test';

/** Opens every step and every worked example of a page, and returns the formulas that stick out of the box that holds them. */
const sobresalen = (page: Page) => page.evaluate(async () => {
  const out: string[] = []; document.querySelectorAll('main [hidden]').forEach((e) => e.removeAttribute('hidden')); await document.fonts.ready;
  for (const k of document.querySelectorAll<HTMLElement>('main .katex-html, main .mt-u, main .mt-fr, main .mt-mat')) {
    if (!k.offsetWidth || k.closest('.katex-display')) continue;
    let p = k.parentElement!; while (getComputedStyle(p).display.startsWith('inline') || !p.offsetWidth) p = p.parentElement!;
    const s = getComputedStyle(p), d = Math.max(...[...k.getClientRects()].map((r) => r.right)) - p.getBoundingClientRect().right + parseFloat(s.paddingRight);
    if (d > 2 && !/auto|scroll/.test(s.overflowX)) out.push(`${Math.round(d)}px: ${k.textContent!.slice(0, 80)}`);
  }
  return out;
});

test('no formula of a lesson is wider than a phone', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  for (const u of ['/temas/3/limites/', '/temas/7/extremos-dos-variables/', '/temas/7/lagrange/', '/temas/8/matrices-operaciones/', '/temas/8/resolucion-sistemas/']) {
    await page.goto(u); expect(await sobresalen(page), u).toEqual([]);
  }
});

test('the number of a step is on the first line of its formula, also when the formula takes several', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await page.goto('/temas/7/extremos-dos-variables/'); await sobresalen(page); // opens everything
  const mal = await page.locator('.step-reveal__step').evaluateAll((ls) => ls.filter((l) => l.clientHeight).filter((l) => {
    const n = l.querySelector('.step-reveal__n')!.getBoundingClientRect(), t = l.querySelector('.step-reveal__expr')!.getClientRects()[0]; return n.top > t.bottom || n.bottom < t.top - 30;
  }).map((l) => l.textContent!.slice(0, 60)));
  expect(mal).toEqual([]);
});

test('the formula sheet and the glossary fit on a phone', async ({ browser }) => {
  const page = await (await browser.newContext({ viewport: { width: 360, height: 800 } })).newPage();
  for (const u of ['/formulario/', '/glosario/', '/metodo/']) {
    await page.goto(u); expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), u).toBe(0);
    expect(await page.locator('main td, main .reglas li > span, main dd').evaluateAll((cs) => cs.filter((c) => c.scrollWidth > c.clientWidth + 1 && getComputedStyle(c).display !== 'inline').map((c) => c.textContent!.slice(0, 60))), u).toEqual([]);
  }
});

test('the methods are in the order of the course, and every one of the list is on the page', async ({ page }) => {
  await page.goto('/metodo/');
  const temas = (await page.locator('.toc__t').allInnerTexts()).map((t) => Number(/\d/.exec(t)![0]));
  expect(temas).toEqual([...temas].sort()); expect(new Set(temas).size).toBe(temas.length);
  const enlaces = await page.locator('.toc a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!.split('#')[1]));
  expect(enlaces.length).toBeGreaterThan(12); for (const id of enlaces) await expect(page.locator(`[id="${id}"]`)).toHaveCount(1);
  const y = await page.locator('main [id]').evaluateAll((es, ids) => ids.map((id) => es.find((e) => e.id === id)!.getBoundingClientRect().top), enlaces);
  expect(y).toEqual([...y].sort((a, b) => a - b));
});

test('every page starts at the left edge of the header', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 }); await page.goto('/');
  const x = async (s: string) => (await page.locator(s).first().boundingBox())!.x, borde = await x('.site-header__row a');
  for (const u of ['/juegos/', '/visuales/', '/ejercicios/', '/exam-prep/', '/examen/', '/repaso/', '/formulario/', '/metodo/', '/glosario/', '/progreso/', '/ejercicios/tema/4/', '/ejercicios/E4.3/']) { await page.goto(u); expect(Math.abs((await x('main h1')) - borde), u).toBeLessThanOrEqual(1); }
});

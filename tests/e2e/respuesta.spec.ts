// The answer pad of the exercises, the self-tests and the Gauss game, with mouse, keyboard and touch.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, devices, type Locator, type Page } from '@playwright/test';

const abre = async (page: Page, id: string) => {
  await page.goto(`/ejercicios/${id}/`); await page.locator('astro-island:not([ssr]) article.ejercicio').waitFor();
  const ej = page.locator('article.ejercicio'); await ej.getByRole('button', { name: 'Ya lo tengo en papel' }).click(); return ej;
};
const comprueba = (page: Page) => page.locator('article.ejercicio').getByRole('button', { name: 'Comprobar', exact: true }).click();
const ok = (page: Page) => expect(page.locator('.feedback')).toContainText('¡Correcto!');

test('formula: symbol buttons and the keyboard', async ({ page }) => {
  const ej = await abre(page, 'E4.2'), ed = ej.getByRole('textbox', { name: 'y′' });
  await comprueba(page); await expect(ej.locator('.feedback')).toHaveText('Falta algo por rellenar.'); await expect(ed).toBeFocused();
  await page.keyboard.type('3/'); await ej.getByRole('button', { name: 'Raíz cuadrada' }).click(); await page.keyboard.type('x');
  await page.keyboard.press('ArrowRight'); await page.keyboard.press('ArrowRight'); await page.keyboard.type('+8/x^3');
  await expect(ed.locator('.ed__fr')).toHaveCount(2);
  await page.keyboard.press('Enter'); await ok(page);
});
test('formula: a known mistake gets its own message', async ({ page }) => {
  const ej = await abre(page, 'E4.6'); await ej.getByRole('textbox', { name: 'a) y′' }).click(); await page.keyboard.type('5(x^2+1)^4'); await page.keyboard.press('Enter');
  await expect(ej.locator('.feedback')).toContainText('✕ Has derivado solo la función externa'); await expect(ej.locator('.parte__m')).toHaveCount(1); // b) is empty: no mark
});
test('formula: clicking moves the cursor, and deleting mends the formula', async ({ page }) => {
  const ej = await abre(page, 'E1.1'), ed = ej.getByRole('textbox', { name: 'Tu resultado' }); await ed.click(); await page.keyboard.type('x^2'); await page.keyboard.press('ArrowRight'); await page.keyboard.type('yy'); await page.keyboard.press('Backspace'); await page.keyboard.press('Enter'); await ok(page);
  await ed.locator('[data-i]').first().click({ position: { x: 1, y: 8 } }); await page.keyboard.type('9'); await expect(ed).toHaveText('9x2y'); await expect(ej.locator('.feedback')).toHaveText(''); // the verdict was about the old answer
});
test('interval: brackets and infinity are buttons', async ({ page }) => {
  const ej = await abre(page, 'E3.8'), a = ej.getByRole('group', { name: 'a)', exact: true }), b = ej.getByRole('group', { name: 'b)', exact: true });
  await a.getByRole('button', { name: 'Menos infinito' }).click(); await expect(a.getByLabel('Extremo derecho')).toBeFocused(); await page.keyboard.type('-3');
  await a.getByRole('button', { name: /Añadir tramo/ }).click(); await expect(a.getByLabel('Extremo izquierdo del tramo 2')).toBeFocused(); await page.keyboard.type('4');
  await a.getByRole('button', { name: 'Más infinito' }).last().click(); await page.keyboard.press('Enter');
  await expect(ej.locator('.feedback')).toHaveText('✓ Lo que has rellenado está bien. Te falta 1 línea.'); // a line at a time is fine, and the next one is ready to write
  await expect(b.getByLabel('Extremo izquierdo')).toBeFocused(); await page.keyboard.type('-1'); await b.getByLabel('Extremo derecho').fill('3'); await comprueba(page); await expect(ej.locator('.feedback')).toContainText('✕ Tienes bien 1 de 2.');
  await b.getByRole('button', { name: /^Izquierda: abierto/ }).click(); await comprueba(page); await ok(page);
});
test('the focus moves with the tap: a moment later it would leave a box that is being filled in', async ({ page }) => {
  // The click and the look at the focus are a single piece of work for the browser, so no frame fits in between.
  const tras = (b: Locator) => b.evaluate(async (x: HTMLElement) => { (document.activeElement as HTMLElement | null)?.blur(); x.click(); await null; return document.activeElement?.getAttribute('aria-label'); });
  const a = (await abre(page, 'E3.8')).getByRole('group', { name: 'a)', exact: true });
  expect(await tras(a.getByRole('button', { name: 'Menos infinito' }))).toBe('Extremo derecho'); await page.keyboard.type('-3');
  expect(await tras(a.getByRole('button', { name: /Añadir tramo/ }))).toBe('Extremo izquierdo del tramo 2');
  await page.goto('/exam-prep/3/#jugar-paso'); const d = page.getByRole('dialog'); await expect(d.locator('.cas__i').first()).toBeEditable();
  for (const c of await d.locator('.cas__i').all()) await c.fill('97');
  expect(await tras(d.getByRole('button', { name: 'Comprobar' }))).toMatch(/^Casilla 1 de/); await expect(d.locator('.ep-fb--ko')).toContainText('Pista');
});
test('while an answer is being corrected, the verdict on the old one goes away and never turns into a good one', async ({ page }) => {
  const fb = page.locator('.feedback'), marca = page.locator('.parte__m--ko');
  let ej = await abre(page, 'E3.9'), c = ej.locator('.parte input'); await c.fill('97'); await comprueba(page); await expect(fb).toHaveText(/^✕ No es correcto\./); await c.fill('6'); await expect(fb).toHaveText(''); await expect(marca).toHaveCount(0);
  ej = await abre(page, 'E3.8'); c = ej.locator('.parte input'); for (const k of [0, 1, 2, 3]) await c.nth(k).fill('97'); await comprueba(page); await expect(marca).toHaveCount(2);
  await c.nth(0).fill('5'); await expect(fb).toHaveClass(/is-bad/); await expect(fb).toContainText('✕ Revisa lo que tiene ✗.'); await expect(marca).toHaveCount(1); // the other line is still wrong
  await c.nth(2).fill('5'); await expect(fb).toHaveText('');
  ej = await abre(page, 'E4.3'); c = ej.locator('.parte input'); await c.nth(0).fill('10'); await c.nth(1).fill('-10'); await comprueba(page); await expect(fb).toContainText('✕ ¿Has usado f′(2) = 10');
  await c.nth(1).fill('15'); await expect(fb).toHaveClass(/is-bad/); await expect(fb).toContainText('✕ ¿Has usado f′(2) = 10'); // an explanation is worth reading while correcting
  await comprueba(page); await ok(page);
});
test('on a slow connection the verdict is about what is written when it arrives, and the writing goes on', async ({ page }) => {
  let llega = () => {}; const espera = new Promise<void>((r) => { llega = r; });
  await page.context().route(/\/assets\/check\.[^/]*\.js$/, async (r) => { await espera; await r.continue(); });
  const ej = await abre(page, 'E3.9'), c = ej.locator('.parte input'); await c.fill('97'); await comprueba(page); await c.fill('60'); llega();
  await ok(page); await expect(c).toBeFocused();
});
test('solutions, matrix and options', async ({ page }) => {
  let ej = await abre(page, 'E1.6'); await ej.getByLabel('x, casilla 1 de 2').pressSequentially('2'); await ej.getByLabel('x, casilla 2 de 2').pressSequentially('-1/3'); await comprueba(page); await ok(page); // in any order
  ej = await abre(page, 'P8.7'); for (const [k, v] of [['1, columna 1', '0,6'], ['1, columna 2', '-0,7'], ['2, columna 1', '-0,2'], ['2, columna 2', '2/5']]) await ej.getByLabel(`fila ${k}`).pressSequentially(v); await comprueba(page); await ok(page);
  ej = await abre(page, 'P8.5'); await ej.getByRole('radio', { name: 'Ninguna' }).check(); await comprueba(page); await ok(page);
});
test('a sign in the middle of a formula is a button, and infinity too', async ({ page }) => {
  let ej = await abre(page, 'E4.3'); await ej.getByLabel('y, casilla 1 de 2').pressSequentially('10'); await ej.getByRole('button', { name: /^Signo de y, casilla 2/ }).click(); await ej.getByLabel('y, casilla 2 de 2', { exact: true }).pressSequentially('15'); await comprueba(page); await ok(page);
  await ej.getByLabel('y, casilla 2 de 2', { exact: true }).fill('10'); await comprueba(page); await expect(ej.locator('.feedback')).toContainText('✕ ¿Has usado f′(2) = 10'); await expect(ej.locator('.cas--ko')).toHaveCount(1); await expect(ej.locator('.cas--ok')).toHaveCount(1);
  ej = await abre(page, 'E3.5'); await ej.getByRole('button', { name: 'Si x → 2+: más infinito' }).click(); await expect(ej.getByLabel('Si x → 2−', { exact: true })).toBeFocused(); await ej.getByRole('button', { name: 'Si x → 2−: menos infinito' }).click(); await page.keyboard.type('2'); await page.keyboard.press('Enter'); await ok(page);
});
test('self-test: answers are marked at the end and a new attempt starts empty', async ({ page }) => {
  await page.goto('/temas/4/'); const q = page.locator('.quiz'); await q.scrollIntoViewIfNeeded(); await expect(page.locator('astro-island[ssr]', { has: q })).toHaveCount(0);
  const de = (id: string) => q.locator('.quiz__q', { hasText: `Tema 4 · ${id}` }), e43 = de('E4.3'), e45 = de('E4.5'), e47 = de('E4.7');
  await e43.getByRole('textbox').first().fill('10'); await e43.getByRole('textbox').last().fill('-15'); await e45.getByRole('textbox').click(); await page.keyboard.type('7/(x+2)^2'); await e47.getByLabel('c′(30)').fill('16');
  await q.getByRole('button', { name: 'Corregir' }).click(); await expect(e43).toHaveClass(/is-ok/); await expect(e43.locator('.cas--ok')).toHaveCount(2); await expect(e45).toHaveClass(/is-ok/); await expect(e45.locator('.ed__c--ok')).toHaveCount(1);
  await expect(e47).toHaveClass(/is-ko/); await expect(e47).toContainText('✗ Sin terminar. Lo que has rellenado está bien. Te falta 1 línea.'); await expect(de('E4.1')).toContainText('Sin responder.'); await expect(q.locator('.quiz__big')).toHaveText('2/8');
  await q.getByRole('button', { name: 'Volver a intentarlo' }).click(); await expect(e45.getByRole('textbox')).toHaveText(''); await expect(e43.getByRole('textbox').first()).toHaveValue('');
});
test('Gauss: k is a box', async ({ page }) => {
  await page.goto('/juegos/gauss/'); const k = page.getByLabel('k', { exact: true }); await k.pressSequentially('2-'); await expect(k).toHaveValue('−2');
  await page.keyboard.press('Enter'); await expect(page.locator('.jg-lectura')).toContainText('Jugadas: 1');
});
test('accessibility of every kind of answer', async ({ page }) => {
  for (const id of ['E4.2', 'E3.8', 'E1.6', 'P8.1', 'P8.5', 'E5.6', 'E3.5', 'P7.4', 'E1.10']) { const ej = await abre(page, id); if (id === 'P7.4') { for (const i of await ej.locator('.cas__i').all()) await i.fill('2'); await ej.getByRole('radio').last().check(); await comprueba(page); await expect(ej.locator('.parte__m--ko')).toHaveCount(3); } const r = await new AxeBuilder({ page: page as never }).include('.ejercicio').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze(); expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`), id).toEqual([]); }
});

test.describe('on a phone', () => {
  const { defaultBrowserType: _, ...iphone } = devices['iPhone 13'];
  test.use(iphone);
  const teclas = async (page: Page, ...ks: string[]) => { for (const k of ks) await page.locator('.tec').getByRole('button', { name: k, exact: true }).tap(); };
  test('a primitive written with the keypad, and the verdict is not covered', async ({ page }) => {
    const ej = await abre(page, 'E6.7'); await expect(page.locator('.tec')).toHaveCount(0);
    await ej.getByRole('textbox', { name: 'Tu resultado' }).tap(); await expect(page.locator('.tec')).toBeVisible();
    await teclas(page, 'x', 'Al cuadrado', 'Fracción', '2', 'Cursor a la derecha', 'Más', '2', 'x', 'Más', 'Logaritmo neperiano', 'x', 'Más', '2', 'Cursor a la derecha', 'Más C', 'Comprobar');
    await ok(page); await expect(page.locator('.tec')).toHaveCount(0); await expect(ej.locator('.feedback')).toBeInViewport();
  });
  test('a number, with the phone keyboard closed', async ({ page }) => {
    const ej = await abre(page, 'E5.6'), i = ej.getByLabel('x', { exact: true }); await expect(i).toHaveAttribute('inputmode', 'none'); await i.tap(); await teclas(page, '1', '5', '0', 'Casilla siguiente', '1', '0', '1', 'Borrar', '0', 'Comprobar');
    await expect(ej.locator('.parte__m--ok')).toHaveCount(1); await expect(ej.getByLabel('Área máxima')).toBeFocused(); await teclas(page, '1', '5', '0', '0', '0', 'Comprobar'); await ok(page); await expect(page.locator('.tec')).toHaveCount(0);
  });
  test('a box tapped while the page is loading gets its keypad when it is ready', async ({ page, context }) => {
    let sigue = () => {}; const espera = new Promise<void>((r) => { sigue = r; }); await context.route('**/assets/Quiz*.js', async (r) => { await espera; await r.continue(); });
    await page.goto('/temas/4/'); const c = page.locator('.quiz__q .cas__i').first(); await c.scrollIntoViewIfNeeded(); await c.tap(); await expect(c).toBeFocused(); await expect(c).not.toBeEditable();
    sigue(); await teclas(page, '7'); await expect(c).toHaveValue('7');
  });
  test('the field stays above the keypad', async ({ page }) => {
    await page.goto('/temas/4/'); const c = page.locator('.quiz__q [data-pad]').nth(3); await c.scrollIntoViewIfNeeded(); await expect(page.locator('astro-island[ssr]', { has: page.locator('.quiz') })).toHaveCount(0); await c.tap();
    await expect.poll(async () => { const a = (await c.boundingBox())!, b = (await page.locator('.tec').boundingBox())!; return a.y + a.height <= b.y; }).toBe(true);
  });
});

import { test, expect } from '@playwright/test';

test('exam prep: a full game by keyboard, record saved, mistakes can be repeated', async ({ page }) => {
  await page.goto('/exam-prep/1/');
  const g = page.locator('[data-juego="ecuaciones"]');
  await g.scrollIntoViewIfNeeded();
  await page.waitForSelector('#ecuaciones astro-island:not([ssr])');
  await g.getByRole('button', { name: /^Jugar a/ }).click();
  let bien = 0;
  for (let k = 0; k < 8; k++) {
    await expect(g.locator('.ep-celda--ya')).toHaveCount(1);
    await page.keyboard.press('1');
    await expect(g.locator('.ep-op--ok')).toHaveCount(1);
    await expect(g.locator('.ep-fb__p li').first()).toBeVisible();
    if (await g.locator('.ep-fb--ok').count()) bien++;
    await expect(g.getByRole('button', { name: /Siguiente|Ver resultado/ })).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(g.locator('.ep-fin__n')).toHaveText(`${bien}/8`);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('mag:v1:examprep:juegos')!).ecuaciones)).toBe(bien);
  if (bien < 8) {
    await g.getByRole('button', { name: 'Repetir los fallos' }).click();
    await expect(g.locator('.ep-celda')).toHaveCount(8 - bien);
  }
});

test('exam prep: the diagnostic links missed questions to their blocks', async ({ page }) => {
  await page.goto('/exam-prep/1/');
  const g = page.locator('[data-juego="diagnostico"]');
  await page.waitForSelector('.diag astro-island:not([ssr])');
  await g.getByRole('button', { name: /^Jugar a/ }).click();
  for (let k = 0; k < 8; k++) { await g.locator('.ep-op').nth(k % 3).click(); await g.getByRole('button', { name: /Siguiente|Ver resultado/ }).click(); }
  const hrefs = await g.locator('.ep-fin__l a').evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  for (const h of hrefs) await expect(page.locator(h)).toHaveCount(1);
});

test('exam prep: every game of every tema starts and answers', async ({ page }) => {
  for (let t = 2; t <= 8; t++) {
    await page.goto(`/exam-prep/${t}/`);
    const n = await page.locator('.ep-juegos .ep-j').count();
    for (let i = 0; i < n; i++) {
      const g = page.locator('.ep-juegos .ep-j').nth(i);
      await g.scrollIntoViewIfNeeded();
      await expect(page.locator('.ep-juegos astro-island').nth(i)).not.toHaveAttribute('ssr', '');
      await g.getByRole('button', { name: /^Jugar a/ }).click();
      await g.locator('.ep-op').first().click();
      await expect(g.locator('.ep-op--ok')).toHaveCount(1);
    }
  }
});

test('exam prep: today is highlighted and finished days persist', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-29T10:00:00+01:00'));
  await page.goto('/exam-prep/');
  await expect(page.locator('[data-hoy]')).toContainText('T3: Límites y continuidad');
  await page.locator('[data-ok="2026-12-26"]').check();
  await page.reload();
  await expect(page.locator('[data-ok="2026-12-26"]')).toBeChecked();
});

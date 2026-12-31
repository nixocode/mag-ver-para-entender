// Exam prep in the browser. Math.random is replaced by the same seeded sequence here and in the page, so the test knows the right answers.
import AxeBuilder from '@axe-core/playwright';
import { test, expect, devices, type Locator, type Page } from '@playwright/test';
import { seeded } from '../../src/games/gen';
import { escritura, juegosEP, partida, seEscribe, type Escritura } from '../../src/games/examprep/gen';
import { valoresDe } from '../../src/games/examprep/huecos';
import { guiados } from '../../src/games/examprep/pasos';
import { mazo } from '../../src/games/examprep/tarjetas';
import { juegos } from '../../src/config/juegos';

const K = 'mag:v1:examprep:juegos';
// The whole page in one piece, so any game can be opened. One part at a time is tested in ruta.spec.ts.
test.beforeEach(({ page }) => page.addInitScript(() => localStorage.setItem('mag:v1:vista', 'todo')));
const azar = (page: Page, s: number) => page.evaluate((k) => { let x = k; Math.random = () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; }, s);
const rng = (s: number) => { let x = s; return () => { x = (x * 1103515245 + 12345) % 2147483648; return x / 2147483648; }; };
const juego = (page: Page, id: string) => page.locator(`[data-juego="${id}"]`);
const abre = async (page: Page, id: string, boton: RegExp, s = 0) => {
  const g = juego(page, id); await g.scrollIntoViewIfNeeded(); await expect(page.locator('astro-island[ssr]', { has: g })).toHaveCount(0);
  if (s) await azar(page, s);
  await g.getByRole('button', { name: boton }).first().click(); const d = g.getByRole('dialog'); await expect(d).toBeVisible(); return d;
};
const escrito = (v: number) => (Number.isFinite(v) ? String(Math.round(v * 1e6) / 1e6).replace('.', ',') : v > 0 ? '∞' : '-∞');
/** Fills the boxes one by one, in order, as someone would with the keyboard. */
const casillas = async (d: Locator, s: string) => { const c = d.locator('.cas__i:not([readonly])'); for (const [i, v] of valoresDe(s).entries()) { await c.nth(i).fill(''); await c.nth(i).pressSequentially(Number.isFinite(v) && !Number.isInteger(v) && /\//.test([...s.matchAll(/⟦±?([^⟧]*)⟧/g)][i][1]) ? [...s.matchAll(/⟦±?([^⟧]*)⟧/g)][i][1] : escrito(v)); } };
const intervalo = async (d: Locator, s: string) => {
  const ts = s.split(' ∪ '); for (let k = 1; k < ts.length; k++) await d.getByRole('button', { name: /Añadir tramo/ }).click();
  for (const [k, t] of ts.entries()) {
    const [a, b] = t.slice(1, -1).split(', '), c = d.locator('.itv__t').nth(k), i = c.locator('input');
    if (a.includes('∞')) await c.getByRole('button', { name: 'Menos infinito' }).click(); else await i.nth(0).pressSequentially(a);
    if (b.includes('∞')) await c.getByRole('button', { name: 'Más infinito' }).click(); else await i.nth(1).pressSequentially(b);
    if (t.startsWith('[')) await c.getByRole('button', { name: /^Izquierda/ }).click(); if (t.endsWith(']')) await c.getByRole('button', { name: /^Derecha/ }).click();
  }
};
const responde = (d: Locator, e: Escritura) => (e.t === 'huecos' ? casillas(d, e.s) : intervalo(d, e.s));
const record = (page: Page, k: string) => page.evaluate(([a, b]) => JSON.parse(localStorage.getItem(a) ?? '{}')[b], [K, k]);

test('choosing: a full game by keyboard, record saved, mistakes can be repeated', async ({ page }) => {
  await page.goto('/exam-prep/1/');
  const d = await abre(page, 'ecuaciones', /^Elegir/);
  let bien = 0;
  for (let k = 0; k < 8; k++) {
    await expect(d.locator('.ep-celda--ya')).toHaveCount(1);
    await page.keyboard.press('1');
    await expect(d.locator('.ep-op--ok')).toHaveCount(1);
    await expect(d.locator('.ep-fb__p li').first()).toBeVisible();
    if (await d.locator('.ep-fb--ok').count()) bien++;
    await expect(d.getByRole('button', { name: /Siguiente|Ver resultado/ })).toBeFocused();
    await page.keyboard.press('Enter');
  }
  await expect(d.locator('.ep-fin__n')).toHaveText(`${bien}/8`);
  expect(await record(page, 'ecuaciones')).toBe(bien);
  if (bien < 8) { await d.getByRole('button', { name: 'Repetir los fallos' }).click(); await expect(d.locator('.ep-celda')).toHaveCount(8 - bien); }
  await page.keyboard.press('Escape');
  await expect(d).toBeHidden();
  await expect(juego(page, 'ecuaciones').getByRole('button', { name: /^Elegir/ })).toContainText(`${bien}/8`);
});

test('writing: eight right answers score 8 and tick the block in the list', async ({ page }) => {
  await page.goto('/exam-prep/1/');
  const rs = partida('ecuaciones', rng(41), true), d = await abre(page, 'ecuaciones', /^Escribir/, 41);
  for (const [k, r] of rs.entries()) {
    await responde(d, escritura(r)!);
    await page.keyboard.press('Enter');
    await expect(d.locator('.ep-fb--ok'), `question ${k + 1}: ${r.q.enunciado} = ${r.q.opciones[r.q.ok]}`).toBeVisible();
    await page.keyboard.press('Enter');
  }
  await expect(d.locator('.ep-fin__n')).toHaveText('8/8');
  expect(await record(page, 'ecuaciones:e')).toBe(8);
  await d.getByRole('button', { name: 'Salir' }).click();
  await expect(page.locator('[data-riel] [data-paso="ecuaciones"]')).toHaveAttribute('data-hecho', '');
  await expect(page.locator('[data-riel]')).toContainText('1 de 18 juegos dominados');
});

test('writing: the first question of every game accepts its right answer and rejects a wrong one', async ({ page }) => {
  test.setTimeout(120_000);
  for (let t = 1; t <= 8; t++) {
    await page.goto(`/exam-prep/${t}/`);
    for (const j of juegosEP.filter((x) => x.tema === t && seEscribe(x.id))) for (const s of [5, 23]) {
      const e = escritura(partida(j.id, rng(s), true)[0])!, d = await abre(page, j.id, /^Escribir/, s), at = `${j.id}: ${e.s}`;
      await responde(d, e);
      if (s === 23) { const c = d.locator('.cas__i:not([readonly])').first(); await c.fill('97'); }
      await d.getByRole('button', { name: 'Comprobar' }).click();
      await expect(d.locator(s === 5 ? '.ep-fb--ok' : '.ep-fb--ko'), at).toBeVisible();
      await expect(d.locator('body, .ep-fb')).not.toContainText(/NaN|undefined|⟦/);
      await d.getByRole('button', { name: 'Salir' }).click();
    }
  }
});

test('step by step: every exercise can be finished, with a hint after the first miss', async ({ page }) => {
  test.setTimeout(150_000);
  for (let t = 1; t <= 8; t++) {
    await page.goto(`/exam-prep/${t}/`);
    for (const g of guiados.filter((x) => x.tema === t)) {
      const x = g.gen(rng(11)), d = await abre(page, 'paso', new RegExp(`^${g.titulo.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`), 11);
      for (const [k, p] of x.pasos.entries()) {
        const at = `${g.id}, step ${k + 1}`;
        if (k === 0) { // miss once: the hint appears and the step can still be answered
          if ('linea' in p) { for (const c of await d.locator('.cas__i:not([readonly])').all()) await c.fill('97'); await d.getByRole('button', { name: 'Comprobar' }).click(); } else await d.locator('.ep-op').nth((p.ok + 1) % p.opciones.length).click();
          await expect(d.locator('.ep-fb--ko'), at).toContainText('Pista');
        }
        if ('linea' in p) { await casillas(d, p.linea); await expect(d.locator('.cas--ko'), `${at}: a corrected box is not red`).toHaveCount(0); await d.getByRole('button', { name: 'Comprobar' }).click(); } else await d.locator('.ep-pasos__ya .ep-op').nth(p.ok).click();
        await expect(d.locator('.ep-pasos__ya .ep-fb--ok'), at).toBeVisible();
        await d.getByRole('button', { name: /Siguiente paso|Ver resultado/ }).click();
      }
      await expect(d.locator('.ep-fin__n'), g.id).toHaveText(`${x.pasos.length - 1}/${x.pasos.length}`);
      expect(await record(page, `paso:${g.id}`)).toBe(Math.round((100 * (x.pasos.length - 1)) / x.pasos.length));
      await d.getByRole('button', { name: 'Salir' }).click();
    }
  }
});

test('find the mistake, order the steps and pairs, in every tema', async ({ page }) => {
  test.setTimeout(120_000);
  for (let t = 1; t <= 8; t++) {
    await page.goto(`/exam-prep/${t}/`);
    let d = await abre(page, 'error', /^Jugar/), bien = 0;
    for (let k = 0; k < 5; k++) { await d.locator('.ep-linea').nth(1).click(); await expect(d.locator('.ep-linea.ep-op--ko')).toHaveCount(1); if (await d.locator('.ep-fb--ok').count()) bien++; await d.getByRole('button', { name: /Siguiente|Ver resultado/ }).click(); }
    await expect(d.locator('.ep-fin__n')).toHaveText(`${bien}/5`); expect(await record(page, `error:${t}`)).toBe(bien);
    await d.getByRole('button', { name: 'Salir' }).click();

    d = await abre(page, 'orden', /^Jugar/);
    for (let k = 0; k < 3; k++) {
      for (let g = 0; g < 40 && !(await d.locator('.ep-fb').count()); g++) await d.locator('.ep-lineas .ep-linea').nth(g % (await d.locator('.ep-lineas .ep-linea').count())).click();
      await d.getByRole('button', { name: /Siguiente|Ver resultado/ }).click();
    }
    await expect(d.locator('.ep-fin__n')).toHaveText(/^\d\/3$/);
    await d.getByRole('button', { name: 'Salir' }).click();

    d = await abre(page, 'parejas', /^Jugar/);
    for (let k = 0; k < 2; k++) {
      const [a, b] = [0, 1].map((c) => d.locator('.ep-par__c').nth(c).locator('.ep-par__b'));
      for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { if (await a.nth(i).getAttribute('aria-disabled')) break; if (await b.nth(j).getAttribute('aria-disabled')) continue; await a.nth(i).click(); await b.nth(j).click(); }
      await expect(d.locator('.ep-par .ep-op--ok')).toHaveCount(10);
      await d.getByRole('button', { name: /Otro tablero|Ver resultado/ }).click();
    }
    await expect(d.locator('.ep-fin__n')).toHaveText(/^\d+\/10$/);
    await d.getByRole('button', { name: 'Salir' }).click();
  }
});

test('right or wrong: the clock ends the game and saves the score; without it there are ten questions', async ({ page }) => {
  await page.clock.install();
  await page.goto('/exam-prep/3/');
  let d = await abre(page, 'crono', /^60 segundos/);
  await page.clock.runFor(5_000); await expect(d.getByRole('timer')).toHaveText('60 s'); // it waits for the first answer
  for (let k = 0; k < 6; k++) await d.getByRole('button', { name: k % 2 ? /Bien/ : /Mal/ }).click();
  await expect(d.locator('.ep-ult')).toBeVisible();
  await page.clock.runFor(61_000);
  await expect(d.locator('.ep-fin')).toContainText('en 60 segundos');
  expect(await record(page, 'crono:3')).toBe(Number(await d.locator('.ep-fin__n').innerText()));
  await d.getByRole('button', { name: 'Salir' }).click();
  d = await abre(page, 'crono', /^Sin reloj/);
  for (let k = 0; k < 10; k++) { await d.getByRole('button', { name: /Bien/ }).click(); await d.getByRole('button', { name: /Siguiente|Ver resultado/ }).click(); }
  await expect(d.locator('.ep-fin__n')).toHaveText(/^\d+\/10$/);
});

test('formula cards: the ones not known come back until they are', async ({ page }) => {
  await page.goto('/exam-prep/7/');
  const d = await abre(page, 'cartas', /^Jugar/), n = mazo(7).length;
  for (let k = 0; k < n + 2; k++) { await d.getByRole('button', { name: 'Girar' }).click(); await d.getByRole('button', { name: k < 2 ? 'Otra vez' : 'La sé' }).click(); }
  await expect(d.locator('.ep-fin__n')).toHaveText(`${n - 2}/${n}`);
  await expect(d.locator('.ep-fin__l li')).toHaveCount(2);
});

test('the diagnostic links missed questions to their blocks', async ({ page }) => {
  await page.goto('/exam-prep/1/');
  const d = await abre(page, 'diagnostico', /^Elegir/);
  for (let k = 0; k < 8; k++) { await d.locator('.ep-op').nth(k % 3).click(); await d.getByRole('button', { name: /Siguiente|Ver resultado/ }).click(); }
  const as = d.locator('.ep-fin__l a'), hrefs = await as.evaluateAll((x) => x.map((a) => a.getAttribute('href')!));
  expect(hrefs.length).toBeGreaterThan(0);
  for (const h of hrefs) await expect(page.locator(h)).toHaveCount(1);
  await as.first().click();
  await expect(d).toBeHidden(); // the window closes so the block can be read
});

test('the first page: today, finished days, mixed games and the weakest temas', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-29T10:00:00+01:00'));
  await page.goto('/exam-prep/');
  await expect(page.locator('[data-hoy]')).toContainText('T3: Límites y continuidad');
  await expect(page.locator('#flojos')).toBeHidden();
  await page.locator('[data-ok="2026-12-26"]').check();
  await page.evaluate(([k]) => localStorage.setItem(k, JSON.stringify({ 'dominio:e': 8, 'paso:parabola': 100, ecuaciones: 3 })), [K]);
  await page.reload();
  await expect(page.locator('[data-ok="2026-12-26"]')).toBeChecked();
  await expect(page.locator('.temas > li').nth(1).locator('[data-cuenta]')).toHaveText(/^2 de/);
  await expect(page.locator('.temas > li').nth(0).locator('[data-cuenta]')).toHaveText(/^0 de/);
  await expect(page.locator('#flojos li')).toHaveCount(3);
  for (const id of ['mezcla', 'error-mezcla', 'orden-mezcla', 'parejas-mezcla', 'crono-mezcla', 'cartas-mezcla']) { const d = await abre(page, id, /^(Elegir|Jugar|60 segundos)/); await expect(d.locator('.ep-d__c')).toContainText(/\S/); await d.getByRole('button', { name: 'Salir' }).click(); }
  const a = page.locator('#flojos a').first(), h = await a.getAttribute('href'); await a.click(); await expect(page.locator(`[id="${h!.split('#')[1]}"]`)).toHaveCount(1);
});

test('a link can open a game directly', async ({ page }) => {
  await page.goto('/exam-prep/4/#jugar-reglas');
  await expect(juego(page, 'reglas').getByRole('dialog')).toBeVisible();
});

test('the games page lists every game, a card opens its game, and its best score shows on the card', async ({ page, request }) => {
  await page.goto('/juegos/');
  const cartas = page.locator('.jc > a'), hs = await cartas.evaluateAll((as) => as.map((a) => a.getAttribute('href')!));
  expect(hs.length).toBe(juegosEP.length + juegos.flatMap((j) => j.temas).length + 8 * 6 + 6);
  const paginas = new Map<string, string>();
  for (const h of hs) { const [p, id] = h.split('#'); if (!paginas.has(p)) paginas.set(p, await (await request.get(p)).text()); if (id) expect(paginas.get(p)!.includes(`id="${id}"`), h).toBe(true); }
  await expect(page.locator('.jc__f:empty, .jc > a > span:first-child:empty')).toHaveCount(0); // every card has its example, its drawing or its icon
  const carta = (tema: string, t: string) => page.locator(tema).getByRole('link', { name: new RegExp(`^${t}`) });

  await page.evaluate(([k]) => localStorage.setItem(k, JSON.stringify({ potencia: 8, 'reglas:e': 5, 'paso:marginal': 100, 'crono:4': 3 })), [K]);
  await page.reload();
  await expect(carta('#tema-4', 'Regla de la potencia')).toHaveAccessibleName(/Dominado/);
  await expect(carta('#tema-4', 'Producto, cociente y cadena')).toContainText('5/8');
  await expect(carta('#tema-4', '¿Bien o mal?')).toContainText('3 pts');
  await expect(carta('#tema-4', 'Recta tangente').locator('[data-marca]')).toBeEmpty();

  // It opens in the first way of playing that is not mastered: writing, because choosing is
  await carta('#tema-4', 'Regla de la potencia').click();
  await expect(juego(page, 'potencia').getByRole('dialog').locator('.cas__i').first()).toBeVisible();
  await page.keyboard.press('Escape');
  await page.goBack();
  await expect(page).toHaveURL(/\/juegos\/$/);
  await carta('#mezcla', 'Caza el error').click();
  await expect(juego(page, 'error-mezcla').getByRole('dialog').locator('.ep-linea').first()).toBeVisible();
});

test('at the end of a game the next step is offered: writing after choosing, and the next exercise', async ({ page }) => {
  await page.goto('/exam-prep/4/');
  let d = await abre(page, 'potencia', /^Elegir/);
  for (let k = 0; k < 8; k++) { await page.keyboard.press('1'); await page.keyboard.press('Enter'); }
  await d.getByRole('button', { name: 'Ahora, escribiendo' }).click();
  await expect(d.locator('.cas__i').first()).toBeFocused();
  await page.keyboard.press('Escape');

  const [a, b] = guiados.filter((x) => x.tema === 4), x = a.gen(rng(11));
  d = await abre(page, 'paso', new RegExp(`^${a.titulo}`), 11);
  for (const p of x.pasos) { if ('linea' in p) { await casillas(d, p.linea); await d.getByRole('button', { name: 'Comprobar' }).click(); } else await d.locator('.ep-pasos__ya .ep-op').nth(p.ok).click(); await d.getByRole('button', { name: /Siguiente paso|Ver resultado/ }).click(); }
  await expect(d.getByRole('button', { name: `Siguiente: ${b.titulo}` })).toHaveClass(/btn--primary/);
  await d.getByRole('button', { name: `Siguiente: ${b.titulo}` }).click();
  await expect(d.getByRole('heading', { level: 2 })).toHaveText(b.titulo);
  await expect(d.locator('.ep-celda--ok')).toHaveCount(0);
});

test.describe('on a phone', () => {
  const { defaultBrowserType: _, ...iphone } = devices['iPhone 13'];
  test.use(iphone);
  test('answers are written with the keypad on the screen', async ({ page }) => {
    await page.goto('/exam-prep/4/');
    const e = escritura(partida('reglas', rng(8), true)[0])!, d = await abre(page, 'reglas', /^Escribir/, 8), tec = d.locator('.tec');
    await expect(d.locator('.cas__i').first()).toHaveAttribute('inputmode', 'none'); // the phone keyboard stays closed
    const vs = [...(e.s as string).matchAll(/⟦±?([^⟧]*)⟧/g)].map((m) => m[1]);
    for (const [i, v] of vs.entries()) { for (const c of v) await tec.getByRole('button', { name: { '−': 'Menos', '/': 'Entre', ',': 'Coma' }[c] ?? c, exact: true }).tap(); if (i < vs.length - 1) await tec.getByRole('button', { name: 'Casilla siguiente' }).tap(); }
    await tec.getByRole('button', { name: 'Comprobar' }).tap();
    await expect(d.locator('.ep-fb--ok'), e.s).toBeVisible();
    const b = (await d.getByRole('button', { name: /Siguiente/ }).boundingBox())!; expect(b.y + b.height).toBeLessThanOrEqual(page.viewportSize()!.height);
  });
  test('no game is wider than the screen', async ({ page }) => {
    for (const t of [2, 5, 6, 8]) {
      await page.goto(`/exam-prep/${t}/`);
      const ids = [...juegosEP.filter((x) => x.tema === t).map((x) => [x.id, /^Elegir/] as const), ['paso', /./], ['error', /^Jugar/], ['orden', /^Jugar/], ['parejas', /^Jugar/], ['crono', /^60/], ['cartas', /^Jugar/]] as const;
      for (const [id, b] of ids) { const d = await abre(page, id, b as RegExp); expect(await d.locator('.ep-d__c').evaluate((x) => x.scrollWidth - x.clientWidth), `${t} ${id}`).toBeLessThanOrEqual(1); await d.getByRole('button', { name: 'Salir' }).tap(); }
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    }
  });
});

for (const esquema of ['light', 'dark'] as const) test(`accessibility of the game windows, ${esquema}`, async ({ page }) => {
  await page.emulateMedia({ colorScheme: esquema, reducedMotion: 'reduce' });
  await page.goto('/exam-prep/2/');
  const mira = async (nombre: string) => { const r = await new AxeBuilder({ page: page as never }).include('dialog[open]').withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze(); expect(r.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.html).join(' | ')}`), nombre).toEqual([]); };
  for (const [id, b] of [['cortes', /^Elegir/], ['cortes', /^Escribir/], ['dominio', /^Escribir/], ['paso', /^Función inversa/], ['error', /^Jugar/], ['orden', /^Jugar/], ['parejas', /^Jugar/], ['crono', /^Sin/], ['cartas', /^Jugar/]] as const) {
    const d = await abre(page, id, b); await mira(`${id} ${b}`);
    if (b.source === '^Elegir') { await d.locator('.ep-op').first().click(); await mira(`${id} answered`); }
    if (id === 'error') { await d.locator('.ep-linea').first().click(); await mira('error answered'); }
    await d.getByRole('button', { name: 'Salir' }).click();
  }
});

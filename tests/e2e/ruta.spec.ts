// Finding your way: the course map, the tema line, the lessons in steps, the menu and the progress on all of them.
import { test, expect, type Page } from '@playwright/test';

const LECCION = '/temas/4/derivada-y-reglas/';
const PASOS = ['bloque-1', 'bloque-2', 'bloque-3', 'practica', 'errores', 'sintesis']; // its steps: De la secante a la tangente, Reglas 1 a 4, Recta tangente…
const visibles = (page: Page) => page.locator('.paso').evaluateAll((ps) => ps.filter((p) => (p as HTMLElement).offsetHeight > 0).map((p) => p.id));
// With JavaScript off the page cannot run code, so ask step by step.
const visibles2 = async (p: Page) => { const n = await p.locator('.paso').count(), v: number[] = []; for (let i = 0; i < n; i++) if (await p.locator('.paso').nth(i).isVisible()) v.push(i); return v; };
const guardado = (page: Page, k: string) => page.evaluate((x) => JSON.parse(localStorage.getItem(x) ?? 'null'), k);
const guardar = (page: Page, o: Record<string, unknown>) => page.addInitScript((x) => { if (sessionStorage.getItem('puesto')) return; sessionStorage.setItem('puesto', '1'); for (const [k, v] of Object.entries(x)) localStorage.setItem(k, JSON.stringify(v)); }, o);
const movil = { width: 390, height: 844 };

test.describe('lesson in steps', () => {
  test('one step at a time: next, back button, list and ticks', async ({ page }) => {
    await page.goto(LECCION);
    expect(await visibles(page)).toEqual(['bloque-1']);
    const lista = page.getByRole('navigation', { name: 'Pasos de la sesión' });
    await expect(lista.locator('[aria-current="step"]')).toContainText('De la secante a la tangente');
    await page.locator('#bloque-1 .paso__sig').click();
    expect(await visibles(page)).toEqual(['bloque-2']);
    await expect(page).toHaveURL(/#bloque-2$/);
    await expect(page.locator('#bloque-2 h2').first()).toBeFocused();
    await expect(page.locator('#bloque-2 h2').first()).toBeInViewport();
    await expect(lista.locator('[data-paso="bloque-1"]')).toHaveAttribute('data-hecho', '');
    await expect(lista).toContainText('1 de 6 pasos hechos');
    await lista.getByRole('link', { name: /Errores frecuentes/ }).click();
    expect(await visibles(page)).toEqual(['errores']);
    await page.goBack();
    expect(await visibles(page)).toEqual(['bloque-2']);
    await page.goBack();
    expect(await visibles(page)).toEqual(['bloque-1']);
    await page.goForward();
    expect(await visibles(page)).toEqual(['bloque-2']);
    await page.reload();
    expect(await visibles(page)).toEqual(['bloque-2']);
    expect((await guardado(page, 'mag:v1:lecciones'))['4/derivada-y-reglas'].h).toEqual(['bloque-1']);
    expect(await guardado(page, 'mag:v1:ultimo')).toMatchObject({ clave: 's:4/derivada-y-reglas', href: `${LECCION}#bloque-2`, paso: 'Paso 2 de 6' });
  });

  test('a link to a graph, an example, an exercise or the extra block opens its step', async ({ page }) => {
    for (const [url, paso, id] of [[`${LECCION}#viz-secante-tangente`, 'bloque-1', 'viz-secante-tangente'], [`${LECCION}#ejemplo-2`, 'bloque-2', 'ejemplo-2'], ['/temas/5/segunda-derivada-optimizacion/#ejercicios', 'ejercicios', 'ejercicios'], [`${LECCION}#mas`, 'sintesis', 'mas']]) {
      await page.goto('about:blank');
      await page.goto(url);
      expect(await visibles(page), url).toEqual([paso]);
      await expect(page.locator(`#${id}`), url).toBeInViewport();
    }
    await expect(page.locator('#mas')).toHaveAttribute('open', '');
  });

  test('the last step leads to the next stop of the course', async ({ page }) => {
    await page.goto(`${LECCION}#sintesis`);
    await page.locator('#sintesis .paso__sig').click();
    await expect(page).toHaveURL(/\/temas\/4\/razon-de-cambio-producto-cociente\/$/);
    expect((await guardado(page, 'mag:v1:lecciones'))['4/derivada-y-reglas'].h).toEqual(['sintesis']);
    await page.goto('/temas/4/regla-de-la-cadena/#sintesis');
    await expect(page.locator('#sintesis .paso__sig')).toHaveAttribute('href', '/visuales/4/');
  });

  test('the whole session on one page, and the choice is remembered', async ({ page }) => {
    await page.goto(LECCION);
    await page.getByRole('button', { name: 'Ver todo en una página' }).click();
    expect(await visibles(page)).toEqual(PASOS);
    await page.goto('/temas/4/regla-de-la-cadena/');
    expect((await visibles(page)).length).toBeGreaterThan(4);
    await page.locator('#errores').evaluate((e) => e.scrollIntoView());
    await expect(page.locator('[data-riel] [aria-current="step"]')).toContainText('Errores frecuentes');
    await page.getByRole('button', { name: 'Ver paso a paso' }).click();
    expect(await visibles(page)).toEqual(['errores']);
  });

  test('the whole session can be marked as done, and unmarked', async ({ page }) => {
    await page.goto(LECCION);
    await page.getByRole('button', { name: 'Marcar la sesión como hecha' }).click();
    await expect(page.locator('.tira [aria-current="page"]')).toContainText('hecho');
    await expect(page.locator('[data-riel]')).toContainText('6 de 6 pasos hechos');
    await page.getByRole('button', { name: 'Quitar la marca de hecha' }).click();
    await expect(page.locator('.tira [aria-current="page"]')).toContainText('sin empezar');
  });

  test('phone: the bar says which step this is and opens the list', async ({ page }) => {
    await page.setViewportSize(movil);
    await page.goto(LECCION);
    const barra = page.locator('.riel__barra');
    await expect(barra).toContainText('Paso 1 de 6');
    await expect(page.locator('.riel__panel')).toBeHidden();
    await page.evaluate(() => window.scrollTo(0, 1200));
    await expect(barra).toBeInViewport();
    await barra.click();
    await expect(page.locator('.riel__panel')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('.riel__panel')).toBeHidden();
    await barra.click();
    await page.locator('.riel__panel').getByRole('link', { name: /Resumen/ }).click();
    await expect(page.locator('.riel__panel')).toBeHidden();
    await expect(barra).toContainText('Paso 6 de 6');
    expect(await visibles(page)).toEqual(['sintesis']);
    // The bar covers nothing: the title of the step starts below it.
    const [b, h] = await Promise.all([barra.boundingBox(), page.locator('#sintesis h2').first().boundingBox()]);
    expect(h!.y).toBeGreaterThanOrEqual(b!.y + b!.height);
  });

  test('without JavaScript, and on paper, every step is there', async ({ browser, page }) => {
    const ctx = await browser.newContext({ javaScriptEnabled: false });
    const p = await ctx.newPage();
    await p.goto(LECCION);
    expect((await visibles2(p)).length).toBe(PASOS.length);
    await expect(p.getByRole('navigation', { name: 'Pasos de la sesión' }).getByRole('link', { name: /Reglas 1 a 4/ })).toBeVisible();
    await ctx.close();
    await page.goto(LECCION);
    await page.emulateMedia({ media: 'print' });
    expect(await visibles(page)).toEqual(PASOS);
  });
});

test.describe('Exam prep of a tema in parts', () => {
  const lista = (page: Page) => page.getByRole('navigation', { name: 'Partes de Exam prep' });

  test('one part at a time, remembered on the home page, and the last one leads to the next stop', async ({ page }) => {
    await page.goto('/exam-prep/4/');
    expect(await visibles(page)).toEqual(['tipos']);
    await expect(page.locator('#tipos [data-juego]')).toHaveCount(4);
    await page.locator('#tipos .paso__sig').click();
    await expect(page).toHaveURL(/#todo$/);
    expect(await visibles(page)).toEqual(['todo']);
    expect(await guardado(page, 'mag:v1:ultimo')).toMatchObject({ clave: 'x:4', href: '/exam-prep/4/#todo', paso: 'Parte 2 de 4' });
    await lista(page).getByRole('link', { name: /Fórmulas de memoria/ }).click();
    await expect(page.locator('#h-form .paso__sig')).toHaveAttribute('href', '/temas/5/extremos-concavidad/');
    await page.goBack();
    expect(await visibles(page)).toEqual(['todo']);
    await page.goto('/');
    await expect(page.locator('[data-sigue]')).toContainText('Tema 4 · Parte 2 de 4');
    await page.locator('[data-sigue]').click();
    await expect(page).toHaveURL(/\/exam-prep\/4\/#todo$/);
    await page.goto('/exam-prep/8/#h-form');
    await expect(page.locator('#h-form .paso__sig')).toHaveAttribute('href', '/examen/1/');
  });

  test('a link to a game opens its part, and the diagnostic leads to the block that was missed', async ({ page }) => {
    for (const [url, parte, id] of [['/exam-prep/4/#tangente', 'tipos', 'tangente'], ['/exam-prep/1/#factorizar', 'factorizar', 'factorizar']]) {
      await page.goto('about:blank');
      await page.goto(url);
      expect(await visibles(page), url).toEqual([parte]);
      await expect(page.locator(`#${id}`), url).toBeInViewport();
    }
    await page.goto('about:blank');
    await page.goto('/exam-prep/6/#jugar-parejas');
    expect(await visibles(page)).toEqual(['todo']);
    await page.getByRole('dialog').getByRole('button', { name: 'Salir' }).click();
    await expect(page).toHaveURL(/\/exam-prep\/6\/$/);
    expect(await visibles(page)).toEqual(['todo']);

    await page.goto('/exam-prep/1/');
    expect(await visibles(page)).toEqual(['signos']);
    await page.locator('[data-juego="diagnostico"]').getByRole('button', { name: /^Elegir/ }).click();
    const d = page.getByRole('dialog');
    for (let k = 0; k < 8; k++) { await d.locator('.ep-op').nth(k % 3).click(); await d.getByRole('button', { name: /Siguiente|Ver resultado/ }).click(); }
    const a = d.locator('.ep-fin__l a').last(), id = (await a.getAttribute('href'))!.slice(1);
    await a.click();
    await expect(d).toBeHidden();
    await expect(page.locator(`#${id}`)).toBeVisible();
    expect(await visibles(page)).toEqual([id]);
  });

  test('the list, the line of the tema, the map and the progress page count the same games', async ({ page }) => {
    await guardar(page, { 'mag:v1:examprep:juegos': { 'signos:e': 8, fracciones: 6, 'paso:cuadratica': 80, 'paso:sumatoria': 60, 'orden:1': 3, 'mezcla:e': 7 } });
    await page.goto('/exam-prep/1/');
    await expect(lista(page)).toContainText('3 de 18 juegos dominados');
    await expect(lista(page).locator('[data-paso][data-hecho]')).toHaveCount(1);
    await expect(lista(page).locator('[data-paso="signos"]')).toHaveAttribute('data-hecho', '');
    await expect(lista(page).locator('[data-paso="todo"] [data-ok]')).toHaveCount(2);
    await expect(page.locator('.tira [data-parada="x:1"]')).toContainText('3 de 18 juegos');
    await page.goto('/');
    await expect(page.locator('[data-mapa] [data-parada="x:1"]')).toContainText('3/18');
    await expect(page.locator('[data-mapa] [data-parada="x:mezcla"]')).toContainText('1/6');
    await page.goto('/progreso/');
    await expect(page.locator('[data-total="examprep"]')).toHaveText('3');
    await page.goto('/exam-prep/');
    await expect(page.locator('.temas > li').first()).toContainText('3 de 18 dominados');
  });

  test('every tema has one name in the whole site', async ({ page }) => {
    const nombres = ['Números reales', 'Funciones y gráficas', 'Límites y continuidad', 'Diferenciación', 'Aplicaciones de la derivada', 'Cálculo integral', 'Funciones de varias variables', 'Sistemas matriciales'];
    await page.goto('/exam-prep/');
    await expect(page.locator('.temas > li a')).toHaveText(nombres.map((n) => new RegExp(`${n}$`)));
    await page.goto('/juegos/');
    await expect(page.locator('.jg-temas h2')).toHaveText([...nombres.map((n) => new RegExp(`${n}$`)), 'Todos los temas mezclados']);
  });
});

test.describe('course map', () => {
  test.beforeEach(async ({ page }) => { await page.clock.setFixedTime(new Date('2026-12-30T17:00:00Z')); });

  test('first visit: starts at the first session, with the day of the plan and the days left', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('[data-sigue]')).toContainText('Empieza por aquí');
    await expect(page.locator('[data-sigue]')).toHaveAttribute('href', '/temas/1/repaso-algebra/');
    await expect(page.locator('[data-dia]:visible')).toContainText('Todas las reglas de derivación');
    await expect(page.locator('[data-examen]:visible')).toContainText('21 días para el examen');
    await expect(page.locator('[data-tema="4"]')).toContainText('Hoy');
    await expect(page.locator('[data-mapa] [data-linea] h3 a')).toHaveText([/Números reales/, /Funciones y gráficas/, /Límites y continuidad/, /Diferenciación/, /Aplicaciones de la derivada/, /Cálculo integral/, /Funciones de varias variables/, /Sistemas matriciales/, 'Examen final']);
  });

  test('shows the progress and opens a session where it was left', async ({ page }) => {
    const parada = (c: string) => page.locator(`[data-mapa] [data-parada="${c}"]`);
    await page.goto('/');
    await page.evaluate(([entera, href]) => {
      const poner = (k: string, v: unknown) => localStorage.setItem(k, JSON.stringify(v));
      poner('mag:v1:lecciones', { '4/derivada-y-reglas': { h: ['bloque-1'], ts: 1 }, '1/repaso-algebra': { h: entera!.split(' '), ts: 1 } });
      poner('mag:v1:ultimo', { clave: 's:4/derivada-y-reglas', href, paso: 'Paso 2 de 6', ts: 1 });
      poner('mag:v1:retos', ['V4.1']);
    }, [await parada('s:1/repaso-algebra').getAttribute('data-partes'), `${LECCION}#bloque-2`]);
    await page.reload();
    await expect(parada('s:1/repaso-algebra')).toHaveAttribute('data-estado', 'hecha');
    await expect(parada('s:4/derivada-y-reglas')).toHaveAttribute('data-estado', 'media');
    await expect(parada('s:4/derivada-y-reglas').getByRole('link')).toHaveAttribute('href', `${LECCION}#bloque-2`);
    await expect(parada('v:4')).toContainText('1/3');
    await expect(page.locator('[data-sigue]')).toContainText('Sigue donde lo dejaste');
    await expect(page.locator('[data-sigue]')).toContainText('Tema 4 · Sesión 1 · Paso 2 de 6');
    await page.locator('[data-sigue]').click();
    await expect(page).toHaveURL(new RegExp(`${LECCION}#bloque-2$`));
    expect(await visibles(page)).toEqual(['bloque-2']);
  });

  test('sessions already known can be marked from the map', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Marcar lo que ya sé' }).click();
    const s = page.locator('[data-parada="s:2/funciones"]').getByRole('button');
    await expect(s).toHaveAttribute('aria-pressed', 'false');
    await s.click();
    await expect(s).toHaveAttribute('aria-pressed', 'true');
    await page.getByRole('button', { name: 'Listo' }).click();
    await expect(page.locator('[data-parada="s:2/funciones"]')).toHaveAttribute('data-estado', 'hecha');
    await expect(page.locator('[data-parada="s:2/funciones"]').getByRole('link')).toBeVisible();
    await expect(page.locator('[data-sigue]')).toContainText('Siguiente parada');
  });

  test('phone: each tema says what comes next', async ({ page }) => {
    await page.setViewportSize(movil);
    await guardar(page, { 'mag:v1:lecciones': { '4/derivada-y-reglas': { h: PASOS, ts: 1 } } });
    await page.goto('/');
    await page.locator('[data-tema="4"]').getByRole('link', { name: 'Sigue: Producto y cociente' }).click();
    await expect(page).toHaveURL(/razon-de-cambio-producto-cociente\/$/);
  });
});

test('tema page: its stops with their steps, and one main button', async ({ page }) => {
  await guardar(page, { 'mag:v1:lecciones': { '4/derivada-y-reglas': { h: PASOS, ts: 1 }, '4/razon-de-cambio-producto-cociente': { h: ['bloque-1'], ts: 1 } } });
  await page.goto('/temas/4/');
  const etapas = page.locator('[data-etapas] > li');
  await expect(etapas).toHaveCount(6);
  await expect(etapas.nth(0).locator('[data-ir]')).toContainText('Repasar');
  await expect(etapas.nth(1).locator('[data-ir]')).toContainText('Seguir');
  await expect(etapas.nth(1).locator('[data-paso="bloque-1"]')).toHaveAttribute('data-hecho', '');
  await expect(page.locator('[data-etapas] .btn--primary')).toHaveCount(1);
  await etapas.nth(1).locator('[data-ir]').click();
  await expect(page).toHaveURL(/#bloque-2$/);
  expect(await visibles(page)).toEqual(['bloque-2']);
});

test('the line of the tema is on each of its pages and fills up when an exercise is solved', async ({ page }) => {
  for (const [url, parada] of [['/visuales/4/', 'Visuales'], ['/ejercicios/tema/4/', 'Ejercicios'], ['/exam-prep/4/', 'Exam prep'], [LECCION, 'Derivada y reglas']]) {
    await page.goto(url);
    await expect(page.locator('.tira [aria-current="page"]'), url).toContainText(parada);
  }
  await guardar(page, { 'mag:v1:progress': { 'E4.1': { estado: 'comprobado', pistasUsadas: 1, intentos: 1, ts: 1 } } });
  await page.evaluate(() => sessionStorage.clear());
  await page.goto('/ejercicios/E4.2/');
  const linea = page.locator('.tira [data-parada="e:4"]');
  await expect(linea.locator('[aria-current="true"]')).toBeVisible();
  await expect(linea).toContainText('1 de 10 ejercicios');
  await page.evaluate(() => { const k = 'mag:v1:progress', p = JSON.parse(localStorage.getItem(k)!); p['E4.2'] = p['E4.1']; localStorage.setItem(k, JSON.stringify(p)); window.dispatchEvent(new Event('avance')); });
  await expect(linea).toContainText('2 de 10 ejercicios');
  await page.getByRole('link', { name: 'Todos los del Tema 4' }).click();
  await expect(page.locator('[data-ej][data-hecho]')).toHaveCount(2);
});

test('menu: four sections, tabs inside them, and the current one is marked', async ({ page }) => {
  for (const [url, seccion, pestana] of [['/', 'Mapa', ''], ['/juegos/', 'Practicar', 'Juegos'], ['/examen/', 'Exam prep', 'Simulacros'], ['/repaso/', 'Exam prep', 'Repaso con IA'], ['/metodo/', 'Fórmulas', 'Método']]) {
    await page.goto(url);
    const nav = page.getByRole('navigation', { name: 'Principal' });
    await expect(nav.getByRole('link')).toHaveText(['Mapa', 'Practicar', 'Exam prep', 'Fórmulas']);
    await expect(nav.locator('[aria-current]'), url).toHaveText(seccion);
    if (pestana) await expect(page.locator('.pestanas [aria-current="page"]'), url).toHaveText(pestana);
  }
  await page.setViewportSize(movil);
  await page.goto('/glosario/');
  await page.evaluate(() => window.scrollTo(0, 900));
  await page.getByRole('navigation', { name: 'Principal' }).getByRole('link', { name: 'Exam prep' }).click(); // the tabs stay on top
  await page.getByRole('navigation', { name: 'Exam prep', exact: true }).getByRole('link', { name: 'Simulacros' }).click();
  await expect(page).toHaveURL(/\/examen\/$/);
});

test('progress page: counts everything, moves to another browser and starts again', async ({ page, browser }) => {
  await guardar(page, { 'mag:v1:lecciones': { '4/derivada-y-reglas': { h: ['bloque-1', 'bloque-2'], ts: 1 } }, 'mag:v1:retos': ['V4.1', 'V5.1'], 'mag:v1:progress': { 'E4.1': { estado: 'resuelto-sin-pistas', pistasUsadas: 0, intentos: 1, ts: 1 } }, 'mag:v1:theme': 'dark' });
  await page.goto('/progreso/');
  const total = (p: Page, c: string) => p.locator(`[data-total="${c}"]`);
  for (const [c, n] of [['sesion', '2'], ['visuales', '2'], ['ejercicios', '1']]) await expect(total(page, c)).toHaveText(n);
  const copia = await page.locator('#pj').inputValue();
  const otro = await (await browser.newContext()).newPage();
  await otro.goto('/progreso/');
  await otro.evaluate(() => localStorage.setItem('mag:v1:retos', '["V1.1"]'));
  await otro.getByText('Si la descarga no funciona').click();
  await otro.locator('#pj').fill(copia);
  await otro.getByRole('button', { name: 'Importar texto' }).click();
  await expect(total(otro, 'visuales')).toHaveText('3');
  await expect(total(otro, 'sesion')).toHaveText('2');
  await otro.context().close();
  await page.getByRole('button', { name: 'Borrar mi progreso' }).click();
  await expect(total(page, 'sesion')).toHaveText('2');
  await page.getByRole('button', { name: 'Pulsa otra vez' }).click();
  await expect(total(page, 'sesion')).toHaveText('0');
  expect(await page.evaluate(() => localStorage.getItem('mag:v1:theme'))).toBe('"dark"');
});

test('full index: every step of the course is one click away', async ({ page }) => {
  await page.goto('/temas/');
  const n = Number((await page.locator('.indice > p').first().innerText()).match(/(\d+) pasos/)![1]);
  expect(n).toBeGreaterThan(100);
  await expect(page.locator('.lpasos li')).toHaveCount(n);
  await page.getByRole('link', { name: 'Minimizar costes' }).click();
  await expect(page).toHaveURL(/\/temas\/5\/segunda-derivada-optimizacion\/#bloque-3$/);
  expect(await visibles(page)).toEqual(['bloque-3']);
  await page.goto('/buscar/?q=minimizar%20costes');
  await expect(page.locator('.bus__r li').first()).toContainText('Minimizar costes');
});

test('addresses of the first version: what is not in the course any more leads to the page that has that part now', async ({ page }) => {
  for (const [vieja, nueva] of [['/temas/8/sistemas-gauss/', '/temas/8/resolucion-sistemas/'], ['/temas/5/asintotas/', '/temas/5/'], ['/ejercicios/E4.12/', '/ejercicios/tema/4/'], ['/ejercicios/P8.10/', '/ejercicios/tema/8/']]) {
    await page.goto(vieja); await expect(page).toHaveURL(nueva); await expect(page.locator('main h1')).toBeVisible();
  }
});

test('the search works with the list of today for someone who has an old copy of the site', async ({ page }) => {
  await page.goto('/progreso/');
  await page.evaluate(async () => { // what the worker of the first version kept
    const c = await caches.open('mag-v2'); await c.put('/api/buscar.json', new Response('[{"k":"Lección","t":"Página que ya no existe","d":"","h":"/vieja/"}]', { headers: { 'content-type': 'application/json' } }));
  });
  await page.goto('/buscar/?q=lagrange'); await expect(page.locator('.bus__r a').first()).toHaveAttribute('href', /\/(temas|glosario|juegos|exam-prep)\//);
});

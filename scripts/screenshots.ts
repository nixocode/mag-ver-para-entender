// Phase review screenshots: every page × 1440/820/390 × light/dark → screenshots/. Needs `npx astro preview` running.
import { chromium } from 'playwright';
const base = process.env.BASE ?? 'http://localhost:4321';
const pages = (process.argv[2] ?? '/,/kit/,/ejercicios/E5.6/').split(',');
const browser = await chromium.launch();
for (const w of [1440, 820, 390]) for (const scheme of ['light', 'dark'] as const) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: scheme, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  for (const p of pages) {
    await page.goto(base + p, { waitUntil: 'networkidle' });
    const name = (p.replace(/\//g, '_').replace(/^_|_$/g, '') || 'home');
    await page.screenshot({ path: `screenshots/${name}-${w}-${scheme}.png`, fullPage: true });
  }
  await ctx.close();
}
await browser.close();
console.log('screenshots written');

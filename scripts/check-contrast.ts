// WCAG contrast gate for design tokens (§6.2). Run: node scripts/check-contrast.ts
// Text tokens (*-text, ink, ink-2, accent-text, good/warn/bad) need >= 4.5:1 on --paper and --paper-2.
// Graphics tokens (tema bases, accent, muted) need >= 3:1 on --paper.
// --on-accent needs >= 4.5:1 on --accent (RESULTADO panel, LessonHero) for large-and-small text.
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/styles/tokens.css', import.meta.url), 'utf8');

function block(re: RegExp): Record<string, string> {
  const m = css.match(re);
  if (!m) throw new Error(`block not found: ${re}`);
  const out: Record<string, string> = {};
  for (const [, k, v] of m[1].matchAll(/--([\w-]+):\s*(#[0-9A-Fa-f]{6})/g)) out[k] = v;
  return out;
}
const light = block(/^:root \{([\s\S]*?)\n\}/m);
const darkOverrides = block(/:root\[data-theme="dark"\] \{([\s\S]*?)\n\}/);
const dark = { ...light, ...darkOverrides };

function lum(hex: string): number {
  const c = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}
export function ratio(a: string, b: string): number {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
}

const textTokens = ['ink', 'ink-2', 'accent-text', 'good', 'warn', 'bad', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `t${n}-text`)];
const graphicTokens = ['accent', 'muted', ...[1, 2, 3, 4, 5, 6, 7, 8].map((n) => `t${n}`)];

let failures = 0;
const rows: string[] = [];
for (const [name, t] of [['light', light], ['dark', dark]] as const) {
  for (const tok of textTokens) for (const bg of ['paper', 'paper-2']) {
    const r = ratio(t[tok], t[bg]);
    const ok = r >= 4.5; if (!ok) failures++;
    rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(5)} text    --${tok.padEnd(12)} on --${bg.padEnd(8)} ${r.toFixed(2)}:1`);
  }
  for (const tok of graphicTokens) {
    const r = ratio(t[tok], t.paper);
    const ok = r >= 3; if (!ok) failures++;
    rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(5)} graphic --${tok.padEnd(12)} on --paper    ${r.toFixed(2)}:1`);
  }
  const r = ratio(t['on-accent'], t['accent-fill']);
  const ok = r >= 4.5; if (!ok) failures++;
  rows.push(`${ok ? 'PASS' : 'FAIL'}  ${name.padEnd(5)} text    --on-accent    on --accent-fill${r.toFixed(2)}:1`);
}
console.log(rows.join('\n'));
console.log(failures ? `\n${failures} contrast failure(s)` : '\nAll token contrasts pass');
if (import.meta.url === `file://${process.argv[1]}`) process.exit(failures ? 1 : 0);

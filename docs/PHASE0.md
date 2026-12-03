# Phase 0 · Foundations — status

Acceptance (§12): *the kit is reviewed, a seed exercise renders with the full hint flow, and CI is green.*

| Item | Where | State |
|---|---|---|
| Astro 7 + MDX + React 19 + TypeScript strict | `astro.config.mjs`, `tsconfig.json` | done |
| Tokens light/dark + manual toggle | `src/styles/tokens.css`, `ThemeToggle.astro` | done |
| Contrast gate | `scripts/check-contrast.ts` | passing (see tuned tokens below) |
| Fonts (Source Serif 4, IBM Plex Sans/Mono, Google Fonts, swap) | `src/layouts/Base.astro` | done |
| Base typography, print stylesheet | `src/styles/base.css`, `print.css` | done |
| `/kit` with every §6.5 component | `src/pages/kit.astro` | done — needs your visual review |
| Content collections + Zod (§9.2) | `src/content.config.ts`, `src/content/schemas.ts` | done |
| `import_seed.ts` (93 exercises; fails if a `verify:` id is missing from the verifier) | `scripts/import_seed.ts` | done |
| Exercise flow (§5.5): paper gate, 3 hints, check, diagnostics, steps, otra vía, AI prompt, progress | `src/components/exercise/` | done |
| `verify_all.py` in CI | `.github/workflows/ci.yml` | done (270/270) |
| Spike: `secante-tangente` (keyboard handle, scroll states, Lectura, deep link, no-JS SVG) | `src/viz/t4/`, `src/viz/core/Scrolly.tsx` | done |

## Decisions and deviations
- **Tokens tuned for contrast** (hues kept, §6.2 allows it): `--muted` #97999B→#87898B, `--good` #1E7F45→#1A7540, `--warn` #9A6400→#8F5D00. New `--accent-fill` #E31F2E for red surfaces carrying small white text (RESULTADO, DEFINICIÓN, hero), because white on #EE2737 is 4.22:1; `--accent` #EE2737 stays for strokes, tangents and large headings. Dark mode gained `--good/--warn/--bad` values (the spec only listed light).
- **Explorable engine**: the spike uses a small custom SVG + React component instead of Mafs. It gives exact control of keyboard handles, SSR fallback and the Lectura text with no extra dependency. Revisit Mafs when building plots with many movable objects.
- **Verifier**: added 13 checks (kit sample maths + the secant slopes of the explorable), so it reports 270/270 instead of 257/257. The original 257 are untouched.
- **Teacher's examples**: `course.useTeacherExamples = false` (§13.1). The kit uses our own T7 [P] content.
- **Seed import**: the compact seed has no `planteamiento`; the importer uses hint 2 (*Planteamiento*) for it.
- **Expression checking**: mathjs with random-point evaluation; antiderivatives accept any constant and warn if «+ C» is missing. Products of adjacent letters (`2xy`) are not yet split; type `2*x*y`.

## Checks run
- `python verify/verify_all.py` → 270/270
- `npm run contrast` → all pass
- `npm test` → 128 unit tests pass
- `npx astro check` → 0 errors
- `npx playwright test` → 15 pass, incl. axe (0 serious/critical) on /, /kit, /ejercicios, /ejercicios/E5.6 in light and dark, no horizontal scroll at 390 px, E5.6 full hint flow
- Screenshots at 1440/820/390 × light/dark reviewed for /, /kit, /ejercicios/E5.6

## Not done yet (by design, later phases)
Lighthouse CI, PWA, pagefind, home tiles' mini-visuals, lesson pages, `/temas`, `/metodo`, `/formulario` (stubs only).

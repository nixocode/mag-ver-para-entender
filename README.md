# Ver para entender · MAG

Visual study site for **Matemáticas Aplicadas a la Gestión** (1.º ADE), based on the sessions of Prof. Dr. Luis Seguí. Live at https://nixocode.github.io/mag-ver-para-entender/.

All eight temas are built (lessons, explorables, exercise bank, method cards, formulario, glossary, mock exam), scoped to the teacher's *Guía de estudio autónomo* for the final exam. `/repaso/` turns that guide into an interactive plan: daily cycle, 15-day calendar, NotebookLM prompt bank, error log and the two simulacros with verified results. Phase 0 notes: [`docs/PHASE0.md`](docs/PHASE0.md).

## Commands
| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | imports the seed bank (`scripts/import_seed.ts`) and builds the static site to `dist/` |
| `npm test` | unit tests (Vitest): answer checking, seed schema, explorable maths |
| `npx playwright test --trace off` | e2e + axe (needs a build; starts `astro preview`) |
| `npm run contrast` | WCAG contrast gate for the design tokens |
| `node scripts/check-dist.mjs dist` | release check on the build: unrendered maths, secrets, personal paths, third-party hosts |
| `npm run verify` | golden-answer verifier (`pip install sympy`); must stay green |
| `npm run screenshots` | 1440/820/390 × light/dark screenshots into `screenshots/` (needs `astro preview` running) |
| `python3 scripts/extract_slides.py "<course folder>" content-src/slides/` | extract deck text for private reference (`pip install python-pptx`); the folder is git-ignored and never published |

## Layout
- `src/components/method/` — the teacher's session anatomy; `/kit` shows every component.
- `src/components/exercise/` — the pen-and-paper loop. `src/data/partes.ts` lists what each exercise asks for, line by line: a new exercise needs its lines there and its values in the `PT` block of the verifier.
- `src/components/respuesta/` — answering without typing symbols: number boxes, formula editor, intervals, options and the keypad for phones. Shared by the exercises, the self-tests, the mock exam, Gauss and the Exam prep games.
- `src/games/examprep/`, `src/data/examprep.ts` — Exam prep (`/exam-prep/`): question generators, step-by-step exercises, worked solutions, pairs and cards, the game UI and the study guide. `catalogo.ts` has every game of a tema with its score to beat.
- `src/lib/formulas.ts` — draws the formulas written as plain text (fractions, limits, sums, matrices).
- `src/viz/` — explorables; `t4/SecanteTangente.tsx` is the Phase 0 spike.
- `src/content.config.ts`, `src/content/schemas.ts` — content collections.
- `content-src/seed/ejercicios_seed.yaml` — source of the exercise bank; `src/content/ejercicios/` is generated (git-ignored).
- `src/data/repaso.ts` — content of `/repaso/` (guide plan, prompts, simulacros; results checked as `SIM*` in the verifier).
- `verify/verify_all.py` — sympy golden answers, run in CI.

Unofficial student resource; not EAE material.

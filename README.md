# Ver para entender · MAG

Visual study site for **Matemáticas Aplicadas a la Gestión** (1.º ADE), based on the sessions of Prof. Dr. Luis Seguí. Live at https://nixocode.github.io/mag-ver-para-entender/.

The home page is a map of the course: one line per tema with its sessions, visual challenges, exercises and Exam prep, and your progress on each, ending in a line for the final exam. All eight temas are built (lessons in short steps, explorables, exercise bank, method cards, formulario, glossary, mock exam), scoped to the teacher's *Guía de estudio autónomo* for the final exam. Exam prep has three pages: the plan with its games (`/exam-prep/`), the two simulacros and the random test (`/examen/`), and the guide as an interactive tool, with the daily cycle, the NotebookLM prompt bank, the error log and the 15-day calendar (`/repaso/`). Phase 0 notes: [`docs/PHASE0.md`](docs/PHASE0.md).

## Commands
| | |
|---|---|
| `npm run dev` | dev server |
| `npm run build` | imports the seed bank (`scripts/import_seed.ts`) and builds the static site to `dist/` |
| `npm test` | unit tests (Vitest): answer checking, seed schema, explorable maths |
| `npx playwright test --trace off` | e2e + axe (needs a build; starts `astro preview`) |
| `npm run contrast` | WCAG contrast gate for the design tokens |
| `node scripts/check-dist.mjs dist` | release check on the build: unrendered maths, secrets, personal paths, third-party hosts, dead internal links |
| `npm run verify` | golden-answer verifier (`pip install sympy`); must stay green |
| `npm run screenshots` | 1440/820/390 × light/dark screenshots into `screenshots/` (needs `astro preview` running) |
| `python3 scripts/extract_slides.py "<course folder>" content-src/slides/` | extract deck text for private reference (`pip install python-pptx`); the folder is git-ignored and never published |

## Layout
- `src/lib/ruta.ts` — the course as a route (tema → stops → steps). The map, the tema line, the tema pages, the steps of a lesson and the index are all drawn from it; `src/lib/avance.ts` keeps the progress on it (localStorage) and `src/config/nav.ts` has the four sections of the menu.
- `src/lessons/` — the text of the 20 sessions. `src/components/leccion/PasoAPaso.astro` shows a long page one step at a time, with its list of steps: the lessons, the Exam prep of each tema and the review guide use it.
- `src/components/method/` — the teacher's session anatomy; `/kit` shows every component.
- `src/components/exercise/` — the pen-and-paper loop. `src/data/partes.ts` lists what each exercise asks for, line by line: a new exercise needs its lines there and its values in the `PT` block of the verifier. `partesSim`, in the same file, does it for the two simulacros.
- `src/components/respuesta/` — answering without typing symbols: number boxes, formula editor, intervals, options and the keypad for phones. Shared by the exercises, the self-tests, the mock exam, Gauss and the Exam prep games.
- `src/games/examprep/`, `src/data/examprep.ts` — Exam prep (`/exam-prep/`): question generators, step-by-step exercises, worked solutions, pairs and cards, the game UI and the study guide. `catalogo.ts` has every game of a tema with its score to beat, and the map counts them from there.
- `src/lib/formulas.ts` — draws the formulas written as plain text (fractions, roots, limits, sums, matrices). `src/lib/math.ts` draws the ones written in LaTeX, and `src/lib/renglones.ts` decides where a long one may continue on the next line of a phone: after ⇒ or before =, not inside a bracket.
- `src/styles/mates.css`, `src/styles/fonts/` — the exponents, subscripts and operators that the site's fonts leave out, so that x⁻⁴ looks the same on every device. `scripts/mates-font.py` makes them.
- `src/viz/` — explorables; `t4/SecanteTangente.tsx` is the Phase 0 spike.
- `src/content.config.ts`, `src/content/schemas.ts` — content collections.
- `content-src/seed/ejercicios_seed.yaml` — source of the exercise bank; `src/content/ejercicios/` is generated (git-ignored).
- `src/data/repaso.ts` — content of `/repaso/` and of the simulacros (`/examen/1/`, `/examen/2/`; results checked as `SIM*` in the verifier). `src/lib/repaso.ts` keeps the error log, the calendar and the scores (localStorage).
- `verify/verify_all.py` — sympy golden answers, run in CI.

Unofficial student resource; not EAE material.

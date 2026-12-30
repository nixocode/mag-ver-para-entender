# Ver para entender · MAG

Visual study site for **Matemáticas Aplicadas a la Gestión** (1.º ADE), based on the sessions of Prof. Dr. Luis Seguí. Live at https://nixocode.github.io/mag-ver-para-entender/.

The home page is a map of the course: one line per tema with its sessions, visual challenges, exercises and Exam prep, and your progress on each. All eight temas are built (lessons in short steps, explorables, exercise bank, method cards, formulario, glossary, mock exam), scoped to the teacher's *Guía de estudio autónomo* for the final exam. `/repaso/` turns that guide into an interactive plan: daily cycle, 15-day calendar, NotebookLM prompt bank, error log and the two simulacros with verified results. Phase 0 notes: [`docs/PHASE0.md`](docs/PHASE0.md).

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
- `src/lessons/` — the text of the 20 sessions; `src/components/leccion/` shows one step at a time.
- `src/components/method/` — the teacher's session anatomy; `/kit` shows every component.
- `src/components/exercise/` — the pen-and-paper loop.
- `src/games/examprep/`, `src/data/examprep.ts` — Exam prep (`/exam-prep/`): question generators, the game UI and the study guide.
- `src/viz/` — explorables; `t4/SecanteTangente.tsx` is the Phase 0 spike.
- `src/content.config.ts`, `src/content/schemas.ts` — content collections.
- `content-src/seed/ejercicios_seed.yaml` — source of the exercise bank; `src/content/ejercicios/` is generated (git-ignored).
- `src/data/repaso.ts` — content of `/repaso/` (guide plan, prompts, simulacros; results checked as `SIM*` in the verifier).
- `verify/verify_all.py` — sympy golden answers, run in CI.

Unofficial student resource; not EAE material.

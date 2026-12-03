// Expands content-src/seed/ejercicios_seed.yaml (compact format) into one YAML file per exercise under
// src/content/ejercicios/t{n}/{id}.yaml, matching the full schema of §9.2 (src/content.config.ts validates it).
// Also checks that every `verify:` id exists in verify/verify_all.py, so content can't drift from the verifier.
// Run: node scripts/import_seed.ts   (Node ≥ 22.18 strips the types natively)
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import YAML from 'yaml';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SEED = join(root, 'content-src/seed/ejercicios_seed.yaml');
const OUT = join(root, 'src/content/ejercicios');
const VERIFY = join(root, 'verify/verify_all.py');
const HINTS = ['Qué herramienta', 'Planteamiento', 'El paso clave'] as const;

type Seed = {
  id: string; tema: number; leccion: string; nivel: string; enunciado: string; pistas: string[]; pasos: string[];
  resultado: string; respuesta: Record<string, unknown>; verify: string[]; propuesto?: boolean; examen?: boolean;
  contexto?: { empresa: string; sector: string }; interpretacion?: string; planteamiento?: string;
  otras_vias?: { titulo: string; pasos: string[] }[]; diagnosticos?: { valor: number | string; mensaje: string }[];
  referencias?: { haeussler?: string; clase?: string }; minutos?: number; explorable?: string;
};

export function expand(e: Seed) {
  if (!Array.isArray(e.pistas) || e.pistas.length !== 3) throw new Error(`${e.id}: needs exactly 3 pistas`);
  const paso = (s: string) => ({ expr: s });
  return {
    id: e.id, tema: e.tema, leccion: e.leccion, nivel: e.nivel, propuesto: e.propuesto ?? false,
    ...(e.contexto ? { contexto: e.contexto } : {}),
    enunciado: e.enunciado,
    pistas: e.pistas.map((texto, i) => ({ titulo: HINTS[i], texto })),
    planteamiento: e.planteamiento ?? e.pistas[1],
    pasos: e.pasos.map(paso),
    resultado: e.resultado,
    ...(e.interpretacion ? { interpretacion: e.interpretacion } : {}),
    otrasVias: (e.otras_vias ?? []).map((o) => ({ titulo: o.titulo, pasos: o.pasos.map(paso) })),
    diagnosticos: e.diagnosticos ?? [],
    respuesta: e.respuesta,
    verify: e.verify,
    referencias: e.referencias ?? {},
    minutos: e.minutos ?? 8,
    examen: e.examen ?? false,
    ...(e.explorable ? { explorable: e.explorable } : {}),
  };
}

export function verifierIds(src: string): Set<string> {
  return new Set([...src.matchAll(/check(?:_true)?\(\s*'([^']+)'/g)].map((m) => m[1]));
}

function main() {
  const seed = YAML.parse(readFileSync(SEED, 'utf8')) as Seed[];
  const ids = verifierIds(readFileSync(VERIFY, 'utf8'));
  const seen = new Set<string>();
  const problems: string[] = [];
  for (const e of seed) {
    if (seen.has(e.id)) problems.push(`duplicate id ${e.id}`);
    seen.add(e.id);
    if (!e.verify?.length) problems.push(`${e.id}: no verify ids`);
    for (const v of e.verify ?? []) if (!ids.has(v)) problems.push(`${e.id}: verify id '${v}' not found in verify_all.py`);
  }
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  if (existsSync(OUT)) for (let t = 1; t <= 8; t++) rmSync(join(OUT, `t${t}`), { recursive: true, force: true });
  for (const e of seed) {
    const dir = join(OUT, `t${e.tema}`);
    mkdirSync(dir, { recursive: true });
    const file = join(dir, `${e.id.replace(/\./g, '-')}.yaml`);
    writeFileSync(file, `# Generado por scripts/import_seed.ts desde content-src/seed/ejercicios_seed.yaml. No editar a mano.\n${YAML.stringify(expand(e), { lineWidth: 0 })}`);
  }
  console.log(`import_seed: ${seed.length} ejercicios → src/content/ejercicios/ (verify ids OK: ${ids.size} checks in verify_all.py)`);
}

if (import.meta.url === `file://${process.argv[1]}`) main();

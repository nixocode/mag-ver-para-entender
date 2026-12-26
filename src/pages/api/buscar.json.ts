// Search index for /buscar/: lessons, exercises, glossary and temas.
import { ejercicios } from '@/lib/site';
import { lecciones, leccionHref } from '@/lessons';
import { glosario } from '@/data/glosario';
import { temas } from '@/config/course';
import { temasEP } from '@/data/examprep';
import { deTema } from '@/games/examprep/gen';
const plain = (s: string) => s.replace(/\$[^$]*\$/g, (m) => m.slice(1, -1).replace(/\\[a-z]+/g, ' ').replace(/[{}^_\\]/g, ' ')).replace(/\*\*?/g, '').replace(/\s+/g, ' ').trim();
export async function GET() {
  const ejs = await ejercicios();
  const items = [
    ...temas.map((t) => ({ k: 'Tema', t: `Tema ${t.n} · ${t.titulo}`, d: t.promesa, h: `/temas/${t.n}/` })),
    ...lecciones.map((l) => ({ k: 'Lección', t: `T${l.tema} · ${l.titulo}`, d: plain(l.subtitulo), h: leccionHref(l), x: plain([l.introduccion, ...l.objetivos, ...l.mapa.map((m) => m.concepto), ...l.bloques.map((b) => b.titulo)].join(' ')) })),
    ...ejs.map((e) => ({ k: 'Ejercicio', t: `${e.id} · Tema ${e.tema}`, d: plain(e.enunciado).slice(0, 160), h: `/ejercicios/${e.id}/`, x: plain(e.enunciado + ' ' + (e.contexto?.empresa ?? '')) })),
    ...glosario.map((g) => ({ k: 'Glosario', t: g.es, d: `${g.en}${g.nota ? ' · ' + g.nota : ''}`, h: `/glosario/?q=${encodeURIComponent(g.es.split(/[ /]/)[0])}` })),
    ...temasEP.map((t) => ({ k: 'Exam prep', t: `Exam prep · T${t.n} · ${t.titulo}`, d: deTema(t.n).map((j) => j.titulo).join(' · '), h: `/exam-prep/${t.n}/`, x: deTema(t.n).map((j) => j.resumen).join(' ') + ' juegos examen repaso' })),
    { k: 'Página', t: 'Formulario', d: 'Tabla de derivadas, integrales inmediatas y métodos (notación del examen).', h: '/formulario/', x: 'derivadas integrales partes sustitución racionales' },
    { k: 'Página', t: 'Método', d: 'Guía de 5 pasos, extremos absolutos, límites, continuidad, áreas…', h: '/metodo/', x: 'guía 5 pasos optimización primera segunda derivada' },
    { k: 'Página', t: 'Simulacro de examen', d: '10 preguntas, 60 minutos, corrección al final.', h: '/examen/', x: 'examen simulacro' },
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

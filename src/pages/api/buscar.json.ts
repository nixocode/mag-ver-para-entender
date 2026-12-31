// Search index for /buscar/: temas, sessions and each of their steps, graphs, exercises, Exam prep and its games, glossary and reference pages.
import { ejercicios } from '@/lib/site';
import { lecciones, leccionHref } from '@/lessons';
import { glosario } from '@/data/glosario';
import { temas } from '@/config/course';
import { juegos } from '@/config/juegos';
import { prompts, simulacros } from '@/data/repaso';
import { extras, metas } from '@/games/examprep/catalogo';
import { juegosEP } from '@/games/examprep/gen';
import { guiados } from '@/games/examprep/pasos';
import { pasosDe, plano } from '@/lib/ruta';
export async function GET() {
  const ejs = await ejercicios();
  const items = [
    ...temas.map((t) => ({ k: 'Tema', t: `Tema ${t.n} · ${t.titulo}`, d: t.promesa, h: `/temas/${t.n}/` })),
    ...lecciones.flatMap((l) => {
      const pasos = pasosDe(l, ejs), donde = `Tema ${l.tema} · Sesión ${l.sesion}`;
      return [
        { k: 'Sesión', t: `T${l.tema} · ${plano(l.titulo)}`, d: plano(l.subtitulo), h: leccionHref(l), x: plano([l.corto, l.introduccion, ...l.objetivos, ...l.mapa.map((m) => m.concepto)].join(' ')) },
        ...l.bloques.map((b, i) => ({ k: 'Paso', t: plano(b.titulo), d: `${donde} · Paso ${i + 1}`, h: `${leccionHref(l)}#${pasos[i].id}`, x: plano(b.promesa ?? '') })),
        ...pasos.flatMap((p) => p.partes.filter((x) => x.tipo === 'grafico').map((x) => ({ k: 'Gráfico', t: plano(x.titulo), d: `${donde} · ${plano(p.titulo)}`, h: `${leccionHref(l)}#${x.id}` }))),
      ];
    }),
    ...ejs.map((e) => ({ k: 'Ejercicio', t: `${e.id} · Tema ${e.tema}`, d: plano(e.enunciado).slice(0, 160), h: `/ejercicios/${e.id}/`, x: plano(e.enunciado + ' ' + (e.contexto?.empresa ?? '')) })),
    ...glosario.map((g) => ({ k: 'Glosario', t: g.es, d: `${g.en}${g.nota ? ' · ' + g.nota : ''}`, h: `/glosario/?q=${encodeURIComponent(g.es.split(/[ /]/)[0])}` })),
    ...temas.map((t) => ({ k: 'Exam prep', t: `Exam prep · Tema ${t.n} · ${t.titulo}`, d: `Pasos, ${metas(t.n).length} juegos, ejercicios en papel y fórmulas de memoria.`, h: `/exam-prep/${t.n}/`, x: 'examen repaso' })),
    ...juegosEP.map((j) => ({ k: 'Juego', t: plano(j.titulo), d: `Tema ${j.tema} · ${plano(j.resumen)}`, h: `/exam-prep/${j.tema}/#${j.id}` })),
    ...guiados.map((g) => ({ k: 'Paso a paso', t: plano(g.titulo), d: `Tema ${g.tema} · Un ejercicio de examen entero, línea a línea.`, h: `/exam-prep/${g.tema}/#todo` })),
    ...extras(0).map((f) => ({ k: 'Juego', t: f.titulo, d: `Mezcla de los 8 temas · ${f.resumen}`, h: '/exam-prep/#mezcla' })),
    ...juegos.map((j) => ({ k: 'Juego', t: j.titulo, d: `${j.temas.map((n) => `Tema ${n}`).join(' y ')} · ${j.resumen}`, h: `/juegos/${j.id}/` })),
    { k: 'Página', t: 'Formulario', d: 'Tabla de derivadas, integrales inmediatas y métodos.', h: '/formulario/', x: 'derivadas integrales partes sustitución racionales' },
    { k: 'Página', t: 'Método', d: 'Guía de 5 pasos, extremos absolutos, límites, continuidad, áreas…', h: '/metodo/', x: 'guía 5 pasos optimización primera segunda derivada' },
    ...simulacros.map((s, i) => ({ k: 'Exam prep', t: s.titulo, d: `${s.alcance}, ${s.ejercicios.length} ejercicios en papel, 90 minutos.`, h: `/examen/${i + 1}/`, x: 'examen simulacro final' })),
    { k: 'Exam prep', t: 'Simulacro en pantalla', d: '10 preguntas al azar, 60 minutos, corrección al final.', h: '/examen/', x: 'examen simulacro test' },
    { k: 'Exam prep', t: 'Plan día a día', d: 'Qué toca cada día hasta el examen.', h: '/exam-prep/#h-plan', x: 'calendario plan fechas' },
    { k: 'Exam prep', t: 'Repaso con IA', d: 'Cómo repasar con NotebookLM: ciclo diario y cuaderno.', h: '/repaso/', x: 'guía notebooklm inteligencia artificial' },
    { k: 'Exam prep', t: 'Banco de prompts', d: `${prompts.reduce((s, g) => s + g.prompts.length, 0)} textos listos para copiar en NotebookLM.`, h: '/repaso/#prompts', x: prompts.flatMap((g) => g.prompts.map((p) => `${p.id} ${p.titulo}`)).join(' ') },
    { k: 'Exam prep', t: 'Bitácora de errores', d: 'Apunta cada fallo y la regla para no repetirlo.', h: '/repaso/#bitacora', x: 'errores fallos diario' },
    { k: 'Exam prep', t: 'Qué tienes que entregar', d: 'Los dos simulacros corregidos y el informe de dudas.', h: '/repaso/#entregas', x: 'entrega blackboard dudas' },
    { k: 'Página', t: 'Índice completo', d: 'Todos los temas, sesiones y pasos en una lista.', h: '/temas/', x: 'indice temario' },
    { k: 'Página', t: 'Tu progreso', d: 'Lo que llevas hecho en cada tema y copia de seguridad.', h: '/progreso/', x: 'exportar importar borrar' },
  ];
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json; charset=utf-8' } });
}

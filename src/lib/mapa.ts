// The course map in the browser: progress on every stop, where you left off, today's temas, and a mode to mark the
// sessions you already know.
import { alCambiar, avanceEl, diasEntre, foto, hoyMadrid, marcarPasos, pasoPendiente, pintar, ultimo } from './avance';
import { link } from './link';

const partes = (p: HTMLElement) => (p.dataset.partes ?? '').split(' ').filter(Boolean);
const lineaDe = (p: HTMLElement) => p.closest<HTMLElement>('[data-tema]')!;
const enlace = (p: HTMLElement) => p.querySelector<HTMLAnchorElement>('a.parada__a')!;
const nombre = (p: HTMLElement) => p.querySelector('.parada__t')!.lastChild!.textContent!.trim();
const donde = (p: HTMLElement) => { const n = p.querySelector('.parada__n')?.textContent; return `Tema ${lineaDe(p).dataset.tema}${n ? ` · Sesión ${n}` : ''}`; };

export function iniciarMapa(mapa: HTMLElement, ahora: HTMLElement | null, editar: HTMLButtonElement | null): void {
  const paradas = [...mapa.querySelectorAll<HTMLElement>('[data-parada]')];
  for (const p of paradas) enlace(p).dataset.base = enlace(p).getAttribute('href')!;

  alCambiar(() => {
    pintar(mapa);
    const f = foto(), hecha = (p: HTMLElement) => avanceEl(f, p).estado === 'hecha';
    // A session you have started opens at its first unfinished step.
    for (const p of paradas) {
      if (p.dataset.tipo !== 'sesion') continue;
      const a = enlace(p), sig = pasoPendiente(f, p.dataset.parada!, partes(p));
      a.setAttribute('href', a.dataset.base! + (sig ? `#${sig}` : ''));
    }
    for (const l of mapa.querySelectorAll<HTMLElement>('[data-tema]')) {
      const a = l.querySelector<HTMLAnchorElement>('[data-sig]')!, p = paradas.find((x) => lineaDe(x) === l && !hecha(x));
      a.hidden = !p;
      if (p) { a.setAttribute('href', enlace(p).getAttribute('href')!); a.querySelector('[data-sig-t]')!.textContent = nombre(p); }
    }
    const u = ultimo(), en = u ? paradas.find((p) => p.dataset.parada === u.clave) : undefined;
    for (const p of paradas) p.toggleAttribute('data-actual', p === en);
    const c = ahora?.querySelector<HTMLAnchorElement>('[data-sigue]');
    if (!c) return;
    const seguir = en && !hecha(en);
    const p = seguir ? en : [...paradas.slice(en ? paradas.indexOf(en) + 1 : 0), ...paradas].find((x) => !hecha(x));
    const algo = paradas.some((x) => x.dataset.estado !== 'nada');
    if (!p || (!u && !algo)) return; // nothing started: the card keeps "Empieza por aquí"
    const pon = (k: string, t: string) => { c.querySelector(`[data-sigue-${k}]`)!.textContent = t; };
    pon('e', seguir ? 'Sigue donde lo dejaste' : 'Siguiente parada'); pon('t', nombre(p)); pon('d', donde(p) + (seguir && u!.paso ? ` · ${u!.paso}` : ''));
    c.setAttribute('href', seguir ? link(u!.href) : enlace(p).getAttribute('href')!);
    const t = lineaDe(p).dataset.tema;
    c.style.cssText = `--c: var(--t${t}); --tx: var(--t${t}-text); --tint: var(--t${t}-tint)`;
  });

  // Today, as the study plan has it, in the panel and on the map.
  const hoy = hoyMadrid();
  const dia = [...(ahora?.querySelectorAll<HTMLElement>('[data-dia]') ?? [])].find((d) => d.dataset.dia! <= hoy && hoy <= d.dataset.hasta!);
  if (dia) {
    dia.hidden = false;
    for (const n of (dia.dataset.temas ?? '').split(' ').filter(Boolean)) { const l = mapa.querySelector<HTMLElement>(`[data-tema="${n}"]`)!; l.setAttribute('data-hoy-linea', ''); l.querySelector<HTMLElement>('[data-hoy]')!.hidden = false; }
  }
  const ex = [...(ahora?.querySelectorAll<HTMLElement>('[data-examen]') ?? [])].find((e) => e.dataset.examen! >= hoy);
  if (ex) {
    const n = diasEntre(hoy, ex.dataset.examen!), t = ex.querySelector('[data-quedan-t]')!;
    ex.querySelector('[data-quedan]')!.textContent = n === 0 ? 'Hoy' : String(n);
    if (n === 0) t.textContent = t.textContent!.replace('días para ', 'es '); else if (n === 1) t.textContent = t.textContent!.replace('días', 'día');
    ex.hidden = false;
  }

  // Marking mode: every session turns into a button that switches between done and not done.
  editar?.addEventListener('click', () => {
    const si = !mapa.hasAttribute('data-editando');
    mapa.toggleAttribute('data-editando', si);
    editar.textContent = si ? 'Listo' : 'Marcar lo que ya sé';
    editar.classList.toggle('btn--primary', si);
    document.querySelectorAll<HTMLElement>('[data-editar-ayuda]').forEach((e) => { e.hidden = !si; });
    for (const p of paradas) {
      if (p.dataset.tipo !== 'sesion') continue;
      const a = enlace(p);
      a.hidden = si;
      if (!si) { p.querySelector('button.parada__a')?.remove(); continue; }
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'parada__a'; b.innerHTML = a.innerHTML;
      b.setAttribute('aria-pressed', String(p.dataset.estado === 'hecha'));
      b.addEventListener('click', () => { const poner = p.dataset.estado !== 'hecha'; marcarPasos(p.dataset.parada!.slice(2), partes(p), poner); b.setAttribute('aria-pressed', String(poner)); });
      p.append(b);
    }
  });
  if (editar) editar.hidden = false;
}

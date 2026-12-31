// A page one step at a time: the lessons, Exam prep of each tema and the review guide. The address says which step is open
// (#bloque-2), so links, bookmarks, the back button and links to one graph, example or game (#viz-…, #ejemplo-3) all land
// in the right place. The other steps stay in the page as hidden="until-found": the browser's own search can still open
// them, and printing shows everything.
import { alCambiar, alVer, dominado, foto, guardarUltimo, hechosDe, marcarPasos } from './avance';

const K_VISTA = 'mag:v1:vista';

export function iniciarPasos(raiz: HTMLElement): void {
  const { clave, unidad } = raiz.dataset, ruta = raiz.dataset.ruta!;
  const sesion = clave?.startsWith('s:') ? clave.slice(2) : undefined; // a lesson: its steps are counted as they are read
  const pasos = [...raiz.querySelectorAll<HTMLElement>('.paso')], ids = pasos.map((p) => p.id);
  const riel = raiz.querySelector<HTMLElement>('[data-riel]')!, caja = riel.querySelector('details')!;
  const entradas = [...riel.querySelectorAll<HTMLElement>('[data-paso]')], segs = [...riel.querySelectorAll<HTMLElement>('[data-seg]')];
  const ancha = window.matchMedia('(min-width: 1100px)');
  let actual = -1, todo = document.documentElement.dataset.vista === 'todo';

  const poner = (i: number) => {
    if (i === actual) return;
    pasos.forEach((p, j) => { p.toggleAttribute('data-ahora', j === i); p.removeAttribute('data-entra'); if (todo || j === i) p.removeAttribute('hidden'); else p.setAttribute('hidden', 'until-found'); });
    entradas.forEach((e, j) => { const a = e.querySelector('.riel__a')!; if (j === i) a.setAttribute('aria-current', 'step'); else a.removeAttribute('aria-current'); });
    segs.forEach((s, j) => s.toggleAttribute('data-ahora', j === i));
    riel.querySelector('[data-num]')!.textContent = String(i + 1);
    riel.querySelector('[data-nombre]')!.innerHTML = entradas[i].querySelector('.riel__t')!.innerHTML;
    if (actual >= 0 && !todo) pasos[i].setAttribute('data-entra', '');
    actual = i;
    if (clave) alVer(() => guardarUltimo({ clave, href: `${ruta}#${ids[actual]}`, paso: `${unidad} ${actual + 1} de ${ids.length}` }));
  };

  /** Opens the step that holds `hash` and leaves its start (or the graph or example asked for) at the top of the screen. */
  const ir = (hash: string, foco = false) => {
    let id = hash.replace(/^#/, ''); try { id = decodeURIComponent(id); } catch { /* keep it as it came */ }
    const el = id ? document.getElementById(id) : null, paso = el?.closest<HTMLElement>('.paso') ?? null;
    if (id && !paso) return; // an anchor outside the steps
    const i = paso ? pasos.indexOf(paso) : 0;
    poner(i);
    if (el instanceof HTMLDetailsElement) el.open = true;
    if (el && el !== paso) el.scrollIntoView({ block: 'start', behavior: 'instant' });
    else if (todo) pasos[i].scrollIntoView({ block: 'start', behavior: 'instant' });
    else {
      const y = raiz.getBoundingClientRect().top + window.scrollY - (ancha.matches ? parseInt(getComputedStyle(document.documentElement).getPropertyValue('--pegado'), 10) + 16 : 0);
      if (foco || window.scrollY > y) { if (!ancha.matches || window.scrollY > y) window.scrollTo({ top: y, behavior: 'instant' }); }
    }
    if (foco) pasos[i].querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
  };

  raiz.addEventListener('click', (e) => {
    const a = (e.target as HTMLElement).closest('a');
    if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (sesion && a.dataset.hecho) marcarPasos(sesion, [a.dataset.hecho], true);
    const h = a.getAttribute('href') ?? '';
    if (!h.startsWith('#') || !document.getElementById(h.slice(1))?.closest('.paso')) return;
    e.preventDefault();
    if (location.hash !== h) history.pushState(null, '', h);
    if (!ancha.matches) caja.open = false;
    ir(h, true);
  });
  window.addEventListener('popstate', () => ir(location.hash || `#${ids[0]}`));
  pasos.forEach((p, i) => p.addEventListener('beforematch', () => poner(i)));

  // The list is always open on a computer; on a phone it opens from the bar and closes with Escape or a tap outside.
  const ajustar = () => { caja.open = ancha.matches; };
  ancha.addEventListener('change', ajustar);
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && caja.open && !ancha.matches) { caja.open = false; caja.querySelector('summary')!.focus(); } });
  document.addEventListener('pointerdown', (e) => { if (caja.open && !ancha.matches && !riel.contains(e.target as Node)) caja.open = false; });

  // Finished steps: the ones already read in a lesson, and in Exam prep the ones with all their games mastered.
  const marcar = riel.querySelector<HTMLButtonElement>('[data-marcar]'), vista = riel.querySelector<HTMLButtonElement>('[data-vista]')!;
  const juegos = entradas.map((e) => (e.dataset.juegos ?? '').split(' ').filter(Boolean));
  const hechos = (f = foto()) => (sesion ? hechosDe(f, clave!, ids) : ids.filter((_, j) => juegos[j].length > 0 && juegos[j].every((m) => dominado(f, m))));
  alCambiar(() => {
    const f = foto(), h = hechos(f);
    let dominados = 0;
    entradas.forEach((e, j) => {
      const si = h.includes(ids[j]), n = juegos[j].length, ok = juegos[j].map((m) => dominado(f, m)), van = ok.filter(Boolean).length;
      e.toggleAttribute('data-hecho', si); segs[j].toggleAttribute('data-hecho', si);
      e.querySelector('[data-dicho]')!.textContent = si ? ', hecho' : n ? `, ${van} de ${n} dominados` : '';
      e.querySelectorAll('.riel__cuads span').forEach((c, k) => c.toggleAttribute('data-ok', ok[k]));
      dominados += van;
    });
    const total = riel.querySelector('[data-dominados]'); if (total) total.textContent = String(dominados);
    if (!marcar) return;
    riel.querySelector('[data-hechos]')!.textContent = String(h.length);
    marcar.textContent = h.length === ids.length ? 'Quitar la marca de hecha' : 'Marcar la sesión como hecha';
  });
  if (sesion) marcar?.addEventListener('click', () => marcarPasos(sesion, ids, hechos().length < ids.length));

  // One page with everything, for whoever prefers to scroll. The list then follows the reader.
  const seguir = () => {
    if (!todo) return;
    let i = 0; const linea = window.innerHeight * 0.35;
    pasos.forEach((p, j) => { if (p.getBoundingClientRect().top <= linea) i = j; });
    poner(i);
  };
  let cuadro = 0;
  window.addEventListener('scroll', () => { if (todo && !cuadro) cuadro = requestAnimationFrame(() => { cuadro = 0; seguir(); }); }, { passive: true });
  const rotulo = () => { vista.textContent = todo ? 'Ver paso a paso' : 'Ver todo en una página'; };
  vista.addEventListener('click', () => {
    todo = !todo;
    if (todo) document.documentElement.dataset.vista = 'todo'; else delete document.documentElement.dataset.vista;
    try { localStorage.setItem(K_VISTA, todo ? 'todo' : 'pasos'); } catch { /* storage blocked */ }
    const i = actual; actual = -1; poner(i); rotulo();
    if (!ancha.matches) caja.open = false;
    ir(`#${ids[i]}`);
  });
  rotulo();
  riel.querySelector<HTMLElement>('[data-pie]')!.hidden = false;

  if (location.hash) ir(location.hash); if (actual < 0) poner(0);
}

// Draws the saved scores on a page. [data-meta="clave=8 otra=7"] turns .ok when any of its scores is reached;
// [data-cuenta] says how many of the squares inside its [data-grupo] are done.
import { mejores } from './progreso';
export function pinta() {
  const m = mejores();
  document.querySelectorAll<HTMLElement>('[data-meta]').forEach((el) => el.classList.toggle('ok', el.dataset.meta!.split(' ').some((x) => { const [k, v] = x.split('='); return (m[k] ?? 0) >= Number(v); })));
  document.querySelectorAll<HTMLElement>('[data-cuenta]').forEach((el) => { const g = [...el.closest('[data-grupo]')!.querySelectorAll('[data-meta]')], n = g.filter((x) => x.classList.contains('ok')).length; el.textContent = `${n} de ${g.length} dominados`; });
}
pinta(); addEventListener('examprep', pinta);

// Marks done visual challenges on the /visuales/ pages from localStorage (key mag:v1:retos).
import { RETOS_KEY, retos } from '@/config/retos';

const leer = (): string[] => { try { const v = JSON.parse(localStorage.getItem(RETOS_KEY) ?? '[]'); return Array.isArray(v) ? v : []; } catch { return []; } };

export function progresoRetos() {
  const pintar = () => {
    const hechos = new Set(leer());
    document.querySelectorAll<HTMLElement>('[data-reto]').forEach((c) => { const m = c.querySelector<HTMLElement>('[data-hecho]'); if (m) m.hidden = !hechos.has(c.dataset.reto!); });
    document.querySelectorAll<HTMLElement>('[data-progreso]').forEach((p) => {
      const ids = (p.dataset.progreso ? p.dataset.progreso.split(',') : retos.map((r) => r.id));
      const n = ids.filter((id) => hechos.has(id)).length;
      const t = p.querySelector<HTMLElement>('[data-texto]'); if (t) t.textContent = `${n} de ${ids.length}`;
      const b = p.querySelector<HTMLElement>('[data-barra]'); if (b) b.style.transform = `scaleX(${n / ids.length})`;
    });
  };
  pintar();
  window.addEventListener('reto', pintar);
}

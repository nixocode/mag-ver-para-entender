import { useRef } from 'react';
import type { Parte } from '@/data/partes';
import type { Juicio } from '@/lib/check';
import { Comprueba } from '../respuesta/Comprueba';

/** Points of an exercise worth 1, in quarters: a), b) and c) weigh the same, and it is 1 only when everything is right. */
export function puntosDe(partes: readonly Parte[], bien: Juicio['bien']): number {
  const apartados: boolean[][] = [];
  partes.forEach(([antes], i) => { if (!apartados.length || /^[a-d]\)/.test(antes)) apartados.push([]); apartados.at(-1)!.push(!!bien[i]?.every(Boolean)); });
  const x = apartados.reduce((s, a) => s + a.filter(Boolean).length / a.length, 0) / apartados.length;
  return x === 1 ? 1 : Math.min(0.75, Math.round(x * 4) / 4);
}

/** An exercise of a mock exam, corrected. The page gets its points in a "puntos" event that bubbles. */
export default function Autocorreccion({ partes }: { partes: readonly Parte[] }) {
  const caja = useRef<HTMLDivElement>(null), puntos = (v: Juicio) => puntosDe(partes, v.bien);
  return (
    <div ref={caja}>
      <Comprueba partes={partes} coletilla={(v) => ` ${puntos(v).toLocaleString('es-ES')} ${puntos(v) === 1 ? 'punto' : 'puntos'}.`}
        alCorregir={(v) => caja.current?.dispatchEvent(new CustomEvent('puntos', { bubbles: true, detail: puntos(v) }))} />
    </div>
  );
}

import { useState } from 'react';
import { mathHtml } from '@/lib/math';

/** "Encuentra el error": a wrong solution; tap the line that is wrong. */
export default function EncuentraElError({ enunciado, lineas, errorEn, explicacion }: { enunciado: string; lineas: string[]; errorEn: number; explicacion: string }) {
  const [sel, setSel] = useState<number | null>(null);
  const done = sel === errorEn;
  return (
    <div className="eee">
      <p className="eyebrow">Encuentra el error</p>
      <p dangerouslySetInnerHTML={{ __html: mathHtml(enunciado) }} />
      <ol className="eee__lines">
        {lineas.map((l, i) => (
          <li key={i}>
            <button type="button" className={`eee__line ${sel === i ? (i === errorEn ? 'is-right' : 'is-wrong') : ''}`} aria-pressed={sel === i} onClick={() => setSel(i)} disabled={done && i !== errorEn}>
              <span className="eee__n">{i + 1}.</span> <span dangerouslySetInnerHTML={{ __html: mathHtml(l) }} />
            </button>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="eee__fb">
        {sel === null ? 'Toca la línea que está mal.' : done ? <><strong>¡Eso es!</strong> <span dangerouslySetInnerHTML={{ __html: mathHtml(explicacion) }} /></> : 'Esa línea es correcta. Busca otra.'}
      </p>
    </div>
  );
}

import Plot, { type P } from '../core/Plot';
import { configs } from './configs';
import { configs2 } from './configs2';
import Guia5Pasos from './Guia5Pasos';

const all = { ...configs, ...configs2 };
export default function Host({ id, initial }: { id: string; initial?: Partial<P> }) {
  if (id === 'guia-5-pasos') return <Guia5Pasos />;
  const cfg = all[id];
  if (!cfg) return <p className="ui">Explorable «{id}» no encontrado.</p>;
  return <Plot cfg={cfg} initial={initial} />;
}

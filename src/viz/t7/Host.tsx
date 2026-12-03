import Plot, { type P } from '../core/Plot';
import { configs } from './configs';

export default function Host({ id, initial }: { id: string; initial?: Partial<P> }) {
  const cfg = configs[id];
  if (!cfg) return <p className="ui">Explorable «{id}» no encontrado.</p>;
  return <Plot cfg={cfg} initial={initial} />;
}

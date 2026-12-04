import Plot, { type PlotExtra } from '../core/Plot';
import { configs } from './configs';

export default function Host({ id, ...rest }: { id: string } & PlotExtra) {
  const cfg = configs[id];
  if (!cfg) return <p className="ui">Explorable «{id}» no encontrado.</p>;
  return <Plot cfg={cfg} {...rest} />;
}

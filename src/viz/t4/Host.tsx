import Plot, { type PlotExtra } from '../core/Plot';
import { configs } from './configs';
import SecanteTangente from './SecanteTangente';
import SecanteScrolly from './SecanteScrolly';

export default function Host({ id, ...rest }: { id: string } & PlotExtra) {
  if (id === 'secante-tangente') return <SecanteTangente />;
  if (id === 'secante-scrolly') return <SecanteScrolly />;
  const cfg = configs[id];
  if (!cfg) return <p className="ui">Explorable «{id}» no encontrado.</p>;
  return <Plot cfg={cfg} {...rest} />;
}

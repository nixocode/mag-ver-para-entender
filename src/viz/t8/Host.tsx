import Plot, { type PlotExtra } from '../core/Plot';
import { configs } from './configs';
import GaussJordan from './GaussJordan';
import ProductoMatrices from './ProductoMatrices';

export default function Host({ id, ...rest }: { id: string } & PlotExtra) {
  if (id === 'gauss-jordan') return <GaussJordan />;
  if (id === 'producto-matrices') return <ProductoMatrices />;
  const cfg = configs[id];
  if (!cfg) return <p className="ui">Explorable «{id}» no encontrado.</p>;
  return <Plot cfg={cfg} {...rest} />;
}

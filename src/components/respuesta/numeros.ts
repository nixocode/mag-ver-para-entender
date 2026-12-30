// What a number box accepts. A minus typed anywhere flips the sign, so "−" is never in the wrong place.
const menos = (s: string) => (s.match(/[-−–]/g) ?? []).length;
/** `raw`: what the input holds after a key. `antes`: the value before it. `visto`: what the input showed before it. */
export function limpia(raw: string, antes: string, visto = antes, inf = false): string {
  const neg = raw.includes('+') ? false : (menos(raw) - menos(visto)) % 2 !== 0 ? !antes.startsWith('−') : antes.startsWith('−');
  let c = raw.replace(/[^\d.,/∞]/g, '');
  if (c.includes('∞')) c = !inf ? c.replace(/∞/g, '') : antes.includes('∞') && c !== '∞' ? c.replace(/∞/g, '') : '∞';
  return (neg ? '−' : '') + c.slice(0, 9);
}
export const vacia = (v: string) => !/[\d∞]/.test(v);

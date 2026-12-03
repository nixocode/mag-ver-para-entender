import { describe, it, expect } from 'vitest';
import { comprobar, parseNumero, equivalentes, normalizeExpr } from '@/lib/check';

describe('parseNumero', () => {
  it.each([['0.5', 0.5], ['0,5', 0.5], ['1/2', 0.5], ['15 000', 15000], ['1.234,5', 1234.5], ['−3', -3], ['50%', 0.5], ['4500 €', 4500]])('%s → %d', (s, v) => {
    expect(parseNumero(s)).toBeCloseTo(v);
  });
  it('keeps % when the unit is %', () => expect(parseNumero('80%', '%')).toBe(80));
  it('rejects garbage', () => expect(parseNumero('hola')).toBeNull());
});

describe('expressions', () => {
  it('normalises student notation', () => expect(normalizeExpr('3x²·Ln(x) + C')).toBe('3x^(2)*log(x) '));
  it('accepts equivalent forms', () => expect(equivalentes('2*x*(x-1)', '2*x^2 - 2*x', ['x'])).toBe(true));
  it('accepts implicit multiplication and superscripts', () => expect(equivalentes('10x(x²+1)⁴', '10*x*(x^2 + 1)^4', ['x'])).toBe(true));
  it('rejects non-equivalent', () => expect(equivalentes('2x', '2*x + 1', ['x'])).toBe(false));
  it('antiderivatives: any constant, warns on missing +C', () => {
    const r = { tipo: 'expresion' as const, valor: '(3*x^2 + 1)^5/5', variables: ['x'] };
    const v1 = comprobar('(3x^2+1)^5/5 + 7', r, [], { primitiva: true });
    expect(v1.ok).toBe(true); expect(v1.aviso).toMatch(/\+ C/);
    expect(comprobar('(3x^2+1)^5/5 + C', r, [], { primitiva: true })).toEqual({ ok: true, aviso: undefined });
  });
});

describe('comprobar', () => {
  const e56 = { tipo: 'numero' as const, valor: 15000, tolerancia: 0.01 };
  const diags = [{ valor: 22500, mensaje: 'tercer tramo' }, { valor: '(-inf,3]', mensaje: 'signo' }];
  it('numbers within tolerance', () => expect(comprobar('15 000', e56).ok).toBe(true));
  it('diagnostic message on a known wrong value', () => expect(comprobar('22500', e56, diags)).toEqual({ ok: false, mensaje: 'tercer tramo' }));
  it('never reveals the answer on a wrong attempt', () => expect(comprobar('1', e56).mensaje).not.toMatch(/15/));
  it('intervals ignore notation', () => {
    const r = { tipo: 'intervalo' as const, valor: '(-inf,-3) U (4,inf)' };
    expect(comprobar('(-∞, -3) ∪ (4, +∞)', r).ok).toBe(true);
    expect(comprobar('[3, inf)', { tipo: 'intervalo', valor: '[3,inf)' }).ok).toBe(true);
    expect(comprobar('(-inf,3]', { tipo: 'intervalo', valor: '[3,inf)' }, diags).mensaje).toBe('signo');
  });
  it('sets in any order', () => expect(comprobar('-1/3; 2', { tipo: 'conjunto', valor: ['2', '-1/3'] }).ok).toBe(true));
  it('matrices row by row', () => expect(comprobar('6 -3\n12 3', { tipo: 'matriz', valor: [[6, -3], [12, 3]], tolerancia: 1e-6 }).ok).toBe(true));
  it('options', () => expect(comprobar('2', { tipo: 'opcion', opciones: ['SCD', 'SCI', 'SI'], correcta: 2 }).ok).toBe(true));
});

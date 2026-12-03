import { describe, it, expect } from 'vitest';
import { slope, lectura, readUrlState } from '@/viz/t4/SecanteTangente';
import { ratio } from '../../scripts/check-contrast.ts';

describe('secante-tangente', () => {
  it.each([[2.5, 3.5], [2, 3], [1.5, 2.5], [1.25, 2.25], [1.1, 2.1], [1.01, 2.01]])('slope at x_Q=%d is %d (teacher table)', (x, m) => expect(slope(x)).toBeCloseTo(m, 10));
  it('limit at P is 2', () => expect(slope(1)).toBe(2));
  it('lectura describes the state', () => {
    expect(lectura({ q: 2.5, showTangent: false })).toContain('pendiente 3.500');
    expect(lectura({ q: 1, showTangent: false })).toContain('f′(1) = 2');
  });
  it('deep link parsing', () => {
    expect(readUrlState('?viz=secante-tangente&x=1.2')).toEqual({ q: 1.2 });
    expect(readUrlState('?viz=otra&x=1.2')).toEqual({});
    expect(readUrlState('?viz=secante-tangente&x=99')).toEqual({});
  });
});
describe('contrast helper', () => { it('white on black is 21:1', () => expect(ratio('#FFFFFF', '#000000')).toBeCloseTo(21)); });

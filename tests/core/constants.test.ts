import { describe, expect, it } from 'vitest';
import { EPSILON, approxEqual, clamp, isFiniteNumber } from '../../src/core/constants.ts';

describe('core/constants', () => {
  it('defines a positive EPSILON tolerance', () => {
    expect(EPSILON).toBeGreaterThan(0);
    expect(EPSILON).toBeLessThan(1e-6);
  });

  it('validates finite numbers accurately', () => {
    expect(isFiniteNumber(0)).toBe(true);
    expect(isFiniteNumber(-42.5)).toBe(true);
    expect(isFiniteNumber(Number.NaN)).toBe(false);
    expect(isFiniteNumber(Number.POSITIVE_INFINITY)).toBe(false);
    expect(isFiniteNumber(Number.NEGATIVE_INFINITY)).toBe(false);
  });

  it('checks approximate equality within default and custom tolerances', () => {
    expect(approxEqual(0.1 + 0.2, 0.3)).toBe(true);
    expect(approxEqual(1, 1 + 1e-5)).toBe(false);
    expect(approxEqual(1, 1.005, 0.01)).toBe(true);
    expect(approxEqual(Number.NaN, 1)).toBe(false);
    expect(approxEqual(1, Number.POSITIVE_INFINITY)).toBe(false);
  });

  it('rejects negative or non-finite tolerances in approxEqual', () => {
    expect(() => approxEqual(1, 1, -1e-6)).toThrow(RangeError);
    expect(() => approxEqual(1, 1, Number.NaN)).toThrow(RangeError);
    expect(() => approxEqual(1, 1, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('clamps finite values into [min, max]', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-3, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
    expect(clamp(0, 0, 0)).toBe(0);
  });

  it('rejects invalid bounds or non-finite inputs in clamp', () => {
    expect(() => clamp(Number.NaN, 0, 1)).toThrow(RangeError);
    expect(() => clamp(0, Number.NEGATIVE_INFINITY, 1)).toThrow(RangeError);
    expect(() => clamp(0, 0, Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => clamp(5, 10, 0)).toThrow(RangeError);
  });
});

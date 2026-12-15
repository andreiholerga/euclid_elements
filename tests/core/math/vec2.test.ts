import { describe, expect, it } from 'vitest';
import { add, distance, length, lengthSq, negate, scale, sub, vec2 } from '../../../src/core/math/vec2.ts';

describe('core/math/vec2', () => {
  it('constructs immutable finite vectors and rejects non-finite coordinates', () => {
    const v = vec2(3, -4);
    expect(v).toEqual({ x: 3, y: -4 });
    expect(Object.isFrozen(v)).toBe(true);
    expect(() => vec2(Number.NaN, 0)).toThrow(RangeError);
    expect(() => vec2(0, Number.POSITIVE_INFINITY)).toThrow(RangeError);
  });

  it('adds two vectors', () => {
    expect(add(vec2(2, 5), vec2(-1, 3))).toEqual({ x: 1, y: 8 });
  });

  it('subtracts two vectors', () => {
    expect(sub(vec2(2, 5), vec2(-1, 3))).toEqual({ x: 3, y: 2 });
  });

  it('scales and negates vectors while rejecting non-finite scalars', () => {
    expect(scale(vec2(2, -3), 2.5)).toEqual({ x: 5, y: -7.5 });
    expect(negate(vec2(2, -3))).toEqual({ x: -2, y: 3 });
    expect(() => scale(vec2(1, 1), Number.NaN)).toThrow(RangeError);
  });

  it('computes squared length, length, and distance between points', () => {
    expect(lengthSq(vec2(3, 4))).toBe(25);
    expect(length(vec2(3, 4))).toBe(5);
    expect(distance(vec2(1, 2), vec2(4, 6))).toBe(5);
  });
});

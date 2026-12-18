import { describe, expect, it } from 'vitest';
import { approxEqual } from '../../../src/core/constants.ts';
import {
  add,
  angleBetween,
  cross,
  distance,
  dot,
  length,
  lengthSq,
  lerp,
  midpoint,
  negate,
  normalize,
  perp,
  rotate,
  scale,
  sub,
  vec2,
  vec2Equals,
} from '../../../src/core/math/vec2.ts';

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

  it('computes dot and 2D scalar cross products', () => {
    const a = vec2(3, 4);
    const b = vec2(-4, 3);
    expect(dot(a, b)).toBe(0);
    expect(cross(a, b)).toBe(25);
    expect(cross(b, a)).toBe(-25);
  });

  it('normalizes vectors, computes perpendiculars, and compares approximately', () => {
    expect(vec2Equals(normalize(vec2(3, 4)), vec2(0.6, 0.8))).toBe(true);
    expect(() => normalize(vec2(0, 0))).toThrow(RangeError);
    expect(perp(vec2(3, 4))).toEqual({ x: -4, y: 3 });
    expect(vec2Equals(vec2(0.1 + 0.2, 1), vec2(0.3, 1))).toBe(true);
    expect(vec2Equals(vec2(1, 2), vec2(1, 2.01), 0.05)).toBe(true);
    expect(vec2Equals(vec2(1, 2), vec2(1, 3))).toBe(false);
  });

  it('rotates, linearly interpolates, computes midpoints, and measures angleBetween', () => {
    expect(vec2Equals(rotate(vec2(1, 0), Math.PI / 2), vec2(0, 1))).toBe(true);
    expect(vec2Equals(rotate(vec2(3, 1), Math.PI, vec2(1, 1)), vec2(-1, 1))).toBe(true);
    expect(() => rotate(vec2(1, 0), Number.NaN)).toThrow(RangeError);

    expect(vec2Equals(lerp(vec2(0, 0), vec2(10, 20), 0.25), vec2(2.5, 5))).toBe(true);
    expect(vec2Equals(midpoint(vec2(-2, 4), vec2(6, 10)), vec2(2, 7))).toBe(true);
    expect(() => lerp(vec2(0, 0), vec2(1, 1), Number.NaN)).toThrow(RangeError);

    expect(approxEqual(angleBetween(vec2(2, 0), vec2(0, 3)), Math.PI / 2)).toBe(true);
    expect(approxEqual(angleBetween(vec2(1, 1), vec2(-2, -2)), Math.PI)).toBe(true);
    expect(() => angleBetween(vec2(0, 0), vec2(1, 0))).toThrow(RangeError);
    expect(() => angleBetween(vec2(1, 0), vec2(0, 0))).toThrow(RangeError);
  });
});

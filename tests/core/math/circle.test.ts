import { describe, expect, it } from 'vitest';
import {
  assertValidCircle,
  circle,
  circleEquals,
  circleFromPoints,
  isPointOnCircle,
  pointOnCircle,
} from '../../../src/core/math/circle.ts';
import { vec2, vec2Equals } from '../../../src/core/math/vec2.ts';

describe('core/math/circle', () => {
  it('constructs an immutable circle and freezes unfrozen center inputs', () => {
    const unfrozenCenter = { x: 2, y: -3 };
    const c = circle(unfrozenCenter, 5);
    expect(c.center).toEqual({ x: 2, y: -3 });
    expect(c.radius).toBe(5);
    expect(Object.isFrozen(c)).toBe(true);
    expect(Object.isFrozen(c.center)).toBe(true);

    const frozen = vec2(1, 2);
    const c2 = circle(frozen, 4);
    expect(c2.center).toBe(frozen);
  });

  it('rejects non-finite centers and non-positive or non-finite radii', () => {
    expect(() => circle({ x: Number.NaN, y: 0 }, 3)).toThrow(RangeError);
    expect(() => circle(vec2(0, 0), 0)).toThrow(RangeError);
    expect(() => circle(vec2(0, 0), -2)).toThrow(RangeError);
    expect(() => circle(vec2(0, 0), Number.POSITIVE_INFINITY)).toThrow(RangeError);
    expect(() => circle(vec2(0, 0), Number.NaN)).toThrow(RangeError);
    expect(() => assertValidCircle({ center: vec2(0, 0), radius: 1e-12 })).toThrow(RangeError);
  });

  it('constructs a circle from center and rim point (Postulate 3)', () => {
    const c = circleFromPoints(vec2(1, 1), vec2(4, 5));
    expect(c.center).toEqual({ x: 1, y: 1 });
    expect(c.radius).toBe(5);
    expect(() => circleFromPoints(vec2(2, 2), vec2(2, 2))).toThrow(RangeError);
  });

  it('evaluates points on circumference and checks membership', () => {
    const c = circle(vec2(1, -2), 3);
    const east = pointOnCircle(c, 0);
    const north = pointOnCircle(c, Math.PI / 2);
    expect(vec2Equals(east, vec2(4, -2))).toBe(true);
    expect(vec2Equals(north, vec2(1, 1))).toBe(true);
    expect(isPointOnCircle(c, east)).toBe(true);
    expect(isPointOnCircle(c, north)).toBe(true);
    expect(isPointOnCircle(c, vec2(1, 1.01), 0.02)).toBe(true);
    expect(isPointOnCircle(c, vec2(1, 2))).toBe(false);
    expect(() => pointOnCircle(c, Number.NaN)).toThrow(RangeError);
  });

  it('compares circles with tolerance', () => {
    const a = circle(vec2(0.1 + 0.2, 1), 2);
    const b = circle(vec2(0.3, 1), 2);
    const c = circle(vec2(0.3, 1), 2.5);
    const d = circle(vec2(1, 1), 2);
    expect(circleEquals(a, b)).toBe(true);
    expect(circleEquals(b, c)).toBe(false);
    expect(circleEquals(b, d)).toBe(false);
    expect(circleEquals(b, c, 0.6)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { approxEqual } from '../../../src/core/constants.ts';
import {
  angleAtVertex,
  areCollinear,
  assertValidLine,
  distanceToLine,
  isPointOnLine,
  line,
  lineDirection,
  lineLength,
  projectPointOntoLine,
  reflectPointAcrossLine,
  signedDistanceToLine,
  triangleArea,
} from '../../../src/core/math/line.ts';
import { vec2, vec2Equals } from '../../../src/core/math/vec2.ts';

describe('core/math/line', () => {
  it('constructs an immutable line and rejects invalid or coincident endpoints', () => {
    const p1 = { x: 1, y: 2 };
    const p2 = { x: 4, y: 6 };
    const l = line(p1, p2);
    expect(l.p1).toEqual({ x: 1, y: 2 });
    expect(l.p2).toEqual({ x: 4, y: 6 });
    expect(Object.isFrozen(l)).toBe(true);
    expect(Object.isFrozen(l.p1)).toBe(true);
    expect(Object.isFrozen(l.p2)).toBe(true);

    const frozenA = vec2(0, 0);
    const frozenB = vec2(3, 4);
    const l2 = line(frozenA, frozenB);
    expect(l2.p1).toBe(frozenA);
    expect(l2.p2).toBe(frozenB);

    expect(() => line(vec2(2, 2), vec2(2, 2))).toThrow(RangeError);
    expect(() => line({ x: Number.NaN, y: 0 }, vec2(1, 0))).toThrow(RangeError);
    expect(() => assertValidLine({ p1: vec2(0, 0), p2: vec2(1e-12, 0) })).toThrow(RangeError);
  });

  it('computes direction, length, signed/unsigned distance, and line membership', () => {
    const l = line(vec2(1, 1), vec2(4, 5));
    expect(lineLength(l)).toBe(5);
    expect(vec2Equals(lineDirection(l), vec2(0.6, 0.8))).toBe(true);

    const horiz = line(vec2(0, 0), vec2(10, 0));
    expect(signedDistanceToLine(horiz, vec2(3, 4))).toBe(4);
    expect(signedDistanceToLine(horiz, vec2(3, -4))).toBe(-4);
    expect(distanceToLine(horiz, vec2(3, -4))).toBe(4);

    expect(isPointOnLine(horiz, vec2(25, 0))).toBe(true);
    expect(isPointOnLine(horiz, vec2(25, 0.01), 0.02)).toBe(true);
    expect(isPointOnLine(horiz, vec2(25, 1))).toBe(false);
    expect(() => isPointOnLine(horiz, vec2(0, 0), -1)).toThrow(RangeError);
    expect(() => isPointOnLine(horiz, vec2(0, 0), Number.NaN)).toThrow(RangeError);
  });

  it('checks collinearity including degenerate and tolerance cases', () => {
    expect(areCollinear(vec2(0, 0), vec2(2, 4), vec2(-3, -6))).toBe(true);
    expect(areCollinear(vec2(0, 0), vec2(0, 0), vec2(5, 7))).toBe(true);
    expect(areCollinear(vec2(0, 0), vec2(2, 0), vec2(1, 0.01))).toBe(false);
    expect(areCollinear(vec2(0, 0), vec2(2, 0), vec2(1, 0.01), 0.02)).toBe(true);
    expect(() => areCollinear(vec2(0, 0), vec2(1, 0), vec2(2, 0), -0.1)).toThrow(RangeError);
    expect(() => areCollinear(vec2(0, 0), vec2(1, 0), vec2(2, 0), Number.NaN)).toThrow(RangeError);
  });

  it('computes triangle area cleanly for non-degenerate and degenerate triangles', () => {
    expect(triangleArea(vec2(0, 0), vec2(4, 0), vec2(0, 3))).toBe(6);
    expect(triangleArea(vec2(0, 0), vec2(0, 3), vec2(4, 0))).toBe(6);
    expect(triangleArea(vec2(1, 1), vec2(3, 3), vec2(5, 5))).toBe(0);
  });

  it('computes interior angles at a vertex and rejects zero-length rays', () => {
    expect(approxEqual(angleAtVertex(vec2(1, 0), vec2(0, 0), vec2(0, 1)), Math.PI / 2)).toBe(true);
    expect(approxEqual(angleAtVertex(vec2(2, 0), vec2(0, 0), vec2(5, 0)), 0)).toBe(true);
    expect(approxEqual(angleAtVertex(vec2(2, 0), vec2(0, 0), vec2(-3, 0)), Math.PI)).toBe(true);

    // 60 degrees in an equilateral triangle
    const top = vec2(0.5, Math.sqrt(3) / 2);
    expect(approxEqual(angleAtVertex(vec2(1, 0), vec2(0, 0), top), Math.PI / 3)).toBe(true);

    expect(() => angleAtVertex(vec2(0, 0), vec2(0, 0), vec2(1, 0))).toThrow(RangeError);
    expect(() => angleAtVertex(vec2(1, 0), vec2(0, 0), vec2(0, 0))).toThrow(RangeError);
  });

  it('projects and reflects points across a line', () => {
    const diag = line(vec2(0, 0), vec2(3, 3));
    const p = vec2(0, 4);
    const proj = projectPointOntoLine(diag, p);
    const refl = reflectPointAcrossLine(diag, p);

    expect(vec2Equals(proj, vec2(2, 2))).toBe(true);
    expect(vec2Equals(refl, vec2(4, 0))).toBe(true);
    expect(isPointOnLine(diag, proj)).toBe(true);
  });
});

import { describe, expect, it } from 'vitest';
import { approxEqual } from '../../../src/core/constants.ts';
import { circle, circleFromPoints, isPointOnCircle } from '../../../src/core/math/circle.ts';
import {
  extendSegment,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
} from '../../../src/core/math/intersections.ts';
import { areCollinear, isPointOnLine, line, lineLength } from '../../../src/core/math/line.ts';
import { distance, vec2, vec2Equals } from '../../../src/core/math/vec2.ts';

describe('core/math/intersections', () => {
  it('detects disjoint, nested, concentric, and coincident circles', () => {
    const c1 = circle(vec2(0, 0), 3);
    const far = circle(vec2(10, 0), 2);
    expect(intersectCircles(c1, far)).toEqual({ kind: 'none', points: [] });

    const inner = circle(vec2(0.5, 0), 1);
    expect(intersectCircles(c1, inner)).toEqual({ kind: 'none', points: [] });

    const concentricDiff = circle(vec2(0, 0), 5);
    expect(intersectCircles(c1, concentricDiff)).toEqual({ kind: 'none', points: [] });

    const coincident = circle(vec2(0, 0), 3);
    expect(intersectCircles(c1, coincident)).toEqual({ kind: 'coincident', points: [] });
  });

  it('computes external and internal tangency points', () => {
    const c1 = circle(vec2(0, 0), 3);
    const ext = circle(vec2(5, 0), 2);
    const extRes = intersectCircles(c1, ext);
    expect(extRes.kind).toBe('tangent');
    expect(extRes.points).toHaveLength(1);
    expect(vec2Equals(extRes.points[0], vec2(3, 0))).toBe(true);

    const internal = circle(vec2(1, 0), 2);
    const intRes = intersectCircles(c1, internal);
    expect(intRes.kind).toBe('tangent');
    expect(intRes.points).toHaveLength(1);
    expect(vec2Equals(intRes.points[0], vec2(3, 0))).toBe(true);

    const nearExt = circle(vec2(5 + 1e-12, 0), 2);
    const nearRes = intersectCircles(c1, nearExt);
    expect(nearRes.kind).toBe('tangent');
    expect(nearRes.points).toHaveLength(1);
    expect(vec2Equals(nearRes.points[0], vec2(3, 0))).toBe(true);
  });

  it('computes two intersection points for overlapping circles', () => {
    const c1 = circle(vec2(0, 0), 5);
    const c2 = circle(vec2(6, 0), 5);
    const res = intersectCircles(c1, c2);
    expect(res.kind).toBe('two');
    expect(res.points).toHaveLength(2);
    expect(vec2Equals(res.points[0], vec2(3, 4))).toBe(true);
    expect(vec2Equals(res.points[1], vec2(3, -4))).toBe(true);
    expect(Object.isFrozen(res)).toBe(true);
    expect(Object.isFrozen(res.points)).toBe(true);
  });

  it('constructs an equilateral triangle via Euclid Book I Proposition 1', () => {
    const a = vec2(1, 2);
    const b = vec2(5, 5);
    const baseLen = distance(a, b);
    expect(baseLen).toBe(5);

    const circleA = circleFromPoints(a, b);
    const circleB = circleFromPoints(b, a);
    const res = intersectCircles(circleA, circleB);

    expect(res.kind).toBe('two');
    expect(res.points).toHaveLength(2);

    for (const apex of res.points) {
      expect(isPointOnCircle(circleA, apex)).toBe(true);
      expect(isPointOnCircle(circleB, apex)).toBe(true);
      expect(approxEqual(distance(a, apex), baseLen)).toBe(true);
      expect(approxEqual(distance(b, apex), baseLen)).toBe(true);
    }
  });

  it('validates circles and tolerance arguments for intersectCircles', () => {
    const valid = circle(vec2(0, 0), 2);
    const invalid = { center: vec2(0, 0), radius: -1 };
    expect(() => intersectCircles(invalid, valid)).toThrow(RangeError);
    expect(() => intersectCircles(valid, invalid)).toThrow(RangeError);
    expect(() => intersectCircles(valid, valid, -0.1)).toThrow(RangeError);
    expect(() => intersectCircles(valid, valid, Number.NaN)).toThrow(RangeError);
  });

  it('extends a segment continuously past its second endpoint (Postulate 2)', () => {
    const seg = line(vec2(1, 2), vec2(4, 6));
    const extended = extendSegment(seg, 10);
    expect(vec2Equals(extended.p1, seg.p1)).toBe(true);
    expect(vec2Equals(extended.p2, vec2(10, 14))).toBe(true);
    expect(approxEqual(lineLength(extended), 15)).toBe(true);
    expect(areCollinear(seg.p1, seg.p2, extended.p2)).toBe(true);

    expect(() => extendSegment(seg, 0)).toThrow(RangeError);
    expect(() => extendSegment(seg, -3)).toThrow(RangeError);
    expect(() => extendSegment(seg, Number.NaN)).toThrow(RangeError);
  });

  it('computes line-circle intersections (none, tangent, secant) sorted along line direction', () => {
    const c = circle(vec2(0, 0), 5);

    const miss = intersectLineCircle(line(vec2(-2, 6), vec2(2, 6)), c);
    expect(miss).toEqual({ kind: 'none', points: [] });

    const tangent = intersectLineCircle(line(vec2(-3, 5), vec2(3, 5)), c);
    expect(tangent.kind).toBe('tangent');
    expect(tangent.points).toHaveLength(1);
    expect(vec2Equals(tangent.points[0], vec2(0, 5))).toBe(true);

    const nearTangent = intersectLineCircle(line(vec2(-3, 5 + 1e-12), vec2(3, 5 + 1e-12)), c);
    expect(nearTangent.kind).toBe('tangent');
    expect(nearTangent.points).toHaveLength(1);

    const secant = intersectLineCircle(line(vec2(0, 3), vec2(2, 3)), c);
    expect(secant.kind).toBe('two');
    expect(secant.points).toHaveLength(2);
    expect(vec2Equals(secant.points[0], vec2(-4, 3))).toBe(true);
    expect(vec2Equals(secant.points[1], vec2(4, 3))).toBe(true);
    for (const pt of secant.points) {
      expect(isPointOnCircle(c, pt)).toBe(true);
      expect(isPointOnLine(line(vec2(0, 3), vec2(2, 3)), pt)).toBe(true);
    }

    expect(() => intersectLineCircle(line(vec2(0, 0), vec2(1, 0)), c, -1)).toThrow(RangeError);
    expect(() => intersectLineCircle(line(vec2(0, 0), vec2(1, 0)), c, Number.NaN)).toThrow(RangeError);
  });

  it('computes line-line intersections for intersecting, parallel, and coincident lines', () => {
    const l1 = line(vec2(0, 0), vec2(4, 4));
    const l2 = line(vec2(0, 4), vec2(4, 0));
    const hit = intersectLines(l1, l2);
    expect(hit.kind).toBe('intersecting');
    expect(hit.point).not.toBeNull();
    expect(vec2Equals(hit.point!, vec2(2, 2))).toBe(true);

    const parallel = intersectLines(line(vec2(0, 0), vec2(2, 2)), line(vec2(0, 2), vec2(2, 4)));
    expect(parallel).toEqual({ kind: 'none', point: null });

    const coincident = intersectLines(line(vec2(0, 0), vec2(2, 2)), line(vec2(5, 5), vec2(8, 8)));
    expect(coincident).toEqual({ kind: 'coincident', point: null });

    expect(() => intersectLines(l1, l2, -1)).toThrow(RangeError);
    expect(() => intersectLines(l1, l2, Number.NaN)).toThrow(RangeError);
  });
});

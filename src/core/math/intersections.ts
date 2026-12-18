import { EPSILON, approxEqual, isFiniteNumber } from '../constants.ts';
import { type Circle, assertValidCircle } from './circle.ts';
import { type Line, assertValidLine, distanceToLine, line, lineDirection } from './line.ts';
import { determinant, mat2, solveLinear2x2 } from './mat2.ts';
import { type Vec2, add, distance, dot, length, perp, scale, sub } from './vec2.ts';

/**
 * Classification of the intersection between two Euclidean circles.
 *
 * - `'none'`: Disjoint, nested, or distinct concentric circles (0 points).
 * - `'tangent'`: Externally or internally tangent circles (1 point).
 * - `'two'`: Properly intersecting circles (2 distinct points).
 * - `'coincident'`: Identical center and radius (infinite overlap; `points` is empty).
 */
export type CircleIntersectionKind = 'none' | 'tangent' | 'two' | 'coincident';

/**
 * Result returned by {@link intersectCircles}.
 */
export interface CircleIntersectionResult {
  readonly kind: CircleIntersectionKind;
  readonly points: readonly Vec2[];
}

/**
 * Classification of the intersection between an infinite Euclidean line and a circle.
 *
 * - `'none'`: Line does not meet the circle (0 points).
 * - `'tangent'`: Line touches the circle at a single point (1 point).
 * - `'two'`: Secant line cuts the circle at two points ordered along the line's direction.
 */
export type LineCircleIntersectionKind = 'none' | 'tangent' | 'two';

/**
 * Result returned by {@link intersectLineCircle}.
 */
export interface LineCircleIntersectionResult {
  readonly kind: LineCircleIntersectionKind;
  readonly points: readonly Vec2[];
}

/**
 * Classification of the intersection between two infinite Euclidean lines.
 *
 * - `'none'`: Distinct parallel lines (0 points).
 * - `'intersecting'`: Lines meet at a unique point.
 * - `'coincident'`: Same infinite line (infinite overlap; `point` is `null`).
 */
export type LineIntersectionKind = 'none' | 'intersecting' | 'coincident';

/**
 * Result returned by {@link intersectLines}.
 */
export interface LineIntersectionResult {
  readonly kind: LineIntersectionKind;
  readonly point: Vec2 | null;
}

/**
 * Produces (extends) a finite straight line segment continuously past `segment.p2`
 * by a strictly positive distance (Euclid Postulate 2).
 *
 * @param segment - Valid base segment to extend.
 * @param extensionDistance - Strictly positive extension length (`> EPSILON`).
 * @returns Frozen {@link Line} from `segment.p1` to the extended endpoint.
 * @throws {RangeError} If `segment` is invalid or `extensionDistance` is non-finite or `<= EPSILON`.
 */
export function extendSegment(segment: Line, extensionDistance: number): Line {
  assertValidLine(segment);
  if (!isFiniteNumber(extensionDistance) || extensionDistance <= EPSILON) {
    throw new RangeError('Extension distance must be a finite strictly positive number.');
  }
  const dir = lineDirection(segment);
  const extendedEnd = add(segment.p2, scale(dir, extensionDistance));
  return line(segment.p1, extendedEnd);
}

/**
 * Computes the compass-compass intersection points of two Euclidean circles.
 *
 * Given two circles `(c1.center, r1)` and `(c2.center, r2)` with center separation `d`,
 * resolves whether the circles are coincident, disjoint/nested, tangent (1 point), or
 * intersect at two points ordered along `+perp(u)` and `-perp(u)` where `u` is the unit
 * vector from `c1.center` to `c2.center`.
 *
 * @param c1 - First circle.
 * @param c2 - Second circle.
 * @param tolerance - Geometric tolerance for tangency and coincidence checks (defaults to {@link EPSILON}).
 * @returns Frozen {@link CircleIntersectionResult} describing the intersection kind and points.
 * @throws {RangeError} If either circle is invalid or `tolerance` is negative or non-finite.
 */
export function intersectCircles(
  c1: Circle,
  c2: Circle,
  tolerance: number = EPSILON,
): CircleIntersectionResult {
  assertValidCircle(c1);
  assertValidCircle(c2);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }

  const delta = sub(c2.center, c1.center);
  const d = length(delta);

  if (d <= tolerance) {
    if (approxEqual(c1.radius, c2.radius, tolerance)) {
      return Object.freeze({ kind: 'coincident', points: Object.freeze([]) });
    }
    return Object.freeze({ kind: 'none', points: Object.freeze([]) });
  }

  const sumR = c1.radius + c2.radius;
  const diffR = Math.abs(c1.radius - c2.radius);

  if (d > sumR + tolerance || d < diffR - tolerance) {
    return Object.freeze({ kind: 'none', points: Object.freeze([]) });
  }

  const a = (c1.radius * c1.radius - c2.radius * c2.radius + d * d) / (2 * d);
  const hSq = c1.radius * c1.radius - a * a;
  const unit = scale(delta, 1 / d);
  const base = add(c1.center, scale(unit, a));
  const h = Math.sqrt(Math.max(0, hSq));

  if (h <= tolerance) {
    return Object.freeze({ kind: 'tangent', points: Object.freeze([base]) });
  }

  const offset = scale(perp(unit), h);
  const p1 = add(base, offset);
  const p2 = sub(base, offset);
  return Object.freeze({ kind: 'two', points: Object.freeze([p1, p2]) });
}

/**
 * Computes the intersection points of the infinite line passing through `l` and circle `c`.
 *
 * When two points exist, they are returned in increasing order of signed parameter along
 * `lineDirection(l)` (`p1` before `p2` along `l.p1 -> l.p2`).
 *
 * @param l - Valid line defining the infinite straight line.
 * @param c - Valid circle.
 * @param tolerance - Geometric tolerance for tangency checks (defaults to {@link EPSILON}).
 * @returns Frozen {@link LineCircleIntersectionResult}.
 * @throws {RangeError} If `l`, `c`, or `tolerance` is invalid.
 */
export function intersectLineCircle(
  l: Line,
  c: Circle,
  tolerance: number = EPSILON,
): LineCircleIntersectionResult {
  assertValidLine(l);
  assertValidCircle(c);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }

  const dir = lineDirection(l);
  const tProj = dot(sub(c.center, l.p1), dir);
  const closest = add(l.p1, scale(dir, tProj));
  const perpDist = distance(closest, c.center);

  if (perpDist > c.radius + tolerance) {
    return Object.freeze({ kind: 'none', points: Object.freeze([]) });
  }

  const hSq = c.radius * c.radius - perpDist * perpDist;
  const h = Math.sqrt(Math.max(0, hSq));

  if (h <= tolerance) {
    return Object.freeze({ kind: 'tangent', points: Object.freeze([closest]) });
  }

  const p1 = add(closest, scale(dir, -h));
  const p2 = add(closest, scale(dir, h));
  return Object.freeze({ kind: 'two', points: Object.freeze([p1, p2]) });
}

/**
 * Computes the intersection of two infinite Euclidean lines passing through `l1` and `l2`
 * using the 2×2 linear system solver {@link solveLinear2x2}.
 *
 * @param l1 - First line.
 * @param l2 - Second line.
 * @param tolerance - Tolerance for parallel/coincident detection (defaults to {@link EPSILON}).
 * @returns Frozen {@link LineIntersectionResult}.
 * @throws {RangeError} If either line or `tolerance` is invalid.
 */
export function intersectLines(
  l1: Line,
  l2: Line,
  tolerance: number = EPSILON,
): LineIntersectionResult {
  assertValidLine(l1);
  assertValidLine(l2);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }

  const u1 = lineDirection(l1);
  const u2 = lineDirection(l2);
  const system = mat2(u1.x, -u2.x, u1.y, -u2.y);

  if (Math.abs(determinant(system)) <= tolerance) {
    if (distanceToLine(l1, l2.p1) <= tolerance) {
      return Object.freeze({ kind: 'coincident', point: null });
    }
    return Object.freeze({ kind: 'none', point: null });
  }

  const params = solveLinear2x2(system, sub(l2.p1, l1.p1), tolerance);
  const point = add(l1.p1, scale(u1, params.x));
  return Object.freeze({ kind: 'intersecting', point });
}

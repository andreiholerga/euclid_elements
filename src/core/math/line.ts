import { EPSILON, isFiniteNumber } from '../constants.ts';
import {
  type Vec2,
  add,
  assertFiniteVec2,
  cross,
  distance,
  dot,
  length,
  normalize,
  scale,
  sub,
  vec2,
} from './vec2.ts';

/**
 * Immutable Euclidean line (and finite segment) defined by two distinct finite points.
 */
export interface Line {
  readonly p1: Vec2;
  readonly p2: Vec2;
}

/**
 * Validates that a {@link Line} has two finite, distinct endpoints.
 *
 * @param l - Line to validate.
 * @throws {RangeError} If either endpoint is non-finite or the endpoints coincide (`distance <= EPSILON`).
 */
export function assertValidLine(l: Line): void {
  assertFiniteVec2(l.p1);
  assertFiniteVec2(l.p2);
  if (distance(l.p1, l.p2) <= EPSILON) {
    throw new RangeError('Line endpoints must be distinct.');
  }
}

/**
 * Creates a validated, immutable Euclidean line passing through `p1` and `p2`.
 *
 * @param p1 - First point on the line.
 * @param p2 - Second distinct point on the line.
 * @returns Frozen {@link Line}.
 * @throws {RangeError} If either endpoint is non-finite or `p1` and `p2` coincide.
 */
export function line(p1: Vec2, p2: Vec2): Line {
  assertFiniteVec2(p1);
  assertFiniteVec2(p2);
  const frozenP1 = Object.isFrozen(p1) ? p1 : vec2(p1.x, p1.y);
  const frozenP2 = Object.isFrozen(p2) ? p2 : vec2(p2.x, p2.y);
  const l: Line = { p1: frozenP1, p2: frozenP2 };
  assertValidLine(l);
  return Object.freeze(l);
}

/**
 * Returns the unit direction vector pointing from `l.p1` toward `l.p2`.
 *
 * @param l - Valid line.
 * @returns Unit {@link Vec2} direction vector.
 * @throws {RangeError} If `l` is invalid.
 */
export function lineDirection(l: Line): Vec2 {
  assertValidLine(l);
  return normalize(sub(l.p2, l.p1));
}

/**
 * Computes the Euclidean segment length between `l.p1` and `l.p2`.
 *
 * @param l - Valid line.
 * @returns Distance between `l.p1` and `l.p2`.
 * @throws {RangeError} If `l` is invalid.
 */
export function lineLength(l: Line): number {
  assertValidLine(l);
  return distance(l.p1, l.p2);
}

/**
 * Computes the signed perpendicular distance from `point` to the infinite line `l`.
 * Positive when `point` lies to the left of `l.p1 -> l.p2`, negative to the right.
 *
 * @param l - Valid line.
 * @param point - Query point.
 * @returns Signed perpendicular distance.
 * @throws {RangeError} If `l` or `point` is invalid.
 */
export function signedDistanceToLine(l: Line, point: Vec2): number {
  assertFiniteVec2(point);
  const dir = lineDirection(l);
  return cross(dir, sub(point, l.p1));
}

/**
 * Computes the unsigned perpendicular distance from `point` to the infinite line `l`.
 *
 * @param l - Valid line.
 * @param point - Query point.
 * @returns Non-negative perpendicular distance.
 * @throws {RangeError} If `l` or `point` is invalid.
 */
export function distanceToLine(l: Line, point: Vec2): number {
  return Math.abs(signedDistanceToLine(l, point));
}

/**
 * Checks whether `point` lies on the infinite line `l` within `tolerance`.
 *
 * @param l - Valid line.
 * @param point - Point to test.
 * @param tolerance - Maximum perpendicular deviation (defaults to {@link EPSILON}).
 * @returns `true` if `distanceToLine(l, point) <= tolerance`.
 * @throws {RangeError} If `l`, `point`, or `tolerance` is invalid.
 */
export function isPointOnLine(l: Line, point: Vec2, tolerance: number = EPSILON): boolean {
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }
  return distanceToLine(l, point) <= tolerance;
}

/**
 * Checks whether three points `a`, `b`, `c` are collinear within perpendicular `tolerance`.
 *
 * @param a - First point.
 * @param b - Second point.
 * @param c - Third point.
 * @param tolerance - Maximum allowed perpendicular deviation (defaults to {@link EPSILON}).
 * @returns `true` if the three points lie on a common line within `tolerance`.
 * @throws {RangeError} If any point is non-finite or `tolerance` is negative or non-finite.
 */
export function areCollinear(
  a: Vec2,
  b: Vec2,
  c: Vec2,
  tolerance: number = EPSILON,
): boolean {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  assertFiniteVec2(c);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }
  const ab = distance(a, b);
  if (ab <= tolerance) {
    return true;
  }
  const perpDist = Math.abs(cross(sub(b, a), sub(c, a))) / ab;
  return perpDist <= tolerance;
}

/**
 * Computes the unsigned area of triangle `(a, b, c)`.
 *
 * @param a - First vertex.
 * @param b - Second vertex.
 * @param c - Third vertex.
 * @returns Non-negative area (`0` when the vertices are collinear).
 * @throws {RangeError} If any vertex has non-finite coordinates.
 */
export function triangleArea(a: Vec2, b: Vec2, c: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  assertFiniteVec2(c);
  return 0.5 * Math.abs(cross(sub(b, a), sub(c, a)));
}

/**
 * Computes the interior angle (in radians, `[0, Math.PI]`) at `vertex` formed by
 * rays `vertex -> a` and `vertex -> c`.
 *
 * @param a - Point on the first ray.
 * @param vertex - Vertex of the angle.
 * @param c - Point on the second ray.
 * @returns Unsigned angle in radians within `[0, Math.PI]`.
 * @throws {RangeError} If any point is non-finite or either ray has zero length (`<= EPSILON`).
 */
export function angleAtVertex(a: Vec2, vertex: Vec2, c: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(vertex);
  assertFiniteVec2(c);
  const va = sub(a, vertex);
  const vc = sub(c, vertex);
  if (length(va) <= EPSILON || length(vc) <= EPSILON) {
    throw new RangeError('Angle rays must have non-zero length.');
  }
  return Math.atan2(Math.abs(cross(va, vc)), dot(va, vc));
}

/**
 * Orthogonally projects `point` onto the infinite line passing through `l`.
 *
 * @param l - Target line.
 * @param point - Point to project.
 * @returns Closest point on the infinite line `l`.
 * @throws {RangeError} If `l` or `point` is invalid.
 */
export function projectPointOntoLine(l: Line, point: Vec2): Vec2 {
  assertFiniteVec2(point);
  const dir = lineDirection(l);
  const t = dot(sub(point, l.p1), dir);
  return add(l.p1, scale(dir, t));
}

/**
 * Reflects `point` across the infinite line passing through `l`.
 *
 * @param l - Mirror line.
 * @param point - Point to reflect.
 * @returns Reflected {@link Vec2}.
 * @throws {RangeError} If `l` or `point` is invalid.
 */
export function reflectPointAcrossLine(l: Line, point: Vec2): Vec2 {
  const proj = projectPointOntoLine(l, point);
  return sub(scale(proj, 2), point);
}

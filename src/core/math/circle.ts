import { EPSILON, approxEqual, isFiniteNumber } from '../constants.ts';
import { type Vec2, assertFiniteVec2, distance, vec2, vec2Equals } from './vec2.ts';

/**
 * Immutable Euclidean circle defined by a finite center and a strictly positive radius.
 */
export interface Circle {
  readonly center: Vec2;
  readonly radius: number;
}

/**
 * Validates that a {@link Circle} has a finite center and a finite strictly positive radius.
 *
 * @param c - Circle to validate.
 * @throws {RangeError} If `c.center` has non-finite coordinates or `c.radius` is non-finite or `<= EPSILON`.
 */
export function assertValidCircle(c: Circle): void {
  assertFiniteVec2(c.center);
  if (!isFiniteNumber(c.radius) || c.radius <= EPSILON) {
    throw new RangeError('Circle radius must be a finite strictly positive number.');
  }
}

/**
 * Creates a validated, immutable Euclidean circle from a center point and radius.
 *
 * @param center - Center point of the circle.
 * @param radius - Strictly positive radius (`> EPSILON`).
 * @returns Frozen {@link Circle}.
 * @throws {RangeError} If `center` is non-finite or `radius` is non-finite or `<= EPSILON`.
 */
export function circle(center: Vec2, radius: number): Circle {
  assertFiniteVec2(center);
  const frozenCenter = Object.isFrozen(center) ? center : vec2(center.x, center.y);
  const c: Circle = { center: frozenCenter, radius };
  assertValidCircle(c);
  return Object.freeze(c);
}

/**
 * Creates a Euclidean circle centered at `center` passing through `rimPoint` (Euclid Postulate 3).
 *
 * @param center - Center point of the circle.
 * @param rimPoint - Point lying on the circumference.
 * @returns Frozen {@link Circle} with radius `distance(center, rimPoint)`.
 * @throws {RangeError} If either point is non-finite or the two points coincide (`radius <= EPSILON`).
 */
export function circleFromPoints(center: Vec2, rimPoint: Vec2): Circle {
  const radius = distance(center, rimPoint);
  return circle(center, radius);
}

/**
 * Evaluates a point on the circle's circumference at a given angle in radians.
 *
 * @param c - Valid circle.
 * @param angleRadians - Angle measured counter-clockwise from the positive x-axis.
 * @returns Point on the circumference.
 * @throws {RangeError} If `c` is invalid or `angleRadians` is non-finite.
 */
export function pointOnCircle(c: Circle, angleRadians: number): Vec2 {
  assertValidCircle(c);
  if (!isFiniteNumber(angleRadians)) {
    throw new RangeError('Angle must be a finite number.');
  }
  return vec2(
    c.center.x + c.radius * Math.cos(angleRadians),
    c.center.y + c.radius * Math.sin(angleRadians),
  );
}

/**
 * Checks whether a point lies on the circumference of a circle within `tolerance`.
 *
 * @param c - Valid circle.
 * @param point - Point to test.
 * @param tolerance - Maximum allowed radial deviation (defaults to {@link EPSILON}).
 * @returns `true` if `|distance(c.center, point) - c.radius| <= tolerance`.
 * @throws {RangeError} If `c`, `point`, or `tolerance` is invalid.
 */
export function isPointOnCircle(c: Circle, point: Vec2, tolerance: number = EPSILON): boolean {
  assertValidCircle(c);
  assertFiniteVec2(point);
  return approxEqual(distance(c.center, point), c.radius, tolerance);
}

/**
 * Checks whether two circles have approximately equal centers and radii within `tolerance`.
 *
 * @param a - First circle.
 * @param b - Second circle.
 * @param tolerance - Comparison tolerance (defaults to {@link EPSILON}).
 * @returns `true` if centers and radii match within `tolerance`.
 * @throws {RangeError} If either circle or `tolerance` is invalid.
 */
export function circleEquals(a: Circle, b: Circle, tolerance: number = EPSILON): boolean {
  assertValidCircle(a);
  assertValidCircle(b);
  return vec2Equals(a.center, b.center, tolerance) && approxEqual(a.radius, b.radius, tolerance);
}

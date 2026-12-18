import { EPSILON, approxEqual, isFiniteNumber } from '../constants.ts';

/**
 * Immutable 2D Euclidean vector / point with finite real coordinates.
 */
export interface Vec2 {
  readonly x: number;
  readonly y: number;
}

/**
 * Validates that both coordinates of a {@link Vec2} are finite real numbers.
 *
 * @param v - Vector to validate.
 * @throws {RangeError} If `v.x` or `v.y` is NaN or infinite.
 */
export function assertFiniteVec2(v: Vec2): void {
  if (!isFiniteNumber(v.x) || !isFiniteNumber(v.y)) {
    throw new RangeError('Vec2 coordinates must be finite numbers.');
  }
}

/**
 * Creates a validated, immutable 2D vector.
 *
 * @param x - Horizontal coordinate.
 * @param y - Vertical coordinate.
 * @returns Frozen {@link Vec2}.
 * @throws {RangeError} If `x` or `y` is non-finite.
 */
export function vec2(x: number, y: number): Vec2 {
  const v: Vec2 = { x, y };
  assertFiniteVec2(v);
  return Object.freeze(v);
}

/**
 * Adds two 2D vectors (`a + b`).
 */
export function add(a: Vec2, b: Vec2): Vec2 {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return vec2(a.x + b.x, a.y + b.y);
}

/**
 * Subtracts vector `b` from vector `a` (`a - b`).
 */
export function sub(a: Vec2, b: Vec2): Vec2 {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return vec2(a.x - b.x, a.y - b.y);
}

/**
 * Scales a 2D vector by a finite scalar (`scalar * v`).
 *
 * @throws {RangeError} If `scalar` is non-finite.
 */
export function scale(v: Vec2, scalar: number): Vec2 {
  assertFiniteVec2(v);
  if (!isFiniteNumber(scalar)) {
    throw new RangeError('Scale factor must be a finite number.');
  }
  return vec2(v.x * scalar, v.y * scalar);
}

/**
 * Returns the additive inverse (`-v`) of a 2D vector.
 */
export function negate(v: Vec2): Vec2 {
  return scale(v, -1);
}

/**
 * Computes the squared Euclidean length (`v.x^2 + v.y^2`).
 */
export function lengthSq(v: Vec2): number {
  assertFiniteVec2(v);
  return v.x * v.x + v.y * v.y;
}

/**
 * Computes the Euclidean length (`|v|`).
 */
export function length(v: Vec2): number {
  assertFiniteVec2(v);
  return Math.hypot(v.x, v.y);
}

/**
 * Computes the Euclidean distance between points `a` and `b` (`|b - a|`).
 */
export function distance(a: Vec2, b: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return Math.hypot(b.x - a.x, b.y - a.y);
}

/**
 * Computes the Euclidean dot product (`a.x * b.x + a.y * b.y`).
 */
export function dot(a: Vec2, b: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return a.x * b.x + a.y * b.y;
}

/**
 * Computes the 2D scalar cross product (`a.x * b.y - a.y * b.x`).
 * Positive when `b` is counter-clockwise from `a`, negative when clockwise, zero when collinear.
 */
export function cross(a: Vec2, b: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return a.x * b.y - a.y * b.x;
}

/**
 * Returns the unit-length vector pointing in the same direction as `v`.
 *
 * @throws {RangeError} If `v` has zero (or near-zero) length.
 */
export function normalize(v: Vec2): Vec2 {
  const len = length(v);
  if (len <= EPSILON) {
    throw new RangeError('Cannot normalize a zero-length vector.');
  }
  return vec2(v.x / len, v.y / len);
}

/**
 * Returns `v` rotated 90 degrees counter-clockwise (`(-v.y, v.x)`).
 */
export function perp(v: Vec2): Vec2 {
  assertFiniteVec2(v);
  return vec2(-v.y, v.x);
}

/**
 * Checks whether two 2D vectors are approximately equal within `tolerance`.
 */
export function vec2Equals(a: Vec2, b: Vec2, tolerance: number = EPSILON): boolean {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  return approxEqual(a.x, b.x, tolerance) && approxEqual(a.y, b.y, tolerance);
}

/**
 * Rotates point/vector `v` counter-clockwise by `angleRadians` around `pivot` (defaults to origin).
 *
 * @param v - Point or vector to rotate.
 * @param angleRadians - Counter-clockwise rotation angle in radians.
 * @param pivot - Center of rotation (defaults to `(0, 0)`).
 * @returns Rotated {@link Vec2}.
 * @throws {RangeError} If `v`, `pivot`, or `angleRadians` is non-finite.
 */
export function rotate(
  v: Vec2,
  angleRadians: number,
  pivot: Vec2 = vec2(0, 0),
): Vec2 {
  assertFiniteVec2(v);
  assertFiniteVec2(pivot);
  if (!isFiniteNumber(angleRadians)) {
    throw new RangeError('Rotation angle must be a finite number.');
  }
  const cos = Math.cos(angleRadians);
  const sin = Math.sin(angleRadians);
  const dx = v.x - pivot.x;
  const dy = v.y - pivot.y;
  return vec2(pivot.x + dx * cos - dy * sin, pivot.y + dx * sin + dy * cos);
}

/**
 * Linearly interpolates between points `a` and `b` at parameter `t` (`a + t * (b - a)`).
 *
 * @param a - Start point (`t = 0`).
 * @param b - End point (`t = 1`).
 * @param t - Interpolation parameter.
 * @returns Interpolated {@link Vec2}.
 * @throws {RangeError} If `a`, `b`, or `t` is non-finite.
 */
export function lerp(a: Vec2, b: Vec2, t: number): Vec2 {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  if (!isFiniteNumber(t)) {
    throw new RangeError('Interpolation parameter t must be a finite number.');
  }
  return vec2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
}

/**
 * Computes the midpoint `0.5 * (a + b)` of points `a` and `b`.
 *
 * @param a - First endpoint.
 * @param b - Second endpoint.
 * @returns Midpoint {@link Vec2}.
 * @throws {RangeError} If either endpoint is non-finite.
 */
export function midpoint(a: Vec2, b: Vec2): Vec2 {
  return lerp(a, b, 0.5);
}

/**
 * Computes the unsigned interior angle (in radians within `[0, Math.PI]`) between
 * non-zero vectors `a` and `b`.
 *
 * @param a - First vector.
 * @param b - Second vector.
 * @returns Angle in radians within `[0, Math.PI]`.
 * @throws {RangeError} If either vector is non-finite or zero-length (`<= EPSILON`).
 */
export function angleBetween(a: Vec2, b: Vec2): number {
  assertFiniteVec2(a);
  assertFiniteVec2(b);
  if (length(a) <= EPSILON || length(b) <= EPSILON) {
    throw new RangeError('Cannot compute angle for a zero-length vector.');
  }
  return Math.atan2(Math.abs(cross(a, b)), dot(a, b));
}

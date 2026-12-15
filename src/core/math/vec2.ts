import { isFiniteNumber } from '../constants.ts';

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

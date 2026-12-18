import { EPSILON, isFiniteNumber } from '../constants.ts';
import { type Vec2, assertFiniteVec2, vec2 } from './vec2.ts';

/**
 * Immutable 2×2 real matrix in row-major layout:
 * ```text
 * [ a  b ]
 * [ c  d ]
 * ```
 */
export interface Mat2 {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
}

/**
 * Validates that all four entries of a {@link Mat2} are finite real numbers.
 *
 * @param m - Matrix to validate.
 * @throws {RangeError} If any entry is NaN or infinite.
 */
export function assertFiniteMat2(m: Mat2): void {
  if (
    !isFiniteNumber(m.a) ||
    !isFiniteNumber(m.b) ||
    !isFiniteNumber(m.c) ||
    !isFiniteNumber(m.d)
  ) {
    throw new RangeError('Mat2 entries must be finite numbers.');
  }
}

/**
 * Creates a validated, immutable 2×2 matrix `[[a, b], [c, d]]`.
 *
 * @param a - Top-left entry (row 1, col 1).
 * @param b - Top-right entry (row 1, col 2).
 * @param c - Bottom-left entry (row 2, col 1).
 * @param d - Bottom-right entry (row 2, col 2).
 * @returns Frozen {@link Mat2}.
 * @throws {RangeError} If any entry is non-finite.
 */
export function mat2(a: number, b: number, c: number, d: number): Mat2 {
  const m: Mat2 = { a, b, c, d };
  assertFiniteMat2(m);
  return Object.freeze(m);
}

/**
 * Computes the determinant `a * d - b * c` of a 2×2 matrix.
 *
 * @param m - Input matrix.
 * @returns Scalar determinant.
 * @throws {RangeError} If `m` contains non-finite entries.
 */
export function determinant(m: Mat2): number {
  assertFiniteMat2(m);
  return m.a * m.d - m.b * m.c;
}

/**
 * Multiplies a 2×2 matrix `m` by a 2D column vector `v` (`m * v`).
 *
 * @param m - 2×2 matrix.
 * @param v - 2D vector.
 * @returns Resulting {@link Vec2}.
 * @throws {RangeError} If `m` or `v` has non-finite components.
 */
export function mulMat2Vec2(m: Mat2, v: Vec2): Vec2 {
  assertFiniteMat2(m);
  assertFiniteVec2(v);
  return vec2(m.a * v.x + m.b * v.y, m.c * v.x + m.d * v.y);
}

/**
 * Multiplies two 2×2 matrices (`m1 * m2`).
 *
 * @param m1 - Left matrix.
 * @param m2 - Right matrix.
 * @returns Product {@link Mat2}.
 * @throws {RangeError} If either matrix contains non-finite entries.
 */
export function mulMat2(m1: Mat2, m2: Mat2): Mat2 {
  assertFiniteMat2(m1);
  assertFiniteMat2(m2);
  return mat2(
    m1.a * m2.a + m1.b * m2.c,
    m1.a * m2.b + m1.b * m2.d,
    m1.c * m2.a + m1.d * m2.c,
    m1.c * m2.b + m1.d * m2.d,
  );
}

/**
 * Computes the multiplicative inverse `m^-1` of an invertible 2×2 matrix.
 *
 * @param m - Matrix to invert.
 * @param tolerance - Minimum absolute determinant threshold (defaults to {@link EPSILON}).
 * @returns Frozen inverse {@link Mat2}.
 * @throws {RangeError} If `m` or `tolerance` is invalid, or `|det(m)| <= tolerance`.
 */
export function inverse(m: Mat2, tolerance: number = EPSILON): Mat2 {
  assertFiniteMat2(m);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }
  const det = determinant(m);
  if (Math.abs(det) <= tolerance) {
    throw new RangeError('Matrix is singular and cannot be inverted.');
  }
  return mat2(m.d / det, -m.b / det, -m.c / det, m.a / det);
}

/**
 * Solves the 2×2 linear system `m * x = rhs` via Cramer's rule.
 *
 * @param m - Coefficient matrix.
 * @param rhs - Right-hand side vector.
 * @param tolerance - Minimum absolute determinant threshold (defaults to {@link EPSILON}).
 * @returns Unique solution {@link Vec2}.
 * @throws {RangeError} If `m`, `rhs`, or `tolerance` is invalid, or the system is singular (`|det(m)| <= tolerance`).
 */
export function solveLinear2x2(m: Mat2, rhs: Vec2, tolerance: number = EPSILON): Vec2 {
  assertFiniteMat2(m);
  assertFiniteVec2(rhs);
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }
  const det = determinant(m);
  if (Math.abs(det) <= tolerance) {
    throw new RangeError('Linear system is singular or ill-conditioned.');
  }
  const x = (rhs.x * m.d - m.b * rhs.y) / det;
  const y = (m.a * rhs.y - rhs.x * m.c) / det;
  return vec2(x, y);
}

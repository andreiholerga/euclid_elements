/**
 * Default floating-point comparison tolerance used across the Euclidean
 * geometry and linear algebra core.
 */
export const EPSILON = 1e-9;

/**
 * Checks whether a value is a finite real number (neither NaN nor +/-Infinity).
 *
 * @param value - Value to inspect.
 * @returns `true` if `value` is a finite `number`, `false` otherwise.
 */
export function isFiniteNumber(value: number): boolean {
  return typeof value === 'number' && Number.isFinite(value);
}

/**
 * Compares two real numbers for approximate equality within a tolerance.
 *
 * @param a - First number.
 * @param b - Second number.
 * @param tolerance - Maximum allowed absolute difference (defaults to {@link EPSILON}).
 * @returns `true` if both numbers are finite and `|a - b| <= tolerance`.
 * @throws {RangeError} If `tolerance` is negative or non-finite.
 */
export function approxEqual(a: number, b: number, tolerance: number = EPSILON): boolean {
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    throw new RangeError('Tolerance must be a finite non-negative number.');
  }
  if (!isFiniteNumber(a) || !isFiniteNumber(b)) {
    return false;
  }
  return Math.abs(a - b) <= tolerance;
}

/**
 * Clamps a finite number into the closed interval `[min, max]`.
 *
 * @param value - Input value to clamp.
 * @param min - Lower bound (inclusive).
 * @param max - Upper bound (inclusive).
 * @returns Clamped value within `[min, max]`.
 * @throws {RangeError} If any argument is non-finite or `min > max`.
 */
export function clamp(value: number, min: number, max: number): number {
  if (!isFiniteNumber(value) || !isFiniteNumber(min) || !isFiniteNumber(max)) {
    throw new RangeError('All arguments to clamp must be finite numbers.');
  }
  if (min > max) {
    throw new RangeError('Clamp minimum bound cannot exceed maximum bound.');
  }
  if (value < min) {
    return min;
  }
  if (value > max) {
    return max;
  }
  return value;
}

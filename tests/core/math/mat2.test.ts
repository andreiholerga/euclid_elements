import { describe, expect, it } from 'vitest';
import { approxEqual } from '../../../src/core/constants.ts';
import {
  determinant,
  inverse,
  mat2,
  mulMat2,
  mulMat2Vec2,
  solveLinear2x2,
} from '../../../src/core/math/mat2.ts';
import { vec2, vec2Equals } from '../../../src/core/math/vec2.ts';

describe('core/math/mat2', () => {
  it('constructs immutable matrices and rejects non-finite entries', () => {
    const m = mat2(1, 2, 3, 4);
    expect(m).toEqual({ a: 1, b: 2, c: 3, d: 4 });
    expect(Object.isFrozen(m)).toBe(true);

    expect(() => mat2(Number.NaN, 0, 0, 1)).toThrow(RangeError);
    expect(() => mat2(1, Number.POSITIVE_INFINITY, 0, 1)).toThrow(RangeError);
    expect(() => mat2(1, 0, Number.NEGATIVE_INFINITY, 1)).toThrow(RangeError);
    expect(() => mat2(1, 0, 0, Number.NaN)).toThrow(RangeError);
  });

  it('computes determinants, matrix-vector products, and matrix-matrix products', () => {
    const m = mat2(3, 1, 2, 4);
    expect(determinant(m)).toBe(10);
    expect(mulMat2Vec2(m, vec2(2, -1))).toEqual({ x: 5, y: 0 });

    const p = mulMat2(mat2(1, 2, 3, 4), mat2(2, 0, 1, 2));
    expect(p).toEqual({ a: 4, b: 4, c: 10, d: 8 });

    const r = mat2(0, -1, 1, 0);
    const rr = mulMat2(r, r);
    expect(approxEqual(rr.a, -1)).toBe(true);
    expect(approxEqual(rr.b, 0)).toBe(true);
    expect(approxEqual(rr.c, 0)).toBe(true);
    expect(approxEqual(rr.d, -1)).toBe(true);
  });

  it('inverts non-singular matrices and rejects singular or invalid inputs', () => {
    const m = mat2(4, 7, 2, 6);
    const inv = inverse(m);
    const prod = mulMat2(m, inv);
    expect(approxEqual(prod.a, 1)).toBe(true);
    expect(approxEqual(prod.b, 0)).toBe(true);
    expect(approxEqual(prod.c, 0)).toBe(true);
    expect(approxEqual(prod.d, 1)).toBe(true);

    const singular = mat2(2, 4, 1, 2);
    expect(() => inverse(singular)).toThrow(RangeError);
    expect(() => inverse(m, -1)).toThrow(RangeError);
    expect(() => inverse(m, Number.NaN)).toThrow(RangeError);
  });

  it('solves 2x2 linear systems and rejects singular systems or invalid tolerances', () => {
    const m = mat2(2, 1, 1, -1);
    const rhs = vec2(5, 1);
    const sol = solveLinear2x2(m, rhs);
    expect(vec2Equals(sol, vec2(2, 1))).toBe(true);
    expect(vec2Equals(mulMat2Vec2(m, sol), rhs)).toBe(true);

    expect(() => solveLinear2x2(mat2(1, 2, 2, 4), vec2(3, 6))).toThrow(RangeError);
    expect(() => solveLinear2x2(m, rhs, -0.1)).toThrow(RangeError);
    expect(() => solveLinear2x2(m, rhs, Number.NaN)).toThrow(RangeError);
  });
});

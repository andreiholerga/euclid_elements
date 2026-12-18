import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  distance,
  getAncestors,
  signedDistanceToLine,
  vec2,
} from '../../src/core/index.ts';
import {
  PROP_I_4,
  PROP_I_5,
  PROP_I_6,
  PROP_I_7,
  PROP_I_8,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.4 – I.8', () => {
  it('validates I.4 through I.8 and their dependency chain in the Book I DAG', () => {
    for (const prop of [PROP_I_4, PROP_I_5, PROP_I_6, PROP_I_7, PROP_I_8]) {
      expect(validateProofDefinition(prop).valid).toBe(true);
    }

    const dag = buildBook1DAG();
    expect(getAncestors(dag, 'I.5')).toEqual(
      expect.arrayContaining(['I.1', 'I.2', 'I.3', 'I.4', 'CN.3', 'Post.2']),
    );
    expect(getAncestors(dag, 'I.6')).toEqual(
      expect.arrayContaining(['I.3', 'I.4', 'CN.5']),
    );
    expect(getAncestors(dag, 'I.8')).toEqual(
      expect.arrayContaining(['I.5', 'I.7', 'CN.4']),
    );
  });

  it('verifies Proposition I.4 (SAS congruence) and Proposition I.8 (SSS congruence)', () => {
    for (const prop of [PROP_I_4, PROP_I_8]) {
      const res = executeProof(prop);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, C, D, E, F } = res.finalScene.points;
      expect(approxEqual(distance(A.coords, B.coords), distance(D.coords, E.coords))).toBe(true);
      expect(approxEqual(distance(A.coords, C.coords), distance(D.coords, F.coords))).toBe(true);
      expect(approxEqual(distance(B.coords, C.coords), distance(E.coords, F.coords))).toBe(true);

      expect(
        approxEqual(
          angleAtVertex(B.coords, A.coords, C.coords),
          angleAtVertex(E.coords, D.coords, F.coords),
        ),
      ).toBe(true);
      expect(
        approxEqual(
          angleAtVertex(A.coords, B.coords, C.coords),
          angleAtVertex(D.coords, E.coords, F.coords),
        ),
      ).toBe(true);
      expect(
        approxEqual(
          angleAtVertex(A.coords, C.coords, B.coords),
          angleAtVertex(D.coords, F.coords, E.coords),
        ),
      ).toBe(true);
    }
  });

  it('verifies Proposition I.5 (isosceles base & sub-base angles) across varied shapes', () => {
    const configs = [
      { A: vec2(0, 2.5), B: vec2(-1.5, 0), R: vec2(1.5, 0) },
      { A: vec2(1, 4), B: vec2(-2, -1), R: vec2(3, 1) },
      { A: vec2(-3, 0), B: vec2(0, -2), R: vec2(0, 2) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_5, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_5, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, C, F, G } = res.finalScene.points;
      expect(approxEqual(distance(A.coords, B.coords), distance(A.coords, C.coords))).toBe(true);
      expect(
        approxEqual(
          angleAtVertex(A.coords, B.coords, C.coords),
          angleAtVertex(A.coords, C.coords, B.coords),
        ),
      ).toBe(true);
      expect(
        approxEqual(
          angleAtVertex(C.coords, B.coords, F.coords),
          angleAtVertex(B.coords, C.coords, G.coords),
        ),
      ).toBe(true);
    }
  });

  it('verifies Proposition I.6 (converse) and Proposition I.7 (opposite-side uniqueness)', () => {
    const i6Res = executeProof(PROP_I_6);
    expect(i6Res.ok).toBe(true);
    if (i6Res.ok) {
      const { A, B, C } = i6Res.finalScene.points;
      expect(approxEqual(distance(A.coords, B.coords), distance(A.coords, C.coords))).toBe(true);
    }

    const i7Pairs = [
      { A: vec2(-2, 0), B: vec2(2, 0), R: vec2(0.5, 2.2) },
      { A: vec2(-1, -1), B: vec2(3, 1), R: vec2(0, 3) },
    ];
    for (const cfg of i7Pairs) {
      const i7Res = executeProof(PROP_I_7, cfg);
      expect(i7Res.ok).toBe(true);
      if (!i7Res.ok) {
        continue;
      }

      const { C, C2 } = i7Res.finalScene.points;
      const ab = i7Res.finalScene.segments.AB.line;
      const s1 = signedDistanceToLine(ab, C.coords);
      const s2 = signedDistanceToLine(ab, C2.coords);
      expect(s1 * s2).toBeLessThan(0);
    }
  });
});

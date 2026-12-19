import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  getAncestors,
  intersectLines,
  line,
  vec2,
} from '../../src/core/index.ts';
import {
  PROP_I_27,
  PROP_I_28,
  PROP_I_29,
  PROP_I_30,
  PROP_I_31,
  PROP_I_32,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.27 – I.32', () => {
  it('validates I.27 through I.32 inside the Book I dependency DAG', () => {
    for (const prop of [PROP_I_27, PROP_I_28, PROP_I_29, PROP_I_30, PROP_I_31, PROP_I_32]) {
      expect(validateProofDefinition(prop).valid).toBe(true);
    }

    const dag = buildBook1DAG();
    expect(getAncestors(dag, 'I.27')).toContain('I.16');
    expect(getAncestors(dag, 'I.29')).toContain('Post.5');
    expect(getAncestors(dag, 'I.31')).toEqual(expect.arrayContaining(['I.23', 'I.27']));
    expect(getAncestors(dag, 'I.32')).toEqual(expect.arrayContaining(['I.29', 'I.31', 'I.13']));
  });

  it('verifies parallel line theorems I.27, I.28, I.29, and I.30', () => {
    for (const prop of [PROP_I_27, PROP_I_28, PROP_I_29]) {
      const res = executeProof(prop);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }
      const { B, E, F, D } = res.finalScene.points;
      const coInteriorSum =
        angleAtVertex(B.coords, E.coords, F.coords) +
        angleAtVertex(E.coords, F.coords, D.coords);
      expect(approxEqual(coInteriorSum, Math.PI)).toBe(true);
      expect(intersectLines(res.finalScene.segments.AB.line, res.finalScene.segments.CD.line).kind).toBe('none');
    }

    const r30 = executeProof(PROP_I_30);
    expect(r30.ok).toBe(true);
    if (r30.ok) {
      expect(intersectLines(r30.finalScene.segments.AB.line, r30.finalScene.segments.CD.line).kind).toBe('none');
    }
  });

  it('verifies Proposition I.31 constructs a genuine parallel line through A across varied inputs', () => {
    const configs = [
      { B: vec2(-3, -1), C: vec2(3, -1), A: vec2(-0.5, 2) },
      { B: vec2(-2, -2), C: vec2(4, 1), A: vec2(0, 3) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_31, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_31, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, C, E, F } = res.finalScene.points;
      expect(intersectLines(line(E.coords, F.coords), line(B.coords, C.coords)).kind).toBe('none');
      expect(
        approxEqual(
          angleAtVertex(E.coords, A.coords, B.coords),
          angleAtVertex(A.coords, B.coords, C.coords),
        ),
      ).toBe(true);
    }
  });

  it('verifies Proposition I.32: exterior angle = sum of remote interior angles & triangle sum = pi', () => {
    const triangles = [
      { A: vec2(0, 2.5), B: vec2(-2.5, -1), C: vec2(2, -1) },
      { A: vec2(-1.5, 3), B: vec2(-3, -1.5), C: vec2(3.5, 0) },
      { A: vec2(2, 4), B: vec2(-1, 0), C: vec2(4, 0) },
    ];

    for (const tri of triangles) {
      expect(validatePointOverrides(PROP_I_32, tri).valid).toBe(true);
      const res = executeProof(PROP_I_32, tri);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, C, D } = res.finalScene.points;
      const angleA = angleAtVertex(B.coords, A.coords, C.coords);
      const angleB = angleAtVertex(A.coords, B.coords, C.coords);
      const angleC = angleAtVertex(A.coords, C.coords, B.coords);
      const exteriorACD = angleAtVertex(A.coords, C.coords, D.coords);

      expect(approxEqual(angleA + angleB + angleC, Math.PI)).toBe(true);
      expect(approxEqual(exteriorACD, angleA + angleB)).toBe(true);
    }
  });
});

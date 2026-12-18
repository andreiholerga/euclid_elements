import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  getAncestors,
  midpoint,
  projectPointOntoLine,
  vec2,
  vec2Equals,
} from '../../src/core/index.ts';
import {
  PROP_I_9,
  PROP_I_10,
  PROP_I_11,
  PROP_I_12,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.9 – I.12', () => {
  it('validates I.9 through I.12 inside the Book I dependency DAG', () => {
    for (const prop of [PROP_I_9, PROP_I_10, PROP_I_11, PROP_I_12]) {
      expect(validateProofDefinition(prop).valid).toBe(true);
    }

    const dag = buildBook1DAG();
    expect(getAncestors(dag, 'I.9')).toEqual(expect.arrayContaining(['I.1', 'I.3', 'I.8']));
    expect(getAncestors(dag, 'I.10')).toEqual(expect.arrayContaining(['I.9', 'I.4']));
    expect(getAncestors(dag, 'I.11')).toEqual(expect.arrayContaining(['Def.10', 'I.1', 'I.3', 'I.8']));
    expect(getAncestors(dag, 'I.12')).toEqual(expect.arrayContaining(['Def.10', 'I.10', 'I.8']));
  });

  it('verifies Proposition I.9 bisects any acute or obtuse rectilinear angle', () => {
    const configs = [
      { A: vec2(-2, -1), B: vec2(2, -1), R: vec2(1, 2.5) },
      { A: vec2(0, 0), B: vec2(3, 0), R: vec2(-2, 2) },
      { A: vec2(1, 1), B: vec2(4, 2), R: vec2(2, 5) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_9, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_9, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, E, F } = res.finalScene.points;
      const fullAngle = angleAtVertex(B.coords, A.coords, E.coords);
      const half1 = angleAtVertex(B.coords, A.coords, F.coords);
      const half2 = angleAtVertex(E.coords, A.coords, F.coords);
      expect(approxEqual(half1, fullAngle / 2)).toBe(true);
      expect(approxEqual(half2, fullAngle / 2)).toBe(true);
    }
  });

  it('verifies Proposition I.10 constructs the exact midpoint across orientations', () => {
    const segments = [
      { A: vec2(-3, 0), B: vec2(3, 0) },
      { A: vec2(-1, -4), B: vec2(5, 8) },
      { A: vec2(2, 7), B: vec2(-6, 1) },
    ];

    for (const cfg of segments) {
      expect(validatePointOverrides(PROP_I_10, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_10, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, M } = res.finalScene.points;
      expect(vec2Equals(M.coords, midpoint(A.coords, B.coords))).toBe(true);
    }
  });

  it('verifies Proposition I.11 erects a 90-degree perpendicular from a point on the line', () => {
    const configs = [
      { D: vec2(-2, 0), C: vec2(0, 0) },
      { D: vec2(-1, -3), C: vec2(2, 1) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_11, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_11, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { D, C, E, F } = res.finalScene.points;
      expect(approxEqual(angleAtVertex(D.coords, C.coords, F.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(angleAtVertex(E.coords, C.coords, F.coords), Math.PI / 2)).toBe(true);
    }
  });

  it('verifies Proposition I.12 drops a 90-degree perpendicular matching orthogonal projection', () => {
    const configs = [
      { A: vec2(-3, 0), B: vec2(3, 0), C: vec2(0.8, 2.5) },
      { A: vec2(-2, -2), B: vec2(4, 2), C: vec2(-1, 4) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_12, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_12, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { G, H, E, C } = res.finalScene.points;
      const lineAB = res.finalScene.segments.AB.line;
      expect(vec2Equals(H.coords, projectPointOntoLine(lineAB, C.coords))).toBe(true);
      expect(approxEqual(angleAtVertex(C.coords, H.coords, G.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(angleAtVertex(C.coords, H.coords, E.coords), Math.PI / 2)).toBe(true);
    }

    // Degenerate case where C lies directly on line AB fails cleanly
    expect(validatePointOverrides(PROP_I_12, { A: vec2(-3, 0), B: vec2(3, 0), C: vec2(1, 0) }).valid).toBe(false);
  });
});

import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  distance,
  getAncestors,
  vec2,
} from '../../src/core/index.ts';
import {
  PROP_I_13,
  PROP_I_14,
  PROP_I_15,
  PROP_I_16,
  PROP_I_22,
  PROP_I_23,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.13 – I.16 & I.22 – I.23', () => {
  it('validates all 6 propositions inside the Book I dependency DAG', () => {
    for (const prop of [PROP_I_13, PROP_I_14, PROP_I_15, PROP_I_16, PROP_I_22, PROP_I_23]) {
      expect(validateProofDefinition(prop).valid).toBe(true);
    }

    const dag = buildBook1DAG();
    expect(getAncestors(dag, 'I.13')).toContain('I.11');
    expect(getAncestors(dag, 'I.15')).toContain('I.13');
    expect(getAncestors(dag, 'I.16')).toEqual(expect.arrayContaining(['I.10', 'I.15', 'I.4']));
    expect(getAncestors(dag, 'I.23')).toEqual(expect.arrayContaining(['I.2', 'I.8', 'I.22']));
  });

  it('verifies I.13 (linear pair = pi) and I.14 (supplementary collinearity)', () => {
    const configs = [
      { C: vec2(-3, 0), B: vec2(0, 0), A: vec2(1.8, 2.2) },
      { C: vec2(-2, -1), B: vec2(1, 0.5), A: vec2(-1, 3) },
    ];
    for (const cfg of configs) {
      const r13 = executeProof(PROP_I_13, cfg);
      expect(r13.ok).toBe(true);
      if (r13.ok) {
        const { A, B, C, D } = r13.finalScene.points;
        const sum = angleAtVertex(C.coords, B.coords, A.coords) + angleAtVertex(A.coords, B.coords, D.coords);
        expect(approxEqual(sum, Math.PI)).toBe(true);
      }

      const r14 = executeProof(PROP_I_14, cfg);
      expect(r14.ok).toBe(true);
      if (r14.ok) {
        const { A, B, C, D } = r14.finalScene.points;
        const sum = angleAtVertex(C.coords, B.coords, A.coords) + angleAtVertex(A.coords, B.coords, D.coords);
        expect(approxEqual(sum, Math.PI)).toBe(true);
      }
    }
  });

  it('verifies I.15 (vertical angles) and I.16 (exterior angle strictly greater)', () => {
    const r15 = executeProof(PROP_I_15, {
      E: vec2(1, -1),
      A: vec2(-2, 0),
      C: vec2(0, 3),
    });
    expect(r15.ok).toBe(true);
    if (r15.ok) {
      const { A, B, C, D, E } = r15.finalScene.points;
      expect(
        approxEqual(
          angleAtVertex(A.coords, E.coords, C.coords),
          angleAtVertex(B.coords, E.coords, D.coords),
        ),
      ).toBe(true);
      expect(
        approxEqual(
          angleAtVertex(A.coords, E.coords, D.coords),
          angleAtVertex(B.coords, E.coords, C.coords),
        ),
      ).toBe(true);
    }

    const triConfigs = [
      { A: vec2(-2, 2.5), B: vec2(-3, 0), C: vec2(1.5, 0) },
      { A: vec2(0, 4), B: vec2(-4, -1), C: vec2(2, 0.5) },
    ];
    for (const cfg of triConfigs) {
      const r16 = executeProof(PROP_I_16, cfg);
      expect(r16.ok).toBe(true);
      if (r16.ok) {
        const { A, B, C, D } = r16.finalScene.points;
        const ext = angleAtVertex(A.coords, C.coords, D.coords);
        const intA = angleAtVertex(B.coords, A.coords, C.coords);
        const intB = angleAtVertex(A.coords, B.coords, C.coords);
        expect(ext).toBeGreaterThan(intA);
        expect(ext).toBeGreaterThan(intB);
      }
    }
  });

  it('verifies I.22 (triangle from 3 lengths) and I.23 (dynamic angle copy)', () => {
    const r22 = executeProof(PROP_I_22);
    expect(r22.ok).toBe(true);
    if (r22.ok) {
      const { D, F, G, H, K } = r22.finalScene.points;
      expect(approxEqual(distance(K.coords, F.coords), distance(F.coords, D.coords))).toBe(true);
      expect(approxEqual(distance(K.coords, G.coords), distance(G.coords, H.coords))).toBe(true);
    }

    const angleConfigs = [
      { C: vec2(-4, -1), D: vec2(-1, -1), E: vec2(-2, 1.5), A: vec2(1, -1), B: vec2(5, -1) },
      { C: vec2(-3, 0), D: vec2(0, 1), E: vec2(-2, 3), A: vec2(2, -2), B: vec2(5, 0) },
    ];
    for (const cfg of angleConfigs) {
      expect(validatePointOverrides(PROP_I_23, cfg).valid).toBe(true);
      const r23 = executeProof(PROP_I_23, cfg);
      expect(r23.ok).toBe(true);
      if (r23.ok) {
        const { A, C, D, E, F, G } = r23.finalScene.points;
        expect(
          approxEqual(
            angleAtVertex(F.coords, A.coords, G.coords),
            angleAtVertex(D.coords, C.coords, E.coords),
          ),
        ).toBe(true);
      }
    }
  });
});

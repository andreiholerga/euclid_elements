import { describe, expect, it } from 'vitest';
import { approxEqual, distance, getAncestors, vec2 } from '../../src/core/index.ts';
import {
  PROP_I_2,
  PROP_I_3,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.2 & I.3', () => {
  it('validates I.2 and I.3 inside the Book I dependency DAG', () => {
    expect(validateProofDefinition(PROP_I_2).valid).toBe(true);
    expect(validateProofDefinition(PROP_I_3).valid).toBe(true);

    const dag = buildBook1DAG();
    expect(getAncestors(dag, 'I.2')).toContain('I.1');
    expect(getAncestors(dag, 'I.3')).toContain('I.2');
    expect(getAncestors(dag, 'I.3')).toContain('I.1');
  });

  it('verifies Proposition I.2 copies BC accurately to A across varied configurations', () => {
    const configs = [
      { A: vec2(-3, 0), B: vec2(0, 1), C: vec2(2, 2.5) },
      { A: vec2(4, 5), B: vec2(-1, -2), C: vec2(-1, 3) },
      { A: vec2(0, -4), B: vec2(3, 0), C: vec2(1.5, -1.5) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_2, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_2, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const a = res.finalScene.points.A.coords;
      const b = res.finalScene.points.B.coords;
      const c = res.finalScene.points.C.coords;
      const l = res.finalScene.points.L.coords;

      expect(approxEqual(distance(a, l), distance(b, c))).toBe(true);
    }

    // Degenerate zero-length source segment BC fails cleanly
    expect(validatePointOverrides(PROP_I_2, { B: vec2(1, 1), C: vec2(1, 1) }).valid).toBe(false);
  });

  it('verifies Proposition I.3 cuts off AF = CD strictly along AB', () => {
    const configs = [
      { A: vec2(-3, -1), B: vec2(3, -1), C: vec2(-2, 2), D: vec2(0.5, 2) },
      { A: vec2(0, 0), B: vec2(6, 8), C: vec2(5, 1), D: vec2(8, 5) },
      { A: vec2(-5, 2), B: vec2(5, 2), C: vec2(1, -3), D: vec2(1, -1) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_3, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_3, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const a = res.finalScene.points.A.coords;
      const b = res.finalScene.points.B.coords;
      const c = res.finalScene.points.C.coords;
      const d = res.finalScene.points.D.coords;
      const f = res.finalScene.points.F.coords;

      const lenCD = distance(c, d);
      const lenAF = distance(a, f);
      const lenFB = distance(f, b);
      const lenAB = distance(a, b);

      expect(approxEqual(lenAF, lenCD)).toBe(true);
      expect(approxEqual(lenAF + lenFB, lenAB)).toBe(true);
    }
  });
});

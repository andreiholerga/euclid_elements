import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  distance,
  getAncestors,
  getRoots,
  triangleArea,
  vec2,
} from '../../src/core/index.ts';
import {
  BOOK1_CATALOG,
  BOOK1_PROPOSITIONS,
  PROP_I_1,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import {
  BOOK1_COMMON_NOTIONS,
  BOOK1_DEFINITIONS,
  BOOK1_FOUNDATIONS,
  BOOK1_POSTULATES,
} from '../../src/services/book1/foundations.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1/foundations & Proposition I.1', () => {
  it('encodes all 7 core Definitions, 5 Postulates, and 5 Common Notions cleanly', () => {
    expect(BOOK1_DEFINITIONS).toHaveLength(7);
    expect(BOOK1_POSTULATES).toHaveLength(5);
    expect(BOOK1_COMMON_NOTIONS).toHaveLength(5);
    expect(BOOK1_FOUNDATIONS).toHaveLength(17);
    expect(BOOK1_PROPOSITIONS).toContain(PROP_I_1);

    for (const entry of BOOK1_FOUNDATIONS) {
      expect(validateProofDefinition(entry).valid).toBe(true);
      const run = executeProof(entry);
      expect(run.ok).toBe(true);
    }
  });

  it('builds a valid Book I dependency DAG with Foundations as ancestors of I.1', () => {
    const dag = buildBook1DAG();
    expect(dag.nodeCount()).toBe(BOOK1_CATALOG.length);

    const roots = getRoots(dag);
    expect(roots).toContain('Def.1');
    expect(roots).toContain('CN.1');

    const i1Ancestors = getAncestors(dag, 'I.1');
    expect(i1Ancestors).toContain('Def.15');
    expect(i1Ancestors).toContain('Def.20');
    expect(i1Ancestors).toContain('Post.1');
    expect(i1Ancestors).toContain('Post.3');
    expect(i1Ancestors).toContain('CN.1');

    expect(() => buildBook1DAG([{ ...PROP_I_1, prerequisites: ['Missing.Node'] }])).toThrow(
      'Invalid Book I catalogue',
    );
  });

  it('verifies Proposition I.1 equilateral invariants across varied base coordinates', () => {
    const basePairs = [
      { A: vec2(-2, -1), B: vec2(2, -1) },
      { A: vec2(0, 0), B: vec2(0, 6) },
      { A: vec2(-3.5, 1.25), B: vec2(4.5, -2.75) },
      { A: vec2(10, 10), B: vec2(10.05, 10.12) },
    ];

    for (const pair of basePairs) {
      const overrideCheck = validatePointOverrides(PROP_I_1, pair);
      expect(overrideCheck.valid).toBe(true);

      const res = executeProof(PROP_I_1, pair);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const a = res.finalScene.points.A.coords;
      const b = res.finalScene.points.B.coords;
      const c = res.finalScene.points.C.coords;

      const ab = distance(a, b);
      const ac = distance(a, c);
      const bc = distance(b, c);

      expect(approxEqual(ac, ab)).toBe(true);
      expect(approxEqual(bc, ab)).toBe(true);

      const expectedAngle = Math.PI / 3;
      expect(approxEqual(angleAtVertex(b, a, c), expectedAngle)).toBe(true);
      expect(approxEqual(angleAtVertex(a, b, c), expectedAngle)).toBe(true);
      expect(approxEqual(angleAtVertex(a, c, b), expectedAngle)).toBe(true);

      const expectedArea = (Math.sqrt(3) / 4) * ab * ab;
      expect(approxEqual(triangleArea(a, b, c), expectedArea)).toBe(true);
    }

    // Degenerate coinciding endpoints fail gracefully via validation
    expect(validatePointOverrides(PROP_I_1, { A: vec2(1, 1), B: vec2(1, 1) }).valid).toBe(false);
  });
});

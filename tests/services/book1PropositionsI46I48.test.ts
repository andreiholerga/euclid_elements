import { describe, expect, it } from 'vitest';
import {
  angleAtVertex,
  approxEqual,
  distance,
  getAncestors,
  getRoots,
  topologicalSort,
  vec2,
} from '../../src/core/index.ts';
import { BOOK1_FOUNDATIONS } from '../../src/services/book1/foundations.ts';
import {
  BOOK1_CATALOG,
  BOOK1_PROPOSITIONS,
  PROP_I_46,
  PROP_I_47,
  PROP_I_48,
  buildBook1DAG,
} from '../../src/services/book1/propositions.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { validatePointOverrides, validateProofDefinition } from '../../src/services/validation.ts';

describe('services/book1 Propositions I.46 – I.48 & Full Book I DAG Integrity', () => {
  it('validates every Book I node, executes all proofs, and checks full DAG integrity', () => {
    expect(BOOK1_FOUNDATIONS).toHaveLength(17);
    expect(BOOK1_PROPOSITIONS).toHaveLength(27);
    expect(BOOK1_CATALOG).toHaveLength(44);

    const dag = buildBook1DAG();
    expect(dag.nodeCount()).toBe(44);

    const order = topologicalSort(dag);
    expect(order).toHaveLength(44);
    const pos = new Map(order.map((id, idx) => [id, idx]));
    for (const edge of dag.getEdges()) {
      expect(pos.get(edge.from)!).toBeLessThan(pos.get(edge.to)!);
    }

    const roots = getRoots(dag);
    expect(roots).toEqual(['Def.1', 'CN.1', 'CN.2', 'CN.3', 'CN.4', 'CN.5']);

    for (const entry of BOOK1_CATALOG) {
      expect(validateProofDefinition(entry).valid).toBe(true);
      const exec = executeProof(entry);
      expect(exec.ok).toBe(true);
    }

    expect(getAncestors(dag, 'I.47')).toEqual(
      expect.arrayContaining(['I.46', 'I.31', 'I.14', 'I.12', 'I.4', 'I.1', 'Post.1', 'Post.3', 'Def.10']),
    );
    expect(getAncestors(dag, 'I.48')).toEqual(
      expect.arrayContaining(['I.47', 'I.11', 'I.8']),
    );
  });

  it('verifies Proposition I.46 constructs an exact square across orientations', () => {
    const bases = [
      { A: vec2(-1.5, -1), B: vec2(2, -1) },
      { A: vec2(0, 0), B: vec2(2, 3) },
      { A: vec2(-2, 1), B: vec2(-2, -3) },
    ];

    for (const base of bases) {
      expect(validatePointOverrides(PROP_I_46, base).valid).toBe(true);
      const res = executeProof(PROP_I_46, base);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, D, E } = res.finalScene.points;
      const side = distance(A.coords, B.coords);
      expect(approxEqual(distance(A.coords, D.coords), side)).toBe(true);
      expect(approxEqual(distance(D.coords, E.coords), side)).toBe(true);
      expect(approxEqual(distance(B.coords, E.coords), side)).toBe(true);
      expect(approxEqual(angleAtVertex(D.coords, A.coords, B.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(angleAtVertex(A.coords, B.coords, E.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(angleAtVertex(B.coords, E.coords, D.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(angleAtVertex(E.coords, D.coords, A.coords), Math.PI / 2)).toBe(true);
    }
  });

  it('verifies Proposition I.47 (Pythagorean Theorem) and Euclid rectangle-area equality', () => {
    const configs = [
      { A: vec2(-1.7, 1.6), B: vec2(-2.5, 0) },
      { A: vec2(0, 2), B: vec2(-1.5, -1) },
      { A: vec2(2, 3), B: vec2(0.5, 1) },
    ];

    for (const cfg of configs) {
      expect(validatePointOverrides(PROP_I_47, cfg).valid).toBe(true);
      const res = executeProof(PROP_I_47, cfg);
      expect(res.ok).toBe(true);
      if (!res.ok) {
        continue;
      }

      const { A, B, C, D, E, M } = res.finalScene.points;
      const ab = distance(A.coords, B.coords);
      const ac = distance(A.coords, C.coords);
      const bc = distance(B.coords, C.coords);
      const bd = distance(B.coords, D.coords);
      const bm = distance(B.coords, M.coords);
      const ce = distance(C.coords, E.coords);
      const cm = distance(C.coords, M.coords);

      expect(approxEqual(angleAtVertex(B.coords, A.coords, C.coords), Math.PI / 2)).toBe(true);
      expect(approxEqual(ab * ab + ac * ac, bc * bc, 1e-7)).toBe(true);
      expect(approxEqual(bd * bm, ab * ab, 1e-7)).toBe(true);
      expect(approxEqual(ce * cm, ac * ac, 1e-7)).toBe(true);
    }
  });

  it('verifies Proposition I.48 (Converse of Pythagoras) proves the subtended angle is 90 degrees', () => {
    const res = executeProof(PROP_I_48);
    expect(res.ok).toBe(true);
    if (!res.ok) {
      return;
    }

    const { A, B, C, D } = res.finalScene.points;
    const ab = distance(A.coords, B.coords);
    const ac = distance(A.coords, C.coords);
    const bc = distance(B.coords, C.coords);
    expect(approxEqual(ab * ab + ac * ac, bc * bc)).toBe(true);
    expect(approxEqual(angleAtVertex(B.coords, A.coords, C.coords), Math.PI / 2)).toBe(true);
    expect(approxEqual(angleAtVertex(D.coords, A.coords, C.coords), Math.PI / 2)).toBe(true);
  });
});

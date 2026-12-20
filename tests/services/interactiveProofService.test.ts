import { describe, expect, it } from 'vitest';
import {
  BOOK1_FOUNDATIONS,
  PROP_I_1,
  PROP_I_32,
  PROP_I_47,
  type ProofDefinition,
  evaluateInteractiveProof,
  executeProof,
  extractDraggablePoints,
  stepCatalogNode,
  stepProofTraceIndex,
  updatePointOverride,
} from '../../src/services/index.ts';

describe('interactiveProofService', () => {
  it('extracts draggable starting points with default and overridden coordinates', () => {
    const baseline = extractDraggablePoints(PROP_I_32);
    expect(baseline.map((p) => p.pointId)).toEqual(['A', 'B', 'C']);
    expect(baseline.every((p) => !p.isOverridden)).toBe(true);

    const overrides = updatePointOverride({}, 'A', { x: 0.4, y: 2.8 });
    const updated = extractDraggablePoints(PROP_I_32, overrides);
    expect(updated[0].currentCoords).toEqual({ x: 0.4, y: 2.8 });
    expect(updated[0].isOverridden).toBe(true);
    expect(updated[1].isOverridden).toBe(false);
  });

  it('returns empty draggable specs when a proof has no draggable points', () => {
    const staticProof: ProofDefinition = {
      id: 'static-node',
      title: 'Static',
      statement: 'No draggable vertices.',
      category: 'common-notion',
      prerequisites: [],
      steps: [
        {
          id: 'st-1',
          type: 'DEFINE_POINT',
          pointId: 'O',
          label: 'O',
          coords: { x: 0, y: 0 },
          description: 'Fixed origin',
        },
      ],
    };
    expect(extractDraggablePoints(staticProof)).toEqual([]);
    expect(extractDraggablePoints(BOOK1_FOUNDATIONS[0]).map((p) => p.pointId)).toEqual(['P']);
  });

  it('rejects invalid point ids in updatePointOverride', () => {
    expect(() => updatePointOverride({}, '   ', { x: 0, y: 0 })).toThrow(RangeError);
  });

  it('evaluates baseline proof cleanly when overrides are empty', () => {
    const result = evaluateInteractiveProof(PROP_I_1, {});
    expect(result.ok).toBe(true);
    expect(result.execution.ok).toBe(true);
    expect(result.validationErrors).toEqual([]);
    expect(result.hasCustomOverrides).toBe(false);

    const brokenProof: ProofDefinition = {
      id: '',
      title: 'Broken',
      statement: 'Invalid proof id',
      category: 'proposition',
      prerequisites: [],
      steps: [],
    };
    const brokenResult = evaluateInteractiveProof(brokenProof, {});
    expect(brokenResult.ok).toBe(false);
    expect(brokenResult.validationErrors.length).toBe(1);
  });

  it('recomputes valid overrides across Prop. I.1, Prop. I.32, and Prop. I.47', () => {
    const movedI1 = evaluateInteractiveProof(PROP_I_1, {
      A: { x: -2.2, y: 0.3 },
      B: { x: 2.4, y: -0.4 },
    });
    expect(movedI1.ok).toBe(true);
    expect(movedI1.hasCustomOverrides).toBe(true);
    expect(movedI1.validationErrors).toEqual([]);
    if (movedI1.execution.ok) {
      expect(movedI1.execution.finalScene.points.A.coords).toEqual({ x: -2.2, y: 0.3 });
      expect(movedI1.execution.finalScene.assertions.every((a) => a.passed)).toBe(true);
    }

    const movedI47 = evaluateInteractiveProof(PROP_I_47, {
      A: { x: -1.4, y: 1.9 },
    });
    expect(movedI47.ok).toBe(true);
    if (movedI47.execution.ok) {
      expect(movedI47.execution.finalScene.assertions.every((a) => a.passed)).toBe(true);
    }
  });

  it('preserves the previous valid execution and emits friendly errors on degenerate overrides', () => {
    const prior = executeProof(PROP_I_32, { A: { x: 0.2, y: 2.6 } });
    expect(prior.ok).toBe(true);

    // Collinear triangle vertices A, B, C (all y = -1)
    const collinear = evaluateInteractiveProof(
      PROP_I_32,
      { A: { x: 0, y: -1 } },
      prior,
    );
    expect(collinear.ok).toBe(false);
    expect(collinear.hasCustomOverrides).toBe(true);
    expect(collinear.validationErrors[0]).toContain('Degenerate construction');
    expect(collinear.execution).toBe(prior);

    // Non-finite coordinate without prior fallback falls back to baseline proof
    const nanInput = evaluateInteractiveProof(PROP_I_1, {
      A: { x: Number.NaN, y: 0 },
    });
    expect(nanInput.ok).toBe(false);
    expect(nanInput.execution.ok).toBe(true);
    expect(nanInput.validationErrors[0]).toContain('Override "A"');
  });

  it('computes clamped proof step navigation indices cleanly', () => {
    expect(() => stepProofTraceIndex(0, -1, 'next')).toThrow(RangeError);
    expect(stepProofTraceIndex(0, 0, 'next')).toBe(-1);
    expect(stepProofTraceIndex(-1, 5, 'start')).toBe(0);
    expect(stepProofTraceIndex(0, 5, 'end')).toBe(4);
    expect(stepProofTraceIndex(-1, 5, 'prev')).toBe(-1);
    expect(stepProofTraceIndex(2, 5, 'prev')).toBe(1);
    expect(stepProofTraceIndex(4, 5, 'next')).toBe(4);
    expect(stepProofTraceIndex(1, 5, 'next')).toBe(2);
  });

  it('navigates sequentially across ordered Book I catalog IDs with wrap-around', () => {
    const ids = ['Def.1', 'Post.1', 'I.1', 'I.47'];
    expect(stepCatalogNode([], 'I.1', 1)).toBe('I.1');
    expect(stepCatalogNode(ids, 'I.1', 1)).toBe('I.47');
    expect(stepCatalogNode(ids, 'I.47', 1)).toBe('Def.1');
    expect(stepCatalogNode(ids, 'Def.1', -1)).toBe('I.47');
    expect(stepCatalogNode(ids, 'MISSING', 1)).toBe('Post.1');
  });
});

import { describe, expect, it } from 'vitest';
import { vec2 } from '../../src/core/index.ts';
import { type ProofDefinition, type ProofNodeCategory } from '../../src/services/proofTypes.ts';
import {
  DEFAULT_MAX_COORD,
  validateBookCatalogue,
  validateCoordinate,
  validateDistinctPoints,
  validateNonCollinearTriangle,
  validatePointOverrides,
  validateProofDefinition,
} from '../../src/services/validation.ts';

function sampleProposition(): ProofDefinition {
  return {
    id: 'I.1',
    title: 'Equilateral Triangle',
    statement: 'On a given finite straight line to construct an equilateral triangle.',
    category: 'proposition',
    prerequisites: ['Post.1', 'Post.3'],
    steps: [
      { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
      { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(4, 0), description: 'B' },
      { id: '3', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
      { id: '4', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'B', description: 'cA' },
      { id: '5', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'A', description: 'cB' },
      {
        id: '6',
        type: 'INTERSECT_CIRCLES',
        circle1Id: 'cA',
        circle2Id: 'cB',
        pointId: 'C',
        label: 'C',
        pick: 'first',
        description: 'C',
      },
    ],
  };
}

describe('services/validation', () => {
  it('validates 2D coordinates against finiteness and bounds', () => {
    const okCoord = validateCoordinate({ x: 3, y: -4 });
    expect(okCoord.valid).toBe(true);
    if (okCoord.valid) {
      expect(okCoord.value).toEqual({ x: 3, y: -4 });
      expect(Object.isFrozen(okCoord.value)).toBe(true);
    }

    expect(validateCoordinate({ x: Number.NaN, y: 0 }).valid).toBe(false);
    expect(validateCoordinate({ x: 0, y: Number.POSITIVE_INFINITY }).valid).toBe(false);
    expect(validateCoordinate({ x: DEFAULT_MAX_COORD + 1, y: 0 }).valid).toBe(false);
    expect(validateCoordinate({ x: 0, y: -(DEFAULT_MAX_COORD + 1) }).valid).toBe(false);
    expect(validateCoordinate({ x: 1, y: 1 }, -5).valid).toBe(false);
  });

  it('validates distinct point pairs and non-collinear triangles', () => {
    expect(validateDistinctPoints(vec2(0, 0), vec2(3, 4), 'A', 'B').valid).toBe(true);
    expect(validateDistinctPoints({ x: Number.NaN, y: 0 }, vec2(1, 0), 'A', 'B').valid).toBe(false);
    expect(validateDistinctPoints(vec2(0, 0), { x: Number.POSITIVE_INFINITY, y: 0 }, 'A', 'B').valid).toBe(false);
    expect(validateDistinctPoints(vec2(0, 0), vec2(1, 0), 'A', 'B', -1).valid).toBe(false);
    expect(validateDistinctPoints(vec2(2, 2), vec2(2, 2), 'A', 'B').valid).toBe(false);

    expect(validateNonCollinearTriangle(vec2(0, 0), vec2(4, 0), vec2(2, 3)).valid).toBe(true);
    expect(validateNonCollinearTriangle(vec2(0, 0), vec2(2, 0), vec2(5, 0)).valid).toBe(false);
    expect(validateNonCollinearTriangle(vec2(0, 0), vec2(2, 0), vec2(0, 1), -0.5).valid).toBe(false);
    const nanTri = validateNonCollinearTriangle(
      { x: Number.NaN, y: 0 },
      { x: Number.NaN, y: 0 },
      { x: Number.NaN, y: 0 },
    );
    expect(nanTri.valid).toBe(false);
    if (!nanTri.valid) {
      expect(nanTri.errors).toHaveLength(3);
    }
  });

  it('validates point overrides and catches unknown, out-of-bounds, and degenerate overrides', () => {
    const prop = sampleProposition();
    const validRes = validatePointOverrides(prop, { B: vec2(0, 5) });
    expect(validRes.valid).toBe(true);
    if (validRes.valid) {
      expect(validRes.value.B).toEqual({ x: 0, y: 5 });
    }

    const unknown = validatePointOverrides(prop, { Z: vec2(1, 1) });
    expect(unknown.valid).toBe(false);

    const outOfBounds = validatePointOverrides(prop, { A: vec2(500, 0) }, 100);
    expect(outOfBounds.valid).toBe(false);

    const degenerate = validatePointOverrides(prop, { A: vec2(4, 0), B: vec2(4, 0) });
    expect(degenerate.valid).toBe(false);
    if (!degenerate.valid) {
      expect(degenerate.errors[0]).toContain('Degenerate construction');
    }
  });

  it('validates individual proof definitions including axioms and malformed entries', () => {
    const axiom: ProofDefinition = {
      id: 'Def.1',
      title: 'Point',
      statement: 'A point is that which has no part.',
      category: 'definition',
      prerequisites: [],
      steps: [],
    };
    expect(validateProofDefinition(axiom).valid).toBe(true);
    expect(validateProofDefinition(sampleProposition()).valid).toBe(true);

    const invalidCategory = {
      ...axiom,
      category: 'lemma' as ProofNodeCategory,
    };
    const badMeta = validateProofDefinition({
      id: '  ',
      title: ' ',
      statement: ' ',
      category: 'lemma' as ProofNodeCategory,
      prerequisites: [' ', '  ', 'Post.1', 'Post.1'],
      steps: [
        { id: ' ', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
        { id: 's1', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
        { id: 's1', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(2, 0), description: 'C' },
      ],
    });
    expect(badMeta.valid).toBe(false);
    if (!badMeta.valid) {
      expect(badMeta.errors.length).toBeGreaterThanOrEqual(7);
    }

    const selfRef = validateProofDefinition({
      ...axiom,
      prerequisites: ['Def.1'],
    });
    expect(selfRef.valid).toBe(false);
    expect(validateProofDefinition(invalidCategory).valid).toBe(false);

    const brokenExecution = validateProofDefinition({
      id: 'BadExec',
      title: 'Broken Execution',
      statement: 'Fails at step 1.',
      category: 'proposition',
      prerequisites: [],
      steps: [
        {
          id: 's1',
          type: 'DRAW_SEGMENT',
          segmentId: 'AB',
          fromPointId: 'A',
          toPointId: 'B',
          description: 'Missing points.',
        },
      ],
    });
    expect(brokenExecution.valid).toBe(false);
  });

  it('validates a full Book catalogue and catches duplicates, missing prerequisites, and cycles', () => {
    const post1: ProofDefinition = {
      id: 'Post.1',
      title: 'Postulate 1',
      statement: 'To draw a straight line from any point to any point.',
      category: 'postulate',
      prerequisites: [],
      steps: [],
    };
    const post3: ProofDefinition = {
      id: 'Post.3',
      title: 'Postulate 3',
      statement: 'To describe a circle with any center and distance.',
      category: 'postulate',
      prerequisites: [],
      steps: [],
    };
    const prop = sampleProposition();

    const goodCat = validateBookCatalogue([post1, post3, prop]);
    expect(goodCat.valid).toBe(true);
    if (goodCat.valid) {
      expect(goodCat.value.nodeCount()).toBe(3);
      expect(goodCat.value.hasEdge('Post.1', 'I.1')).toBe(true);
    }

    const dupCat = validateBookCatalogue([post1, post1]);
    expect(dupCat.valid).toBe(false);

    const invalidEntryCat = validateBookCatalogue([{ ...post1, title: '  ' }]);
    expect(invalidEntryCat.valid).toBe(false);

    const missingPrereq = validateBookCatalogue([prop]);
    expect(missingPrereq.valid).toBe(false);

    const cycleA: ProofDefinition = { ...post1, id: 'A', prerequisites: ['B'] };
    const cycleB: ProofDefinition = { ...post3, id: 'B', prerequisites: ['A'] };
    const cyclicCat = validateBookCatalogue([cycleA, cycleB]);
    expect(cyclicCat.valid).toBe(false);
  });
});

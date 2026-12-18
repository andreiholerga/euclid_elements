import { describe, expect, it } from 'vitest';
import { approxEqual, vec2, vec2Equals } from '../../src/core/index.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { type ProofDefinition } from '../../src/services/proofTypes.ts';

function createEuclidI1Definition(): ProofDefinition {
  return {
    id: 'I.1',
    title: 'Equilateral Triangle on a Given Finite Straight Line',
    statement: 'On a given finite straight line to construct an equilateral triangle.',
    category: 'proposition',
    prerequisites: ['Post.1', 'Post.3', 'CN.1'],
    steps: [
      {
        id: 's1',
        type: 'DEFINE_POINT',
        pointId: 'A',
        label: 'A',
        coords: vec2(0, 0),
        draggable: true,
        description: 'Given endpoint A of finite straight line AB.',
      },
      {
        id: 's2',
        type: 'DEFINE_POINT',
        pointId: 'B',
        label: 'B',
        coords: vec2(4, 0),
        draggable: true,
        description: 'Given endpoint B of finite straight line AB.',
      },
      {
        id: 's3',
        type: 'DRAW_SEGMENT',
        segmentId: 'AB',
        fromPointId: 'A',
        toPointId: 'B',
        description: 'Join straight line AB.',
        justification: 'Postulate 1',
        dependsOnNodeId: 'Post.1',
      },
      {
        id: 's4',
        type: 'DRAW_CIRCLE',
        circleId: 'cA',
        centerPointId: 'A',
        radiusPointId: 'B',
        description: 'Describe circle BCD with center A and distance AB.',
        justification: 'Postulate 3',
        dependsOnNodeId: 'Post.3',
      },
      {
        id: 's5',
        type: 'DRAW_CIRCLE',
        circleId: 'cB',
        centerPointId: 'B',
        radiusPointId: 'A',
        description: 'Describe circle ACE with center B and distance BA.',
        justification: 'Postulate 3',
        dependsOnNodeId: 'Post.3',
      },
      {
        id: 's6',
        type: 'INTERSECT_CIRCLES',
        circle1Id: 'cA',
        circle2Id: 'cB',
        pointId: 'C',
        label: 'C',
        pick: 'first',
        description: 'Mark point C where circles cA and cB intersect.',
      },
      {
        id: 's7',
        type: 'DRAW_SEGMENT',
        segmentId: 'AC',
        fromPointId: 'A',
        toPointId: 'C',
        dashed: true,
        description: 'Join straight line AC.',
        justification: 'Postulate 1',
      },
      {
        id: 's8',
        type: 'DRAW_SEGMENT',
        segmentId: 'BC',
        fromPointId: 'B',
        toPointId: 'C',
        description: 'Join straight line BC.',
        justification: 'Postulate 1',
      },
      {
        id: 's9',
        type: 'HIGHLIGHT_POLYGON',
        polygonId: 'triABC',
        vertexPointIds: ['A', 'B', 'C'],
        description: 'Highlight equilateral triangle ABC.',
      },
      {
        id: 's10',
        type: 'ASSERT_EQUAL',
        assertionKind: 'SEGMENT_LENGTH',
        left: ['A', 'C'],
        right: ['A', 'B'],
        description: 'Verify AC equals AB (radii of circle cA).',
        justification: 'Definition 15',
      },
      {
        id: 's11',
        type: 'ASSERT_EQUAL',
        assertionKind: 'SEGMENT_LENGTH',
        left: ['B', 'C'],
        right: ['A', 'B'],
        description: 'Verify BC equals AB (radii of circle cB).',
        justification: 'Common Notion 1',
        dependsOnNodeId: 'CN.1',
      },
      {
        id: 's12',
        type: 'ASSERT_EQUAL',
        assertionKind: 'ANGLE',
        left: ['B', 'A', 'C'],
        right: ['A', 'B', 'C'],
        description: 'Verify base angles at A and B are equal (60 degrees).',
      },
    ],
  };
}

describe('services/proofEngine', () => {
  it('executes Euclid I.1 step-by-step and records immutable scene snapshots', () => {
    const result = executeProof(createEuclidI1Definition());
    expect(result.ok).toBe(true);
    if (!result.ok) {
      return;
    }

    expect(result.proofId).toBe('I.1');
    expect(result.steps).toHaveLength(12);
    expect(Object.keys(result.finalScene.points)).toEqual(['A', 'B', 'C']);
    expect(Object.keys(result.finalScene.segments)).toEqual(['AB', 'AC', 'BC']);
    expect(Object.keys(result.finalScene.circles)).toEqual(['cA', 'cB']);
    expect(result.finalScene.polygons).toHaveLength(1);
    expect(result.finalScene.polygons[0].fillColor).toBe('rgba(59, 130, 246, 0.18)');
    expect(result.finalScene.assertions).toHaveLength(3);
    expect(result.finalScene.segments.AC.dashed).toBe(true);
    expect(result.finalScene.segments.AB.dashed).toBe(false);

    const apex = result.finalScene.points.C.coords;
    expect(approxEqual(apex.x, 2)).toBe(true);
    expect(approxEqual(apex.y, Math.sqrt(12))).toBe(true);
  });

  it('supports point overrides, second circle intersection pick, custom polygon fill, and tangent pick', () => {
    const proof: ProofDefinition = {
      id: 'T.1',
      title: 'Overrides and tangent intersection',
      statement: 'Exercise overrides, second pick, and custom fill.',
      category: 'proposition',
      prerequisites: [],
      steps: [
        {
          id: '1',
          type: 'DEFINE_POINT',
          pointId: 'A',
          label: 'A',
          coords: vec2(0, 0),
          description: 'Point A.',
        },
        {
          id: '2',
          type: 'DEFINE_POINT',
          pointId: 'B',
          label: 'B',
          coords: vec2(2, 0),
          description: 'Point B.',
        },
        {
          id: '3',
          type: 'DRAW_CIRCLE',
          circleId: 'c1',
          centerPointId: 'A',
          radiusPointId: 'B',
          description: 'Circle at A.',
        },
        {
          id: '4',
          type: 'DRAW_CIRCLE',
          circleId: 'c2',
          centerPointId: 'B',
          radiusPointId: 'A',
          description: 'Circle at B.',
        },
        {
          id: '5',
          type: 'INTERSECT_CIRCLES',
          circle1Id: 'c1',
          circle2Id: 'c2',
          pointId: 'C',
          label: 'C',
          pick: 'second',
          description: 'Second intersection.',
        },
        {
          id: '6',
          type: 'HIGHLIGHT_POLYGON',
          polygonId: 'p1',
          vertexPointIds: ['A', 'B', 'C'],
          fillColor: '#ff0000',
          description: 'Highlight polygon.',
        },
      ],
    };

    const res = executeProof(proof, { B: vec2(6, 0) });
    expect(res.ok).toBe(true);
    if (!res.ok) {
      return;
    }
    expect(vec2Equals(res.finalScene.points.B.coords, vec2(6, 0))).toBe(true);
    expect(res.finalScene.points.C.coords.y).toBeLessThan(0);
    expect(res.finalScene.polygons[0].fillColor).toBe('#ff0000');

    const tangentProof: ProofDefinition = {
      id: 'T.tan',
      title: 'Tangent pick',
      statement: 'Tangent circles first pick.',
      category: 'proposition',
      prerequisites: [],
      steps: [
        { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
        { id: '2', type: 'DEFINE_POINT', pointId: 'M', label: 'M', coords: vec2(2, 0), description: 'M' },
        { id: '3', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(5, 0), description: 'B' },
        { id: '4', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'A', radiusPointId: 'M', description: 'c1' },
        { id: '5', type: 'DRAW_CIRCLE', circleId: 'c2', centerPointId: 'B', radiusPointId: 'M', description: 'c2' },
        {
          id: '6',
          type: 'INTERSECT_CIRCLES',
          circle1Id: 'c1',
          circle2Id: 'c2',
          pointId: 'T',
          label: 'T',
          pick: 'first',
          description: 'Tangent point T.',
        },
      ],
    };
    const tanRes = executeProof(tangentProof);
    expect(tanRes.ok).toBe(true);
    if (tanRes.ok) {
      expect(vec2Equals(tanRes.finalScene.points.T.coords, vec2(2, 0))).toBe(true);
    }

    const lineCircleProof: ProofDefinition = {
      id: 'T.lc',
      title: 'Line-circle intersection',
      statement: 'Tangent and secant line-circle picks.',
      category: 'proposition',
      prerequisites: [],
      steps: [
        { id: '1', type: 'DEFINE_POINT', pointId: 'O', label: 'O', coords: vec2(0, 0), description: 'O' },
        { id: '2', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(0, 3), description: 'R' },
        { id: '3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-2, 3), description: 'A' },
        { id: '4', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, 3), description: 'B' },
        { id: '5', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'O', radiusPointId: 'R', description: 'c1' },
        { id: '6', type: 'DRAW_SEGMENT', segmentId: 'tan', fromPointId: 'A', toPointId: 'B', description: 'tan' },
        {
          id: '7',
          type: 'INTERSECT_LINE_CIRCLE',
          segmentId: 'tan',
          circleId: 'c1',
          pointId: 'T',
          label: 'T',
          pick: 'first',
          description: 'Tangent point T.',
        },
        { id: '8', type: 'DEFINE_POINT', pointId: 'P', label: 'P', coords: vec2(-2, 0), description: 'P' },
        { id: '9', type: 'DRAW_SEGMENT', segmentId: 'sec', fromPointId: 'P', toPointId: 'O', description: 'sec' },
        {
          id: '10',
          type: 'INTERSECT_LINE_CIRCLE',
          segmentId: 'sec',
          circleId: 'c1',
          pointId: 'S1',
          label: 'S1',
          pick: 'first',
          description: 'First secant point.',
        },
        {
          id: '11',
          type: 'INTERSECT_LINE_CIRCLE',
          segmentId: 'sec',
          circleId: 'c1',
          pointId: 'S2',
          label: 'S2',
          pick: 'second',
          description: 'Second secant point.',
        },
      ],
    };
    const lcRes = executeProof(lineCircleProof);
    expect(lcRes.ok).toBe(true);
    if (lcRes.ok) {
      expect(vec2Equals(lcRes.finalScene.points.T.coords, vec2(0, 3))).toBe(true);
      expect(vec2Equals(lcRes.finalScene.points.S1.coords, vec2(-3, 0))).toBe(true);
      expect(vec2Equals(lcRes.finalScene.points.S2.coords, vec2(3, 0))).toBe(true);
    }

    const linesProof: ProofDefinition = {
      id: 'T.ll',
      title: 'Line-line intersection',
      statement: 'Intersect two non-parallel lines.',
      category: 'proposition',
      prerequisites: [],
      steps: [
        { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
        { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(4, 4), description: 'B' },
        { id: '3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(0, 4), description: 'C' },
        { id: '4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(4, 0), description: 'D' },
        { id: '5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
        { id: '6', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'CD' },
        {
          id: '7',
          type: 'INTERSECT_LINES',
          segment1Id: 'AB',
          segment2Id: 'CD',
          pointId: 'X',
          label: 'X',
          description: 'Intersection X.',
        },
      ],
    };
    const llRes = executeProof(linesProof);
    expect(llRes.ok).toBe(true);
    if (llRes.ok) {
      expect(vec2Equals(llRes.finalScene.points.X.coords, vec2(2, 2))).toBe(true);
    }
  });

  it('returns structured errors instead of crashing on invalid proof metadata or DSL mistakes', () => {
    const badMeta = executeProof({
      id: '   ',
      title: 'Bad',
      statement: 'Bad',
      category: 'postulate',
      prerequisites: [],
      steps: [],
    });
    expect(badMeta).toEqual({
      ok: false,
      proofId: '   ',
      failedStepIndex: -1,
      error: 'Proof id must be a non-empty string.',
      steps: [],
    });

    const cases: ProofDefinition[] = [
      {
        id: 'empty-desc',
        title: 'Empty description',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: '  ' },
        ],
      },
      {
        id: 'dup-pt',
        title: 'Dup pt',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(1, 1), description: 'Dup A' },
        ],
      },
      {
        id: 'missing-pt',
        title: 'Missing pt',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          {
            id: '1',
            type: 'DRAW_SEGMENT',
            segmentId: 's',
            fromPointId: 'A',
            toPointId: 'B',
            description: 'Missing endpoints.',
          },
        ],
      },
      {
        id: 'dup-seg',
        title: 'Dup seg',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          { id: '3', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
          { id: '4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Dup AB' },
        ],
      },
      {
        id: 'dup-circle',
        title: 'Dup circle',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          { id: '3', type: 'DRAW_CIRCLE', circleId: 'c', centerPointId: 'A', radiusPointId: 'B', description: 'c' },
          { id: '4', type: 'DRAW_CIRCLE', circleId: 'c', centerPointId: 'A', radiusPointId: 'B', description: 'Dup c' },
        ],
      },
      {
        id: 'missing-circle',
        title: 'Missing circle',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          {
            id: '1',
            type: 'INTERSECT_CIRCLES',
            circle1Id: 'c1',
            circle2Id: 'c2',
            pointId: 'P',
            label: 'P',
            pick: 'first',
            description: 'Missing circle.',
          },
        ],
      },
      {
        id: 'disjoint-circles',
        title: 'Disjoint circles',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(10, 0), description: 'C' },
          { id: '4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(11, 0), description: 'D' },
          { id: '5', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'A', radiusPointId: 'B', description: 'c1' },
          { id: '6', type: 'DRAW_CIRCLE', circleId: 'c2', centerPointId: 'C', radiusPointId: 'D', description: 'c2' },
          {
            id: '7',
            type: 'INTERSECT_CIRCLES',
            circle1Id: 'c1',
            circle2Id: 'c2',
            pointId: 'P',
            label: 'P',
            pick: 'first',
            description: 'Disjoint.',
          },
        ],
      },
      {
        id: 'tangent-second',
        title: 'Tangent second pick',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'M', label: 'M', coords: vec2(2, 0), description: 'M' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(5, 0), description: 'B' },
          { id: '4', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'A', radiusPointId: 'M', description: 'c1' },
          { id: '5', type: 'DRAW_CIRCLE', circleId: 'c2', centerPointId: 'B', radiusPointId: 'M', description: 'c2' },
          {
            id: '6',
            type: 'INTERSECT_CIRCLES',
            circle1Id: 'c1',
            circle2Id: 'c2',
            pointId: 'T',
            label: 'T',
            pick: 'second',
            description: 'No second tangent point.',
          },
        ],
      },
      {
        id: 'line-circle-none',
        title: 'Line circle none',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'O', label: 'O', coords: vec2(0, 0), description: 'O' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(1, 0), description: 'R' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 5), description: 'A' },
          { id: '4', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, 5), description: 'B' },
          { id: '5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
          { id: '6', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'O', radiusPointId: 'R', description: 'c1' },
          {
            id: '7',
            type: 'INTERSECT_LINE_CIRCLE',
            segmentId: 'AB',
            circleId: 'c1',
            pointId: 'P',
            label: 'P',
            pick: 'first',
            description: 'Disjoint line and circle.',
          },
        ],
      },
      {
        id: 'line-circle-tangent-second',
        title: 'Line circle tangent second',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'O', label: 'O', coords: vec2(0, 0), description: 'O' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(0, 2), description: 'R' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-2, 2), description: 'A' },
          { id: '4', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, 2), description: 'B' },
          { id: '5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
          { id: '6', type: 'DRAW_CIRCLE', circleId: 'c1', centerPointId: 'O', radiusPointId: 'R', description: 'c1' },
          {
            id: '7',
            type: 'INTERSECT_LINE_CIRCLE',
            segmentId: 'AB',
            circleId: 'c1',
            pointId: 'P',
            label: 'P',
            pick: 'second',
            description: 'Tangent has only 1 point.',
          },
        ],
      },
      {
        id: 'lines-parallel',
        title: 'Lines parallel',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, 0), description: 'B' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(0, 2), description: 'C' },
          { id: '4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(2, 2), description: 'D' },
          { id: '5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'AB' },
          { id: '6', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'CD' },
          {
            id: '7',
            type: 'INTERSECT_LINES',
            segment1Id: 'AB',
            segment2Id: 'CD',
            pointId: 'P',
            label: 'P',
            description: 'Parallel lines.',
          },
        ],
      },
      {
        id: 'missing-seg',
        title: 'Missing seg',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          {
            id: '1',
            type: 'INTERSECT_LINES',
            segment1Id: 'AB',
            segment2Id: 'AC',
            pointId: 'P',
            label: 'P',
            description: 'Missing segment.',
          },
        ],
      },
      {
        id: 'bad-poly-vertices',
        title: 'Poly < 3 vertices',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          {
            id: '3',
            type: 'HIGHLIGHT_POLYGON',
            polygonId: 'p1',
            vertexPointIds: ['A', 'B'],
            description: 'Too few vertices.',
          },
        ],
      },
      {
        id: 'dup-poly',
        title: 'Dup poly',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(0, 1), description: 'C' },
          {
            id: '4',
            type: 'HIGHLIGHT_POLYGON',
            polygonId: 'p1',
            vertexPointIds: ['A', 'B', 'C'],
            description: 'Poly 1.',
          },
          {
            id: '5',
            type: 'HIGHLIGHT_POLYGON',
            polygonId: 'p1',
            vertexPointIds: ['A', 'B', 'C'],
            description: 'Dup poly 1.',
          },
        ],
      },
      {
        id: 'bad-len-arity',
        title: 'Bad segment length arity',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          {
            id: '1',
            type: 'ASSERT_EQUAL',
            assertionKind: 'SEGMENT_LENGTH',
            left: ['A'],
            right: ['A', 'B'],
            description: 'Bad segment arity.',
          },
        ],
      },
      {
        id: 'bad-angle-arity',
        title: 'Bad angle arity',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          {
            id: '1',
            type: 'ASSERT_EQUAL',
            assertionKind: 'ANGLE',
            left: ['A', 'B'],
            right: ['A', 'B', 'C'],
            description: 'Bad angle arity.',
          },
        ],
      },
      {
        id: 'failed-assert',
        title: 'Failed assert',
        statement: '',
        category: 'proposition',
        prerequisites: [],
        steps: [
          { id: '1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 0), description: 'A' },
          { id: '2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(1, 0), description: 'B' },
          { id: '3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(5, 0), description: 'C' },
          {
            id: '4',
            type: 'ASSERT_EQUAL',
            assertionKind: 'SEGMENT_LENGTH',
            left: ['A', 'B'],
            right: ['A', 'C'],
            tolerance: 1e-6,
            description: 'False equality.',
          },
        ],
      },
    ];

    for (const badProof of cases) {
      const res = executeProof(badProof);
      expect(res.ok).toBe(false);
    }

    const degenerate = executeProof(createEuclidI1Definition(), { B: vec2(0, 0) });
    expect(degenerate.ok).toBe(false);
    if (!degenerate.ok) {
      expect(degenerate.failedStepIndex).toBe(2);
    }
  });
});

import { vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 9:
 * To bisect a given rectilinear angle.
 */
export const PROP_I_9: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.9',
  title: 'Proposition I.9 — Angle Bisector',
  statement: 'To bisect a given rectilinear angle.',
  category: 'proposition',
  prerequisites: ['Def.20', 'Post.1', 'Post.3', 'I.1', 'I.3', 'I.8'],
  steps: [
    { id: 'i9-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-2, -1), draggable: true, description: 'Vertex A of the given angle.' },
    { id: 'i9-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, -1), draggable: true, description: 'Point B on the first ray.' },
    { id: 'i9-s3', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(1, 2.5), draggable: true, description: 'Point R on the second ray.' },
    { id: 'i9-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw first ray AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i9-s5', type: 'DRAW_SEGMENT', segmentId: 'AR', fromPointId: 'A', toPointId: 'R', description: 'Draw second ray AR.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i9-s6', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'B', description: 'Cut off AE equal to AB along AR.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i9-s7', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AR', circleId: 'cA', pointId: 'E', label: 'E', pick: 'second', description: 'Mark point E on AR with AE = AB.', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i9-s8', type: 'DRAW_SEGMENT', segmentId: 'BE', fromPointId: 'B', toPointId: 'E', dashed: true, description: 'Join BE.' },
    { id: 'i9-s9', type: 'DRAW_CIRCLE', circleId: 'cB_BE', centerPointId: 'B', radiusPointId: 'E', description: 'Describe circle at B through E for equilateral triangle BFE.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i9-s10', type: 'DRAW_CIRCLE', circleId: 'cE_EB', centerPointId: 'E', radiusPointId: 'B', description: 'Describe circle at E through B for equilateral triangle BFE.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i9-s11', type: 'INTERSECT_CIRCLES', circle1Id: 'cB_BE', circle2Id: 'cE_EB', pointId: 'F', label: 'F', pick: 'second', description: 'Mark apex F of equilateral triangle BFE opposite A.' },
    { id: 'i9-s12', type: 'DRAW_SEGMENT', segmentId: 'BF', fromPointId: 'B', toPointId: 'F', dashed: true, description: 'Join BF.' },
    { id: 'i9-s13', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', dashed: true, description: 'Join EF.' },
    { id: 'i9-s14', type: 'DRAW_SEGMENT', segmentId: 'AF', fromPointId: 'A', toPointId: 'F', description: 'Join bisector AF.' },
    { id: 'i9-s15', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABF', vertexPointIds: ['A', 'B', 'F'], description: 'Highlight triangle ABF.' },
    { id: 'i9-s16', type: 'HIGHLIGHT_POLYGON', polygonId: 'triAEF', vertexPointIds: ['A', 'E', 'F'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight congruent triangle AEF.', justification: 'Prop. I.8', dependsOnNodeId: 'I.8' },
    { id: 'i9-s17', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'B'], right: ['A', 'E'], description: 'Verify AB equals AE.' },
    { id: 'i9-s18', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['B', 'F'], right: ['E', 'F'], description: 'Verify BF equals EF (equilateral triangle BFE).' },
    { id: 'i9-s19', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'F'], right: ['E', 'A', 'F'], description: 'By SSS congruence (Prop. I.8), angle BAF equals angle EAF.', justification: 'Prop. I.8', dependsOnNodeId: 'I.8' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 10:
 * To bisect a given finite straight line.
 */
export const PROP_I_10: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.10',
  title: 'Proposition I.10 — Segment Bisector (Midpoint)',
  statement: 'To bisect a given finite straight line.',
  category: 'proposition',
  prerequisites: ['Def.20', 'Post.1', 'Post.3', 'I.1', 'I.4', 'I.9'],
  steps: [
    { id: 'i10-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, 0), draggable: true, description: 'First endpoint A of finite straight line AB.' },
    { id: 'i10-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3, 0), draggable: true, description: 'Second endpoint B of finite straight line AB.' },
    { id: 'i10-s3', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw finite straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i10-s4', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'B', description: 'Describe circle at A through B.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i10-s5', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'A', description: 'Describe circle at B through A.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i10-s6', type: 'INTERSECT_CIRCLES', circle1Id: 'cA', circle2Id: 'cB', pointId: 'C', label: 'C', pick: 'first', description: 'Mark upper equilateral apex C.' },
    { id: 'i10-s7', type: 'INTERSECT_CIRCLES', circle1Id: 'cA', circle2Id: 'cB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark lower apex D defining the angle bisector of ∠ACB.' },
    { id: 'i10-s8', type: 'DRAW_SEGMENT', segmentId: 'CA', fromPointId: 'C', toPointId: 'A', description: 'Join CA.' },
    { id: 'i10-s9', type: 'DRAW_SEGMENT', segmentId: 'CB', fromPointId: 'C', toPointId: 'B', description: 'Join CB.' },
    { id: 'i10-s10', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', dashed: true, description: 'Draw bisector CD of angle ACB (Prop. I.9).', justification: 'Prop. I.9', dependsOnNodeId: 'I.9' },
    { id: 'i10-s11', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'CD', pointId: 'M', label: 'M', description: 'Mark midpoint M where bisector CD meets AB.' },
    { id: 'i10-s12', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'C', 'M'], right: ['B', 'C', 'M'], description: 'Angles ACM and BCM are equal.', justification: 'Prop. I.9', dependsOnNodeId: 'I.9' },
    { id: 'i10-s13', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'M'], right: ['B', 'M'], description: 'By SAS congruence (Prop. I.4) on ACM and BCM, AM equals BM.', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 11:
 * To draw a straight line at right angles to a given straight line from a given point on it.
 */
export const PROP_I_11: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.11',
  title: 'Proposition I.11 — Perpendicular from Point on Line',
  statement: 'To draw a straight line at right angles to a given straight line from a given point on it.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Def.20', 'Post.1', 'Post.3', 'I.1', 'I.3', 'I.8'],
  steps: [
    { id: 'i11-s1', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(-2, 0), draggable: true, description: 'Point D taken at random on one side of C along the given line.' },
    { id: 'i11-s2', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(0, 0), draggable: true, description: 'Given point C on the straight line.' },
    { id: 'i11-s3', type: 'DRAW_SEGMENT', segmentId: 'DC', fromPointId: 'D', toPointId: 'C', description: 'Draw base segment DC.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i11-s4', type: 'DRAW_CIRCLE', circleId: 'cC', centerPointId: 'C', radiusPointId: 'D', description: 'Describe circle at C with radius CD to cut off CE = CD (Prop. I.3).', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i11-s5', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'DC', circleId: 'cC', pointId: 'E', label: 'E', pick: 'second', description: 'Mark point E on the opposite side of C with CE = CD.', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i11-s6', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', description: 'Draw full base DE containing C.' },
    { id: 'i11-s7', type: 'DRAW_CIRCLE', circleId: 'cD', centerPointId: 'D', radiusPointId: 'E', description: 'Describe circle at D through E for equilateral triangle FDE.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i11-s8', type: 'DRAW_CIRCLE', circleId: 'cE', centerPointId: 'E', radiusPointId: 'D', description: 'Describe circle at E through D for equilateral triangle FDE.', justification: 'Prop. I.1', dependsOnNodeId: 'I.1' },
    { id: 'i11-s9', type: 'INTERSECT_CIRCLES', circle1Id: 'cD', circle2Id: 'cE', pointId: 'F', label: 'F', pick: 'first', description: 'Mark equilateral apex F.' },
    { id: 'i11-s10', type: 'DRAW_SEGMENT', segmentId: 'DF', fromPointId: 'D', toPointId: 'F', dashed: true, description: 'Join DF.' },
    { id: 'i11-s11', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', dashed: true, description: 'Join EF.' },
    { id: 'i11-s12', type: 'DRAW_SEGMENT', segmentId: 'CF', fromPointId: 'C', toPointId: 'F', description: 'Join perpendicular CF.' },
    { id: 'i11-s13', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['C', 'D'], right: ['C', 'E'], description: 'CD equals CE by construction.' },
    { id: 'i11-s14', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['D', 'F'], right: ['E', 'F'], description: 'DF equals EF (equilateral triangle FDE).' },
    { id: 'i11-s15', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['D', 'C', 'F'], right: ['E', 'C', 'F'], description: 'By SSS congruence (Prop. I.8), adjacent angles DCF and ECF are equal right angles (Def. 10).', justification: 'Def. 10 & I.8', dependsOnNodeId: 'Def.10' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 12:
 * To a given infinite straight line, from a given point which is not on it, to draw a perpendicular straight line.
 */
export const PROP_I_12: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.12',
  title: 'Proposition I.12 — Perpendicular from External Point',
  statement:
    'To a given infinite straight line, from a given point which is not on it, to draw a perpendicular straight line.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Def.15', 'Post.1', 'Post.3', 'I.8', 'I.10'],
  steps: [
    { id: 'i12-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, 0), draggable: true, description: 'First point A on the given straight line.' },
    { id: 'i12-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3, 0), draggable: true, description: 'Second point B on the given straight line.' },
    { id: 'i12-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(0.8, 2.5), draggable: true, description: 'External point C not lying on line AB.' },
    { id: 'i12-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i12-s5', type: 'DRAW_CIRCLE', circleId: 'cC', centerPointId: 'C', radiusPointId: 'A', description: 'Describe circle centered at C cutting line AB at two points.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i12-s6', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cC', pointId: 'G', label: 'G', pick: 'first', description: 'Mark first intersection G on line AB.' },
    { id: 'i12-s7', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cC', pointId: 'E', label: 'E', pick: 'second', description: 'Mark second intersection E on line AB.' },
    { id: 'i12-s8', type: 'DRAW_CIRCLE', circleId: 'cG', centerPointId: 'G', radiusPointId: 'E', description: 'Bisect GE (Prop. I.10): circle centered at G through E.', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i12-s9', type: 'DRAW_CIRCLE', circleId: 'cE', centerPointId: 'E', radiusPointId: 'G', description: 'Bisect GE (Prop. I.10): circle centered at E through G.', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i12-s10', type: 'INTERSECT_CIRCLES', circle1Id: 'cG', circle2Id: 'cE', pointId: 'P', label: 'P', pick: 'first', description: 'First bisector apex P.' },
    { id: 'i12-s11', type: 'INTERSECT_CIRCLES', circle1Id: 'cG', circle2Id: 'cE', pointId: 'Q', label: 'Q', pick: 'second', description: 'Second bisector apex Q.' },
    { id: 'i12-s12', type: 'DRAW_SEGMENT', segmentId: 'PQ', fromPointId: 'P', toPointId: 'Q', dashed: true, description: 'Join PQ to bisect GE.' },
    { id: 'i12-s13', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'PQ', pointId: 'H', label: 'H', description: 'Mark midpoint H of GE (Prop. I.10).', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i12-s14', type: 'DRAW_SEGMENT', segmentId: 'CG', fromPointId: 'C', toPointId: 'G', dashed: true, description: 'Join radius CG.' },
    { id: 'i12-s15', type: 'DRAW_SEGMENT', segmentId: 'CE', fromPointId: 'C', toPointId: 'E', dashed: true, description: 'Join radius CE.' },
    { id: 'i12-s16', type: 'DRAW_SEGMENT', segmentId: 'CH', fromPointId: 'C', toPointId: 'H', description: 'Join CH perpendicular to AB.' },
    { id: 'i12-s17', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['C', 'G'], right: ['C', 'E'], description: 'Radii CG and CE are equal.', justification: 'Definition 15', dependsOnNodeId: 'Def.15' },
    { id: 'i12-s18', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['H', 'G'], right: ['H', 'E'], description: 'H bisects GE so HG equals HE.' },
    { id: 'i12-s19', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['C', 'H', 'G'], right: ['C', 'H', 'E'], description: 'By SSS congruence (Prop. I.8), angles CHG and CHE are equal right angles (Def. 10).', justification: 'Def. 10 & I.8', dependsOnNodeId: 'Def.10' },
  ],
});

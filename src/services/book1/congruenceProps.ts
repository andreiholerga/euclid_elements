import { vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 4:
 * Side-Angle-Side (SAS) triangle congruence.
 */
export const PROP_I_4: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.4',
  title: 'Proposition I.4 — SAS Triangle Congruence',
  statement:
    'If two triangles have the two sides equal to two sides respectively, and have the angles contained by the equal straight lines equal, then they also have the base equal to the base, the triangle equals the triangle, and the remaining angles equal the remaining angles respectively.',
  category: 'proposition',
  prerequisites: ['Def.4', 'Def.20', 'Post.1', 'CN.4'],
  steps: [
    { id: 'i4-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-4, -1), description: 'Vertex A of first triangle ABC.' },
    { id: 'i4-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-1, -1), description: 'Vertex B of first triangle ABC.' },
    { id: 'i4-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, 1.5), description: 'Vertex C of first triangle ABC.' },
    { id: 'i4-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(2, -1), description: 'Vertex D of second triangle DEF.' },
    { id: 'i4-s5', type: 'DEFINE_POINT', pointId: 'E', label: 'E', coords: vec2(2, 2), description: 'Vertex E of second triangle DEF (|DE| = |AB|).' },
    { id: 'i4-s6', type: 'DEFINE_POINT', pointId: 'F', label: 'F', coords: vec2(-0.5, 0), description: 'Vertex F of second triangle DEF (|DF| = |AC|, ∠EDF = ∠BAC).' },
    { id: 'i4-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i4-s8', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw side AC.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i4-s9', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw base BC.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i4-s10', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', description: 'Draw side DE equal to AB.' },
    { id: 'i4-s11', type: 'DRAW_SEGMENT', segmentId: 'DF', fromPointId: 'D', toPointId: 'F', description: 'Draw side DF equal to AC.' },
    { id: 'i4-s12', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', description: 'Draw base EF.' },
    { id: 'i4-s13', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight triangle ABC.', justification: 'Common Notion 4', dependsOnNodeId: 'CN.4' },
    { id: 'i4-s14', type: 'HIGHLIGHT_POLYGON', polygonId: 'triDEF', vertexPointIds: ['D', 'E', 'F'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight superposed triangle DEF.', justification: 'Common Notion 4', dependsOnNodeId: 'CN.4' },
    { id: 'i4-s15', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'B'], right: ['D', 'E'], description: 'Hypothesis: AB equals DE.' },
    { id: 'i4-s16', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'C'], right: ['D', 'F'], description: 'Hypothesis: AC equals DF.' },
    { id: 'i4-s17', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'C'], right: ['E', 'D', 'F'], description: 'Hypothesis: contained angle BAC equals EDF.' },
    { id: 'i4-s18', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['B', 'C'], right: ['E', 'F'], description: 'By superposition (CN.4), base BC equals base EF.', justification: 'Common Notion 4', dependsOnNodeId: 'CN.4' },
    { id: 'i4-s19', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'C'], right: ['D', 'E', 'F'], description: 'Remaining angle ABC equals DEF.' },
    { id: 'i4-s20', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'C', 'B'], right: ['D', 'F', 'E'], description: 'Remaining angle ACB equals DFE.' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 5 (Pons Asinorum):
 * In isosceles triangles the angles at the base equal one another.
 */
export const PROP_I_5: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.5',
  title: 'Proposition I.5 — Isosceles Base Angles',
  statement:
    'In isosceles triangles the angles at the base equal one another, and, if the equal straight lines are produced further, then the angles under the base equal one another.',
  category: 'proposition',
  prerequisites: ['Def.20', 'Post.1', 'Post.2', 'Post.3', 'CN.3', 'I.3', 'I.4'],
  steps: [
    { id: 'i5-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 2.5), draggable: true, description: 'Apex A of isosceles triangle ABC.' },
    { id: 'i5-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-1.5, 0), draggable: true, description: 'Left base vertex B.' },
    { id: 'i5-s3', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(1.5, 0), draggable: true, description: 'Direction point R from A for equal side AC.' },
    { id: 'i5-s4', type: 'DRAW_SEGMENT', segmentId: 'AR', fromPointId: 'A', toPointId: 'R', dashed: true, description: 'Ray AR along which AC is laid off.' },
    { id: 'i5-s5', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'B', description: 'Describe circle at A through B so AC = AB.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i5-s6', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AR', circleId: 'cA', pointId: 'C', label: 'C', pick: 'second', description: 'Cut off AC equal to AB along ray AR.', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i5-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i5-s8', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw equal side AC.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i5-s9', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw base BC.' },
    { id: 'i5-s10', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'A', description: 'Describe circle at B with radius BA to produce AB.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i5-s11', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cB', pointId: 'F', label: 'F', pick: 'second', description: 'Produce AB beyond B to F so BF = AB.', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i5-s12', type: 'DRAW_CIRCLE', circleId: 'cC', centerPointId: 'C', radiusPointId: 'A', description: 'Describe circle at C with radius CA to produce AC.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i5-s13', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AC', circleId: 'cC', pointId: 'G', label: 'G', pick: 'second', description: 'Produce AC beyond C to G so CG = AC = BF.', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i5-s14', type: 'DRAW_SEGMENT', segmentId: 'BF', fromPointId: 'B', toPointId: 'F', dashed: true, description: 'Extension BF.' },
    { id: 'i5-s15', type: 'DRAW_SEGMENT', segmentId: 'CG', fromPointId: 'C', toPointId: 'G', dashed: true, description: 'Extension CG.' },
    { id: 'i5-s16', type: 'DRAW_SEGMENT', segmentId: 'FC', fromPointId: 'F', toPointId: 'C', dashed: true, description: 'Join FC.' },
    { id: 'i5-s17', type: 'DRAW_SEGMENT', segmentId: 'BG', fromPointId: 'B', toPointId: 'G', dashed: true, description: 'Join BG.' },
    { id: 'i5-s18', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight isosceles triangle ABC.', justification: 'Definition 20', dependsOnNodeId: 'Def.20' },
    { id: 'i5-s19', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'F'], right: ['A', 'G'], description: 'Since AB = AC and BF = CG, AF equals AG.' },
    { id: 'i5-s20', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['F', 'C'], right: ['B', 'G'], description: 'By Prop. I.4 on triangles AFC and AGB, FC equals BG.', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
    { id: 'i5-s21', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['C', 'B', 'F'], right: ['B', 'C', 'G'], description: 'Angles under the base CBF and BCG are equal (Prop. I.4 on BFC and CGB).', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
    { id: 'i5-s22', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'C'], right: ['A', 'C', 'B'], description: 'Subtracting equal parts (CN.3) yields equal base angles ABC = ACB.', justification: 'Common Notion 3', dependsOnNodeId: 'CN.3' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 6:
 * Converse of I.5 — equal base angles imply an isosceles triangle.
 */
export const PROP_I_6: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.6',
  title: 'Proposition I.6 — Converse of Isosceles Base Angles',
  statement:
    'If in a triangle two angles equal one another, then the sides opposite the equal angles also equal one another.',
  category: 'proposition',
  prerequisites: ['Def.20', 'Post.1', 'CN.5', 'I.3', 'I.4'],
  steps: [
    { id: 'i6-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 3), description: 'Apex A of triangle ABC.' },
    { id: 'i6-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-2, 0), description: 'Left base vertex B.' },
    { id: 'i6-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(2, 0), description: 'Right base vertex C.' },
    { id: 'i6-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(-1, 1.5), description: 'Hypothetical cut-off point D on AB for reductio illustration.' },
    { id: 'i6-s5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i6-s6', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw base BC.' },
    { id: 'i6-s7', type: 'DRAW_SEGMENT', segmentId: 'CA', fromPointId: 'C', toPointId: 'A', description: 'Draw side CA.' },
    { id: 'i6-s8', type: 'DRAW_SEGMENT', segmentId: 'DC', fromPointId: 'D', toPointId: 'C', dashed: true, description: 'Join DC: if AB > AC and DB = AC (I.3), then △DBC ≅ △ACB (I.4), contradicting CN.5.', justification: 'CN.5 & I.4', dependsOnNodeId: 'CN.5' },
    { id: 'i6-s9', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight triangle ABC.' },
    { id: 'i6-s10', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'C'], right: ['A', 'C', 'B'], description: 'Hypothesis: base angle ABC equals ACB.' },
    { id: 'i6-s11', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'B'], right: ['A', 'C'], description: 'Conclusion: side AB equals side AC.' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 7:
 * Uniqueness of two segments constructed from the endpoints on the same side.
 */
export const PROP_I_7: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.7',
  title: 'Proposition I.7 — Uniqueness on the Same Side',
  statement:
    'Given two straight lines constructed from the ends of a straight line and meeting in a point, there cannot be constructed from the ends of the same straight line, and on the same side of it, two other straight lines meeting in another point and equal to the former two respectively.',
  category: 'proposition',
  prerequisites: ['Post.1', 'Post.3', 'CN.5', 'I.5'],
  steps: [
    { id: 'i7-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-2, 0), draggable: true, description: 'Left base endpoint A.' },
    { id: 'i7-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, 0), draggable: true, description: 'Right base endpoint B.' },
    { id: 'i7-s3', type: 'DEFINE_POINT', pointId: 'R', label: 'R', coords: vec2(0.5, 2.2), draggable: true, description: 'Witness apex R fixing radii |AR| and |BR|.' },
    { id: 'i7-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw base straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i7-s5', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'R', description: 'Circle at A with radius AR.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i7-s6', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'R', description: 'Circle at B with radius BR.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i7-s7', type: 'INTERSECT_CIRCLES', circle1Id: 'cA', circle2Id: 'cB', pointId: 'C', label: 'C', pick: 'first', description: 'Unique intersection C on the positive half-plane of AB.' },
    { id: 'i7-s8', type: 'INTERSECT_CIRCLES', circle1Id: 'cA', circle2Id: 'cB', pointId: 'C2', label: 'C2', pick: 'second', description: 'Second intersection C2 necessarily lies on the opposite side of AB.' },
    { id: 'i7-s9', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Join AC.' },
    { id: 'i7-s10', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Join BC.' },
    { id: 'i7-s11', type: 'DRAW_SEGMENT', segmentId: 'AC2', fromPointId: 'A', toPointId: 'C2', dashed: true, description: 'Opposite-side mirror AC2.' },
    { id: 'i7-s12', type: 'DRAW_SEGMENT', segmentId: 'BC2', fromPointId: 'B', toPointId: 'C2', dashed: true, description: 'Opposite-side mirror BC2.' },
    { id: 'i7-s13', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight unique upper triangle ABC.' },
    { id: 'i7-s14', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'C'], right: ['A', 'C2'], description: 'Equal distance from A occurs only once per side of AB.' },
    { id: 'i7-s15', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['B', 'C'], right: ['B', 'C2'], description: 'Equal distance from B occurs only once per side of AB.' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 8:
 * Side-Side-Side (SSS) triangle congruence.
 */
export const PROP_I_8: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.8',
  title: 'Proposition I.8 — SSS Triangle Congruence',
  statement:
    'If two triangles have the two sides equal to two sides respectively, and also have the base equal to the base, then they also have the angles equal which are contained by the equal straight lines.',
  category: 'proposition',
  prerequisites: ['Post.1', 'CN.4', 'I.7'],
  steps: [
    { id: 'i8-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-4, -1), description: 'Vertex A of first triangle ABC.' },
    { id: 'i8-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-1, -1), description: 'Vertex B of first triangle ABC.' },
    { id: 'i8-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, 1), description: 'Vertex C of first triangle ABC.' },
    { id: 'i8-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(3, -1), description: 'Vertex D of second triangle DEF.' },
    { id: 'i8-s5', type: 'DEFINE_POINT', pointId: 'E', label: 'E', coords: vec2(3, 2), description: 'Vertex E of second triangle DEF.' },
    { id: 'i8-s6', type: 'DEFINE_POINT', pointId: 'F', label: 'F', coords: vec2(1, 0), description: 'Vertex F of second triangle DEF.' },
    { id: 'i8-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw base AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i8-s8', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw side AC.' },
    { id: 'i8-s9', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw side BC.' },
    { id: 'i8-s10', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', description: 'Draw base DE.' },
    { id: 'i8-s11', type: 'DRAW_SEGMENT', segmentId: 'DF', fromPointId: 'D', toPointId: 'F', description: 'Draw side DF.' },
    { id: 'i8-s12', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', description: 'Draw side EF.' },
    { id: 'i8-s13', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight triangle ABC.' },
    { id: 'i8-s14', type: 'HIGHLIGHT_POLYGON', polygonId: 'triDEF', vertexPointIds: ['D', 'E', 'F'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight congruent triangle DEF.', justification: 'Prop. I.7 & CN.4', dependsOnNodeId: 'I.7' },
    { id: 'i8-s15', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'B'], right: ['D', 'E'], description: 'Hypothesis: AB equals DE.' },
    { id: 'i8-s16', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'C'], right: ['D', 'F'], description: 'Hypothesis: AC equals DF.' },
    { id: 'i8-s17', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['B', 'C'], right: ['E', 'F'], description: 'Hypothesis: BC equals EF.' },
    { id: 'i8-s18', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'C'], right: ['E', 'D', 'F'], description: 'Conclusion: angle BAC equals EDF.' },
    { id: 'i8-s19', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'C'], right: ['D', 'E', 'F'], description: 'Conclusion: angle ABC equals DEF.' },
    { id: 'i8-s20', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'C', 'B'], right: ['D', 'F', 'E'], description: 'Conclusion: angle ACB equals DFE.' },
  ],
});

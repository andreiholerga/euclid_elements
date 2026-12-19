import { vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 13:
 * Angles on a straight line (linear pair) sum to two right angles.
 */
export const PROP_I_13: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.13',
  title: 'Proposition I.13 — Linear Pair Equals Two Right Angles',
  statement:
    'If a straight line set up on a straight line make angles, it will make either two right angles or angles equal to two right angles.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Post.1', 'CN.2', 'I.11'],
  steps: [
    { id: 'i13-s1', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, 0), draggable: true, description: 'Left endpoint C of base straight line.' },
    { id: 'i13-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(0, 0), draggable: true, description: 'Vertex B on the base straight line.' },
    { id: 'i13-s3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(1.8, 2.2), draggable: true, description: 'Point A defining the standing ray BA.' },
    { id: 'i13-s4', type: 'DRAW_SEGMENT', segmentId: 'CB', fromPointId: 'C', toPointId: 'B', description: 'Draw base ray CB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i13-s5', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'C', description: 'Extend CB past B to D with BD = BC.' },
    { id: 'i13-s6', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'CB', circleId: 'cB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark collinear point D opposite C across B.' },
    { id: 'i13-s7', type: 'DRAW_SEGMENT', segmentId: 'BD', fromPointId: 'B', toPointId: 'D', description: 'Draw ray BD completing straight line CBD.' },
    { id: 'i13-s8', type: 'DRAW_SEGMENT', segmentId: 'BA', fromPointId: 'B', toPointId: 'A', description: 'Draw standing straight line BA.' },
    { id: 'i13-s9', type: 'DRAW_CIRCLE', circleId: 'cC', centerPointId: 'C', radiusPointId: 'D', description: 'Erect perpendicular BE at B (Prop. I.11): circle at C through D.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i13-s10', type: 'DRAW_CIRCLE', circleId: 'cD', centerPointId: 'D', radiusPointId: 'C', description: 'Erect perpendicular BE at B (Prop. I.11): circle at D through C.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i13-s11', type: 'INTERSECT_CIRCLES', circle1Id: 'cC', circle2Id: 'cD', pointId: 'E', label: 'E', pick: 'first', description: 'Mark perpendicular apex E above B.' },
    { id: 'i13-s12', type: 'DRAW_SEGMENT', segmentId: 'BE', fromPointId: 'B', toPointId: 'E', dashed: true, description: 'Draw perpendicular BE at right angles to CD.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i13-s13', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['C', 'B', 'E'], right: ['D', 'B', 'E'], description: 'CBE and DBE are equal right angles (Def. 10), so CBA + ABD = CBE + EBA + ABD = 2 right angles (CN.2).', justification: 'Def. 10 & CN.2', dependsOnNodeId: 'CN.2' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 14:
 * Converse of I.13 — adjacent angles summing to two right angles form a straight line.
 */
export const PROP_I_14: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.14',
  title: 'Proposition I.14 — Straight Line from Supplementary Angles',
  statement:
    'If with any straight line, and at a point on it, two straight lines not lying on the same side make the adjacent angles equal to two right angles, the two straight lines will be in a straight line with one another.',
  category: 'proposition',
  prerequisites: ['Post.1', 'Post.2', 'CN.1', 'CN.3', 'I.13'],
  steps: [
    { id: 'i14-s1', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, 0), draggable: true, description: 'Endpoint C of first line CB.' },
    { id: 'i14-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(0, 0), draggable: true, description: 'Shared vertex B.' },
    { id: 'i14-s3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(1.5, 2.5), draggable: true, description: 'Endpoint A of standing line AB.' },
    { id: 'i14-s4', type: 'DRAW_SEGMENT', segmentId: 'CB', fromPointId: 'C', toPointId: 'B', description: 'Draw ray CB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i14-s5', type: 'DRAW_SEGMENT', segmentId: 'BA', fromPointId: 'B', toPointId: 'A', description: 'Draw standing line AB.' },
    { id: 'i14-s6', type: 'DRAW_CIRCLE', circleId: 'cB', centerPointId: 'B', radiusPointId: 'C', description: 'Produce CB past B to D (Post. 2) to verify coincidence with the supplementary ray.', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i14-s7', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'CB', circleId: 'cB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark point D in a straight line with CB.' },
    { id: 'i14-s8', type: 'DRAW_SEGMENT', segmentId: 'BD', fromPointId: 'B', toPointId: 'D', description: 'Draw collinear ray BD.' },
    { id: 'i14-s9', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['B', 'C'], right: ['B', 'D'], description: 'BD equals BC along the produced straight line, where ∠CBA + ∠ABD equals two right angles (Prop. I.13).', justification: 'Prop. I.13', dependsOnNodeId: 'I.13' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 15:
 * Vertical angles formed by two intersecting straight lines are equal.
 */
export const PROP_I_15: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.15',
  title: 'Proposition I.15 — Vertical Angles Equal',
  statement:
    'If two straight lines cut one another, then they make the vertical angles equal to one another.',
  category: 'proposition',
  prerequisites: ['Post.1', 'CN.1', 'CN.3', 'I.13'],
  steps: [
    { id: 'i15-s1', type: 'DEFINE_POINT', pointId: 'E', label: 'E', coords: vec2(0, 0), draggable: true, description: 'Intersection point E of the two straight lines.' },
    { id: 'i15-s2', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, -1), draggable: true, description: 'Point A on the first straight line.' },
    { id: 'i15-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-2, 2.2), draggable: true, description: 'Point C on the second straight line.' },
    { id: 'i15-s4', type: 'DRAW_SEGMENT', segmentId: 'AE', fromPointId: 'A', toPointId: 'E', description: 'Draw ray AE.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i15-s5', type: 'DRAW_SEGMENT', segmentId: 'CE', fromPointId: 'C', toPointId: 'E', description: 'Draw ray CE.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i15-s6', type: 'DRAW_CIRCLE', circleId: 'cE_A', centerPointId: 'E', radiusPointId: 'A', description: 'Extend AE past E to B.' },
    { id: 'i15-s7', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AE', circleId: 'cE_A', pointId: 'B', label: 'B', pick: 'second', description: 'Mark collinear opposite point B on line AE.' },
    { id: 'i15-s8', type: 'DRAW_CIRCLE', circleId: 'cE_C', centerPointId: 'E', radiusPointId: 'C', description: 'Extend CE past E to D.' },
    { id: 'i15-s9', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'CE', circleId: 'cE_C', pointId: 'D', label: 'D', pick: 'second', description: 'Mark collinear opposite point D on line CE.' },
    { id: 'i15-s10', type: 'DRAW_SEGMENT', segmentId: 'EB', fromPointId: 'E', toPointId: 'B', description: 'Complete straight line AB.' },
    { id: 'i15-s11', type: 'DRAW_SEGMENT', segmentId: 'ED', fromPointId: 'E', toPointId: 'D', description: 'Complete straight line CD.' },
    { id: 'i15-s12', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'E', 'C'], right: ['B', 'E', 'D'], description: 'Since ∠AEC + ∠CEB = 2R = ∠CEB + ∠BED (I.13), subtracting ∠CEB gives ∠AEC = ∠BED (CN.3).', justification: 'Prop. I.13 & CN.3', dependsOnNodeId: 'I.13' },
    { id: 'i15-s13', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'E', 'D'], right: ['B', 'E', 'C'], description: 'Similarly, opposite vertical angles AED and BEC are equal.', justification: 'Common Notion 3', dependsOnNodeId: 'CN.3' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 16:
 * An exterior angle of a triangle is greater than either remote interior angle.
 */
export const PROP_I_16: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.16',
  title: 'Proposition I.16 — Exterior Angle Theorem',
  statement:
    'In any triangle, if one of the sides be produced, the exterior angle is greater than either of the interior and opposite angles.',
  category: 'proposition',
  prerequisites: ['Post.1', 'Post.2', 'CN.5', 'I.3', 'I.4', 'I.10', 'I.15'],
  steps: [
    { id: 'i16-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-2, 2.5), draggable: true, description: 'Vertex A of triangle ABC.' },
    { id: 'i16-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-3, 0), draggable: true, description: 'Vertex B of triangle ABC.' },
    { id: 'i16-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(1.5, 0), draggable: true, description: 'Vertex C of triangle ABC.' },
    { id: 'i16-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i16-s5', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw base BC.' },
    { id: 'i16-s6', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw side AC.' },
    { id: 'i16-s7', type: 'DRAW_CIRCLE', circleId: 'cC_CB', centerPointId: 'C', radiusPointId: 'B', description: 'Produce BC past C to D (Post. 2).' },
    { id: 'i16-s8', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BC', circleId: 'cC_CB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark point D forming exterior angle ACD.', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i16-s9', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', dashed: true, description: 'Draw produced extension CD.' },
    { id: 'i16-s10', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Bisect AC (Prop. I.10): circle at A through C.', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i16-s11', type: 'DRAW_CIRCLE', circleId: 'cC_CA', centerPointId: 'C', radiusPointId: 'A', description: 'Bisect AC (Prop. I.10): circle at C through A.', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i16-s12', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_AC', circle2Id: 'cC_CA', pointId: 'P', label: 'P', pick: 'first', description: 'First bisector apex P.' },
    { id: 'i16-s13', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_AC', circle2Id: 'cC_CA', pointId: 'Q', label: 'Q', pick: 'second', description: 'Second bisector apex Q.' },
    { id: 'i16-s14', type: 'DRAW_SEGMENT', segmentId: 'PQ', fromPointId: 'P', toPointId: 'Q', dashed: true, description: 'Perpendicular bisector PQ of AC.' },
    { id: 'i16-s15', type: 'INTERSECT_LINES', segment1Id: 'AC', segment2Id: 'PQ', pointId: 'E', label: 'E', description: 'Mark midpoint E of AC (Prop. I.10).', justification: 'Prop. I.10', dependsOnNodeId: 'I.10' },
    { id: 'i16-s16', type: 'DRAW_SEGMENT', segmentId: 'BE', fromPointId: 'B', toPointId: 'E', dashed: true, description: 'Join BE.' },
    { id: 'i16-s17', type: 'DRAW_CIRCLE', circleId: 'cE_EB', centerPointId: 'E', radiusPointId: 'B', description: 'Extend BE past E to F so EF = BE (Prop. I.3).', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i16-s18', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BE', circleId: 'cE_EB', pointId: 'F', label: 'F', pick: 'second', description: 'Mark point F on BE produced with EF = BE.' },
    { id: 'i16-s19', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', dashed: true, description: 'Extension EF.' },
    { id: 'i16-s20', type: 'DRAW_SEGMENT', segmentId: 'CF', fromPointId: 'C', toPointId: 'F', dashed: true, description: 'Join CF.' },
    { id: 'i16-s21', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABE', vertexPointIds: ['A', 'B', 'E'], description: 'Highlight triangle ABE.' },
    { id: 'i16-s22', type: 'HIGHLIGHT_POLYGON', polygonId: 'triCFE', vertexPointIds: ['C', 'F', 'E'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight congruent triangle CFE.', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
    { id: 'i16-s23', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'E', 'B'], right: ['C', 'E', 'F'], description: 'Vertical angles AEB and CEF are equal (Prop. I.15).', justification: 'Prop. I.15', dependsOnNodeId: 'I.15' },
    { id: 'i16-s24', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'E'], right: ['F', 'C', 'E'], description: 'By SAS congruence (Prop. I.4), ∠BAE = ∠FCE < ∠ACD (CN.5).', justification: 'Prop. I.4 & CN.5', dependsOnNodeId: 'CN.5' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 22:
 * Construct a triangle from three straight lines satisfying the triangle inequality.
 */
export const PROP_I_22: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.22',
  title: 'Proposition I.22 — Triangle from Three Segments',
  statement:
    'Out of three straight lines, which are equal to three given straight lines, to construct a triangle: thus it is necessary that two of the straight lines taken together in any manner should be greater than the remaining one.',
  category: 'proposition',
  prerequisites: ['Def.15', 'Post.1', 'Post.3', 'CN.1', 'I.3'],
  steps: [
    { id: 'i22-s1', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(-5, -1), description: 'Start D of first laid-off length DF = 3.' },
    { id: 'i22-s2', type: 'DEFINE_POINT', pointId: 'F', label: 'F', coords: vec2(-2, -1), description: 'End F of first length and start of second FG = 4.' },
    { id: 'i22-s3', type: 'DEFINE_POINT', pointId: 'G', label: 'G', coords: vec2(2, -1), description: 'End G of second length and start of third GH = 3.5.' },
    { id: 'i22-s4', type: 'DEFINE_POINT', pointId: 'H', label: 'H', coords: vec2(5.5, -1), description: 'End H of third laid-off length GH = 3.5.' },
    { id: 'i22-s5', type: 'DRAW_SEGMENT', segmentId: 'DF', fromPointId: 'D', toPointId: 'F', dashed: true, description: 'First segment DF laid off along line (Prop. I.3).', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i22-s6', type: 'DRAW_SEGMENT', segmentId: 'FG', fromPointId: 'F', toPointId: 'G', description: 'Base segment FG.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i22-s7', type: 'DRAW_SEGMENT', segmentId: 'GH', fromPointId: 'G', toPointId: 'H', dashed: true, description: 'Third segment GH laid off along line (Prop. I.3).', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i22-s8', type: 'DRAW_CIRCLE', circleId: 'cF', centerPointId: 'F', radiusPointId: 'D', description: 'With center F and distance FD, describe circle DKL.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i22-s9', type: 'DRAW_CIRCLE', circleId: 'cG', centerPointId: 'G', radiusPointId: 'H', description: 'With center G and distance GH, describe circle HLK.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i22-s10', type: 'INTERSECT_CIRCLES', circle1Id: 'cF', circle2Id: 'cG', pointId: 'K', label: 'K', pick: 'first', description: 'Mark apex K where the two circles intersect.' },
    { id: 'i22-s11', type: 'DRAW_SEGMENT', segmentId: 'KF', fromPointId: 'K', toPointId: 'F', description: 'Join KF.' },
    { id: 'i22-s12', type: 'DRAW_SEGMENT', segmentId: 'KG', fromPointId: 'K', toPointId: 'G', description: 'Join KG.' },
    { id: 'i22-s13', type: 'HIGHLIGHT_POLYGON', polygonId: 'triKFG', vertexPointIds: ['K', 'F', 'G'], description: 'Highlight constructed triangle KFG.' },
    { id: 'i22-s14', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['K', 'F'], right: ['F', 'D'], description: 'KF equals FD (radii of circle cF).', justification: 'Definition 15', dependsOnNodeId: 'Def.15' },
    { id: 'i22-s15', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['K', 'G'], right: ['G', 'H'], description: 'KG equals GH (radii of circle cG).', justification: 'Common Notion 1', dependsOnNodeId: 'CN.1' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 23:
 * Copy a rectilinear angle onto a given straight line at a given point.
 */
export const PROP_I_23: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.23',
  title: 'Proposition I.23 — Copy Angle',
  statement:
    'On a given straight line and at a point on it to construct a rectilinear angle equal to a given rectilinear angle.',
  category: 'proposition',
  prerequisites: ['Post.1', 'Post.3', 'I.2', 'I.8', 'I.22'],
  steps: [
    { id: 'i23-s1', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-4, -1), draggable: true, description: 'Vertex C of the given angle DCE.' },
    { id: 'i23-s2', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(-1, -1), draggable: true, description: 'Point D on first ray of given angle.' },
    { id: 'i23-s3', type: 'DEFINE_POINT', pointId: 'E', label: 'E', coords: vec2(-2, 1.5), draggable: true, description: 'Point E on second ray of given angle.' },
    { id: 'i23-s4', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(1, -1), draggable: true, description: 'Given point A on target line AB.' },
    { id: 'i23-s5', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(5, -1), draggable: true, description: 'Target ray direction point B.' },
    { id: 'i23-s6', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'Draw CD.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i23-s7', type: 'DRAW_SEGMENT', segmentId: 'CE', fromPointId: 'C', toPointId: 'E', description: 'Draw CE.' },
    { id: 'i23-s8', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', dashed: true, description: 'Join DE forming reference triangle CDE.' },
    { id: 'i23-s9', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw target straight line AB.' },
    // Copy |CD| to A -> F along AB (Prop. I.2 + I.3)
    { id: 'i23-s10', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Copy |CD| to A (Prop. I.2): circle at A through C.', justification: 'Prop. I.2', dependsOnNodeId: 'I.2' },
    { id: 'i23-s11', type: 'DRAW_CIRCLE', circleId: 'cC_CA', centerPointId: 'C', radiusPointId: 'A', description: 'Copy |CD| to A (Prop. I.2): circle at C through A.' },
    { id: 'i23-s12', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_AC', circle2Id: 'cC_CA', pointId: 'K1', label: 'K1', pick: 'first', description: 'Equilateral apex K1 on AC.' },
    { id: 'i23-s13', type: 'DRAW_SEGMENT', segmentId: 'K1A', fromPointId: 'K1', toPointId: 'A', dashed: true, description: 'Join K1A.' },
    { id: 'i23-s14', type: 'DRAW_SEGMENT', segmentId: 'K1C', fromPointId: 'K1', toPointId: 'C', dashed: true, description: 'Join K1C.' },
    { id: 'i23-s15', type: 'DRAW_CIRCLE', circleId: 'cC_CD', centerPointId: 'C', radiusPointId: 'D', description: 'Circle at C with radius CD.' },
    { id: 'i23-s16', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K1C', circleId: 'cC_CD', pointId: 'G1', label: 'G1', pick: 'second', description: 'Extend K1C to circle cC_CD at G1.' },
    { id: 'i23-s17', type: 'DRAW_CIRCLE', circleId: 'cK1_G1', centerPointId: 'K1', radiusPointId: 'G1', description: 'Circle at K1 with radius K1G1.' },
    { id: 'i23-s18', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K1A', circleId: 'cK1_G1', pointId: 'V1', label: 'V1', pick: 'second', description: 'Obtain point V1 at distance |CD| from A.' },
    { id: 'i23-s19', type: 'DRAW_CIRCLE', circleId: 'cA_CD', centerPointId: 'A', radiusPointId: 'V1', description: 'Circle at A with radius |CD|.' },
    { id: 'i23-s20', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cA_CD', pointId: 'F', label: 'F', pick: 'second', description: 'Cut off AF = CD along AB.' },
    // Copy |CE| to A -> circle cA_CE
    { id: 'i23-s21', type: 'DRAW_CIRCLE', circleId: 'cC_CE', centerPointId: 'C', radiusPointId: 'E', description: 'Copy |CE| to A (Prop. I.2): circle at C with radius CE.' },
    { id: 'i23-s22', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K1C', circleId: 'cC_CE', pointId: 'G2', label: 'G2', pick: 'second', description: 'Extend K1C to circle cC_CE at G2.' },
    { id: 'i23-s23', type: 'DRAW_CIRCLE', circleId: 'cK1_G2', centerPointId: 'K1', radiusPointId: 'G2', description: 'Circle at K1 with radius K1G2.' },
    { id: 'i23-s24', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K1A', circleId: 'cK1_G2', pointId: 'V2', label: 'V2', pick: 'second', description: 'Obtain point V2 at distance |CE| from A.' },
    { id: 'i23-s25', type: 'DRAW_CIRCLE', circleId: 'cA_CE', centerPointId: 'A', radiusPointId: 'V2', description: 'Circle at A with radius |CE|.' },
    // Copy |DE| to F -> circle cF_DE
    { id: 'i23-s26', type: 'DRAW_CIRCLE', circleId: 'cF_FD', centerPointId: 'F', radiusPointId: 'D', description: 'Copy |DE| to F (Prop. I.2): circle at F through D.' },
    { id: 'i23-s27', type: 'DRAW_CIRCLE', circleId: 'cD_DF', centerPointId: 'D', radiusPointId: 'F', description: 'Copy |DE| to F (Prop. I.2): circle at D through F.' },
    { id: 'i23-s28', type: 'INTERSECT_CIRCLES', circle1Id: 'cF_FD', circle2Id: 'cD_DF', pointId: 'K2', label: 'K2', pick: 'first', description: 'Equilateral apex K2 on FD.' },
    { id: 'i23-s29', type: 'DRAW_SEGMENT', segmentId: 'K2F', fromPointId: 'K2', toPointId: 'F', dashed: true, description: 'Join K2F.' },
    { id: 'i23-s30', type: 'DRAW_SEGMENT', segmentId: 'K2D', fromPointId: 'K2', toPointId: 'D', dashed: true, description: 'Join K2D.' },
    { id: 'i23-s31', type: 'DRAW_CIRCLE', circleId: 'cD_DE', centerPointId: 'D', radiusPointId: 'E', description: 'Circle at D with radius DE.' },
    { id: 'i23-s32', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K2D', circleId: 'cD_DE', pointId: 'G3', label: 'G3', pick: 'second', description: 'Extend K2D to circle cD_DE at G3.' },
    { id: 'i23-s33', type: 'DRAW_CIRCLE', circleId: 'cK2_G3', centerPointId: 'K2', radiusPointId: 'G3', description: 'Circle at K2 with radius K2G3.' },
    { id: 'i23-s34', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'K2F', circleId: 'cK2_G3', pointId: 'V3', label: 'V3', pick: 'second', description: 'Obtain point V3 at distance |DE| from F.' },
    { id: 'i23-s35', type: 'DRAW_CIRCLE', circleId: 'cF_DE', centerPointId: 'F', radiusPointId: 'V3', description: 'Circle at F with radius |DE|.' },
    // Construct triangle AFG via Prop. I.22
    { id: 'i23-s36', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_CE', circle2Id: 'cF_DE', pointId: 'G', label: 'G', pick: 'first', description: 'Mark apex G by Prop. I.22 with |AG|=|CE| and |FG|=|DE|.', justification: 'Prop. I.22', dependsOnNodeId: 'I.22' },
    { id: 'i23-s37', type: 'DRAW_SEGMENT', segmentId: 'AG', fromPointId: 'A', toPointId: 'G', description: 'Draw side AG.' },
    { id: 'i23-s38', type: 'DRAW_SEGMENT', segmentId: 'FG', fromPointId: 'F', toPointId: 'G', dashed: true, description: 'Join FG.' },
    { id: 'i23-s39', type: 'HIGHLIGHT_POLYGON', polygonId: 'triCDE', vertexPointIds: ['C', 'D', 'E'], description: 'Highlight source triangle CDE.' },
    { id: 'i23-s40', type: 'HIGHLIGHT_POLYGON', polygonId: 'triAFG', vertexPointIds: ['A', 'F', 'G'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight copied triangle AFG.' },
    { id: 'i23-s41', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'F'], right: ['C', 'D'], description: 'AF equals CD.' },
    { id: 'i23-s42', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'G'], right: ['C', 'E'], description: 'AG equals CE.' },
    { id: 'i23-s43', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['F', 'G'], right: ['D', 'E'], description: 'FG equals DE.' },
    { id: 'i23-s44', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['F', 'A', 'G'], right: ['D', 'C', 'E'], description: 'By SSS congruence (Prop. I.8), copied angle FAG equals given angle DCE.', justification: 'Prop. I.8', dependsOnNodeId: 'I.8' },
  ],
});

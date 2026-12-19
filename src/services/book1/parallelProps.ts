import { vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 27:
 * Equal alternate interior angles formed by a transversal imply parallel lines.
 */
export const PROP_I_27: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.27',
  title: 'Proposition I.27 — Parallelism from Alternate Angles',
  statement:
    'If a straight line falling on two straight lines make the alternate angles equal to one another, the straight lines will be parallel to one another.',
  category: 'proposition',
  prerequisites: ['Def.23', 'Post.1', 'I.16'],
  steps: [
    { id: 'i27-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, 1.5), description: 'Left point A on upper line.' },
    { id: 'i27-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3, 1.5), description: 'Right point B on upper line.' },
    { id: 'i27-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, -1.5), description: 'Left point C on lower line.' },
    { id: 'i27-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(3, -1.5), description: 'Right point D on lower line.' },
    { id: 'i27-s5', type: 'DEFINE_POINT', pointId: 'G', label: 'G', coords: vec2(-1, 3), description: 'Upper transversal point G.' },
    { id: 'i27-s6', type: 'DEFINE_POINT', pointId: 'H', label: 'H', coords: vec2(1, -3), description: 'Lower transversal point H.' },
    { id: 'i27-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i27-s8', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'Draw straight line CD.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i27-s9', type: 'DRAW_SEGMENT', segmentId: 'GH', fromPointId: 'G', toPointId: 'H', description: 'Draw transversal GH.' },
    { id: 'i27-s10', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'GH', pointId: 'E', label: 'E', description: 'Intersection E on AB.' },
    { id: 'i27-s11', type: 'INTERSECT_LINES', segment1Id: 'CD', segment2Id: 'GH', pointId: 'F', label: 'F', description: 'Intersection F on CD.' },
    { id: 'i27-s12', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'E', 'F'], right: ['E', 'F', 'D'], description: 'Alternate interior angles AEF and EFD are equal; if AB met CD, Prop. I.16 would be violated.', justification: 'Prop. I.16 & Def. 23', dependsOnNodeId: 'I.16' },
    { id: 'i27-s13', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'E', 'F'], right: ['E', 'F', 'C'], description: 'Opposite alternate interior angles BEF and EFC are equal.', justification: 'Def. 23', dependsOnNodeId: 'Def.23' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 28:
 * Equal corresponding angles or supplementary co-interior angles imply parallel lines.
 */
export const PROP_I_28: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.28',
  title: 'Proposition I.28 — Parallelism from Corresponding / Co-Interior Angles',
  statement:
    'If a straight line falling on two straight lines make the exterior angle equal to the interior and opposite angle on the same side, or the interior angles on the same side equal to two right angles, the straight lines will be parallel to one another.',
  category: 'proposition',
  prerequisites: ['Def.23', 'Post.1', 'I.13', 'I.15', 'I.27'],
  steps: [
    { id: 'i28-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, 1.5), description: 'Left point A on upper line.' },
    { id: 'i28-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3, 1.5), description: 'Right point B on upper line.' },
    { id: 'i28-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, -1.5), description: 'Left point C on lower line.' },
    { id: 'i28-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(3, -1.5), description: 'Right point D on lower line.' },
    { id: 'i28-s5', type: 'DEFINE_POINT', pointId: 'G', label: 'G', coords: vec2(1.2, 3), description: 'Upper transversal point G.' },
    { id: 'i28-s6', type: 'DEFINE_POINT', pointId: 'H', label: 'H', coords: vec2(-1.2, -3), description: 'Lower transversal point H.' },
    { id: 'i28-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i28-s8', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'Draw straight line CD.' },
    { id: 'i28-s9', type: 'DRAW_SEGMENT', segmentId: 'GH', fromPointId: 'G', toPointId: 'H', description: 'Draw transversal GH.' },
    { id: 'i28-s10', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'GH', pointId: 'E', label: 'E', description: 'Mark intersection E on AB.' },
    { id: 'i28-s11', type: 'INTERSECT_LINES', segment1Id: 'CD', segment2Id: 'GH', pointId: 'F', label: 'F', description: 'Mark intersection F on CD.' },
    { id: 'i28-s12', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['G', 'E', 'B'], right: ['A', 'E', 'F'], description: 'Vertical angles GEB and AEF are equal (Prop. I.15).', justification: 'Prop. I.15', dependsOnNodeId: 'I.15' },
    { id: 'i28-s13', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['G', 'E', 'B'], right: ['E', 'F', 'D'], description: 'Corresponding angles GEB and EFD are equal, giving AEF = EFD and AB || CD (Prop. I.27).', justification: 'Prop. I.27 & I.13', dependsOnNodeId: 'I.27' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 29:
 * A transversal cutting parallel lines makes alternate and corresponding angles equal.
 */
export const PROP_I_29: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.29',
  title: 'Proposition I.29 — Angles on Parallel Lines',
  statement:
    'A straight line falling on parallel straight lines makes the alternate angles equal to one another, the exterior angle equal to the interior and opposite angle, and the interior angles on the same side equal to two right angles.',
  category: 'proposition',
  prerequisites: ['Def.23', 'Post.1', 'Post.5', 'I.13', 'I.15'],
  steps: [
    { id: 'i29-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3.5, 1.5), description: 'Point A on parallel line AB.' },
    { id: 'i29-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3.5, 1.5), description: 'Point B on parallel line AB.' },
    { id: 'i29-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3.5, -1.5), description: 'Point C on parallel line CD.' },
    { id: 'i29-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(3.5, -1.5), description: 'Point D on parallel line CD.' },
    { id: 'i29-s5', type: 'DEFINE_POINT', pointId: 'G', label: 'G', coords: vec2(-1, 3), description: 'Upper transversal point G.' },
    { id: 'i29-s6', type: 'DEFINE_POINT', pointId: 'H', label: 'H', coords: vec2(2, -3), description: 'Lower transversal point H.' },
    { id: 'i29-s7', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw parallel straight line AB.', justification: 'Def. 23', dependsOnNodeId: 'Def.23' },
    { id: 'i29-s8', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'Draw parallel straight line CD.', justification: 'Def. 23', dependsOnNodeId: 'Def.23' },
    { id: 'i29-s9', type: 'DRAW_SEGMENT', segmentId: 'GH', fromPointId: 'G', toPointId: 'H', description: 'Draw transversal GH.' },
    { id: 'i29-s10', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'GH', pointId: 'E', label: 'E', description: 'Intersection E on AB.' },
    { id: 'i29-s11', type: 'INTERSECT_LINES', segment1Id: 'CD', segment2Id: 'GH', pointId: 'F', label: 'F', description: 'Intersection F on CD.' },
    { id: 'i29-s12', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'E', 'F'], right: ['E', 'F', 'D'], description: 'By Postulate 5, if ∠AEF != ∠EFD then ∠BEF + ∠EFD != 2R and the lines would meet; hence ∠AEF = ∠EFD.', justification: 'Postulate 5 & I.13', dependsOnNodeId: 'Post.5' },
    { id: 'i29-s13', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['G', 'E', 'B'], right: ['E', 'F', 'D'], description: 'With vertical angles (I.15), corresponding angles GEB and EFD are equal.', justification: 'Prop. I.15', dependsOnNodeId: 'I.15' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 30:
 * Straight lines parallel to the same straight line are parallel to one another.
 */
export const PROP_I_30: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.30',
  title: 'Proposition I.30 — Transitivity of Parallelism',
  statement:
    'Straight lines parallel to the same straight line are also parallel to one another.',
  category: 'proposition',
  prerequisites: ['Def.23', 'Post.1', 'CN.1', 'I.27', 'I.29'],
  steps: [
    { id: 'i30-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-3, 2), description: 'Left point of top line AB.' },
    { id: 'i30-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(3, 2), description: 'Right point of top line AB.' },
    { id: 'i30-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(-3, -2), description: 'Left point of bottom line CD.' },
    { id: 'i30-s4', type: 'DEFINE_POINT', pointId: 'D', label: 'D', coords: vec2(3, -2), description: 'Right point of bottom line CD.' },
    { id: 'i30-s5', type: 'DEFINE_POINT', pointId: 'E', label: 'E', coords: vec2(-3, 0), description: 'Left point of reference line EF.' },
    { id: 'i30-s6', type: 'DEFINE_POINT', pointId: 'F', label: 'F', coords: vec2(3, 0), description: 'Right point of reference line EF.' },
    { id: 'i30-s7', type: 'DEFINE_POINT', pointId: 'G', label: 'G', coords: vec2(-1.5, 3), description: 'Top point of transversal GK.' },
    { id: 'i30-s8', type: 'DEFINE_POINT', pointId: 'K', label: 'K', coords: vec2(1.5, -3), description: 'Bottom point of transversal GK.' },
    { id: 'i30-s9', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw line AB || EF.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i30-s10', type: 'DRAW_SEGMENT', segmentId: 'EF', fromPointId: 'E', toPointId: 'F', description: 'Draw reference line EF.' },
    { id: 'i30-s11', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', description: 'Draw line CD || EF.' },
    { id: 'i30-s12', type: 'DRAW_SEGMENT', segmentId: 'GK', fromPointId: 'G', toPointId: 'K', description: 'Draw transversal GK cutting all three lines.' },
    { id: 'i30-s13', type: 'INTERSECT_LINES', segment1Id: 'AB', segment2Id: 'GK', pointId: 'H1', label: 'H1', description: 'Intersection H1 on AB.' },
    { id: 'i30-s14', type: 'INTERSECT_LINES', segment1Id: 'EF', segment2Id: 'GK', pointId: 'H2', label: 'H2', description: 'Intersection H2 on EF.' },
    { id: 'i30-s15', type: 'INTERSECT_LINES', segment1Id: 'CD', segment2Id: 'GK', pointId: 'H3', label: 'H3', description: 'Intersection H3 on CD.' },
    { id: 'i30-s16', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'H1', 'H2'], right: ['H1', 'H2', 'F'], description: 'By Prop. I.29 (AB || EF), alternate angles AH1H2 and H1H2F are equal.', justification: 'Prop. I.29', dependsOnNodeId: 'I.29' },
    { id: 'i30-s17', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['H1', 'H2', 'F'], right: ['H2', 'H3', 'D'], description: 'By Prop. I.29 (EF || CD), corresponding angles H1H2F and H2H3D are equal.', justification: 'Prop. I.29', dependsOnNodeId: 'I.29' },
    { id: 'i30-s18', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'H1', 'H3'], right: ['H1', 'H3', 'D'], description: 'By Common Notion 1, AH1H3 = H1H3D, so AB || CD by Prop. I.27.', justification: 'CN.1 & I.27', dependsOnNodeId: 'I.27' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 31:
 * Through a given point to draw a straight line parallel to a given straight line.
 */
export const PROP_I_31: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.31',
  title: 'Proposition I.31 — Construct Parallel Line',
  statement:
    'Through a given point to draw a straight line parallel to a given straight line.',
  category: 'proposition',
  prerequisites: ['Def.23', 'Post.1', 'Post.2', 'Post.3', 'I.23', 'I.27'],
  steps: [
    { id: 'i31-s1', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-3, -1), draggable: true, description: 'First point B on given straight line BC.' },
    { id: 'i31-s2', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(3, -1), draggable: true, description: 'Second point C on given straight line BC.' },
    { id: 'i31-s3', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-0.5, 2), draggable: true, description: 'Given external point A.' },
    { id: 'i31-s4', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw given straight line BC.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i31-s5', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Join transversal AB from A to B on BC.' },
    { id: 'i31-s6', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', dashed: true, description: 'Auxiliary segment AC completing triangle ABC.' },
    { id: 'i31-s7', type: 'DRAW_CIRCLE', circleId: 'cA_AB', centerPointId: 'A', radiusPointId: 'B', description: 'Copy angle ABC to A (Prop. I.23): circle at A through B.', justification: 'Prop. I.23', dependsOnNodeId: 'I.23' },
    { id: 'i31-s8', type: 'DRAW_CIRCLE', circleId: 'cB_BA', centerPointId: 'B', radiusPointId: 'A', description: 'Circle at B through A for equilateral apex K1.' },
    { id: 'i31-s9', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_AB', circle2Id: 'cB_BA', pointId: 'K', label: 'K', pick: 'first', description: 'Mark equilateral apex K on AB.' },
    { id: 'i31-s10', type: 'DRAW_SEGMENT', segmentId: 'KA', fromPointId: 'K', toPointId: 'A', dashed: true, description: 'Join KA.' },
    { id: 'i31-s11', type: 'DRAW_SEGMENT', segmentId: 'KB', fromPointId: 'K', toPointId: 'B', dashed: true, description: 'Join KB.' },
    { id: 'i31-s12', type: 'DRAW_CIRCLE', circleId: 'cB_BC', centerPointId: 'B', radiusPointId: 'C', description: 'Copy |BC| to A: circle at B with radius BC.' },
    { id: 'i31-s13', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KB', circleId: 'cB_BC', pointId: 'G1', label: 'G1', pick: 'second', description: 'Extend KB to circle cB_BC at G1.' },
    { id: 'i31-s14', type: 'DRAW_CIRCLE', circleId: 'cK_G1', centerPointId: 'K', radiusPointId: 'G1', description: 'Circle at K through G1.' },
    { id: 'i31-s15', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KA', circleId: 'cK_G1', pointId: 'V1', label: 'V1', pick: 'second', description: 'Transfer distance |BC| to AV1 along KA.' },
    { id: 'i31-s16', type: 'DRAW_CIRCLE', circleId: 'cA_BC', centerPointId: 'A', radiusPointId: 'V1', description: 'Circle at A with radius |BC|.' },
    { id: 'i31-s17', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Copy |AC| to B: circle at A with radius AC.' },
    { id: 'i31-s18', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KA', circleId: 'cA_AC', pointId: 'G2', label: 'G2', pick: 'second', description: 'Extend KA to circle cA_AC at G2.' },
    { id: 'i31-s19', type: 'DRAW_CIRCLE', circleId: 'cK_G2', centerPointId: 'K', radiusPointId: 'G2', description: 'Circle at K through G2.' },
    { id: 'i31-s20', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KB', circleId: 'cK_G2', pointId: 'V2', label: 'V2', pick: 'second', description: 'Transfer distance |AC| to BV2 along KB.' },
    { id: 'i31-s21', type: 'DRAW_CIRCLE', circleId: 'cB_AC', centerPointId: 'B', radiusPointId: 'V2', description: 'Circle at B with radius |AC|.' },
    { id: 'i31-s22', type: 'INTERSECT_CIRCLES', circle1Id: 'cA_BC', circle2Id: 'cB_AC', pointId: 'E', label: 'E', pick: 'second', description: 'Mark point E on the opposite side of AB from C.' },
    { id: 'i31-s23', type: 'DRAW_SEGMENT', segmentId: 'EA', fromPointId: 'E', toPointId: 'A', description: 'Draw EA making alternate angle EAB equal to ABC.', justification: 'Prop. I.23', dependsOnNodeId: 'I.23' },
    { id: 'i31-s24', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'EA', circleId: 'cA_BC', pointId: 'F', label: 'F', pick: 'second', description: 'Produce EA continuously past A to F (Post. 2).', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i31-s25', type: 'DRAW_SEGMENT', segmentId: 'AF', fromPointId: 'A', toPointId: 'F', description: 'Complete parallel line EF through A.' },
    { id: 'i31-s26', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['E', 'A', 'B'], right: ['A', 'B', 'C'], description: 'Alternate interior angles EAB and ABC are equal, so EF || BC (Prop. I.27).', justification: 'Prop. I.27', dependsOnNodeId: 'I.27' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 32:
 * Exterior angle equals sum of two remote interior angles, and triangle interior angles sum to 180 degrees.
 */
export const PROP_I_32: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.32',
  title: 'Proposition I.32 — Triangle Angle Sum = 180°',
  statement:
    'In any triangle, if one of the sides be produced, the exterior angle equals the two interior and opposite angles, and the three interior angles of the triangle equal two right angles.',
  category: 'proposition',
  prerequisites: ['Post.1', 'Post.2', 'CN.2', 'I.13', 'I.29', 'I.31'],
  steps: [
    { id: 'i32-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(0, 2.5), draggable: true, description: 'Apex A of triangle ABC.' },
    { id: 'i32-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-2.5, -1), draggable: true, description: 'Left base vertex B of triangle ABC.' },
    { id: 'i32-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(2, -1), draggable: true, description: 'Right base vertex C of triangle ABC.' },
    { id: 'i32-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i32-s5', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw base BC.' },
    { id: 'i32-s6', type: 'DRAW_SEGMENT', segmentId: 'CA', fromPointId: 'C', toPointId: 'A', description: 'Draw side CA.' },
    { id: 'i32-s7', type: 'DRAW_CIRCLE', circleId: 'cC_CB', centerPointId: 'C', radiusPointId: 'B', description: 'Produce BC past C to D (Post. 2).' },
    { id: 'i32-s8', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BC', circleId: 'cC_CB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark point D forming exterior angle ACD.', justification: 'Postulate 2', dependsOnNodeId: 'Post.2' },
    { id: 'i32-s9', type: 'DRAW_SEGMENT', segmentId: 'CD', fromPointId: 'C', toPointId: 'D', dashed: true, description: 'Draw produced extension CD.' },
    // Construct CE || BA via Prop. I.31 on AC
    { id: 'i32-s10', type: 'DRAW_CIRCLE', circleId: 'cC_CA', centerPointId: 'C', radiusPointId: 'A', description: 'Construct CE || BA (Prop. I.31): circle at C through A.', justification: 'Prop. I.31', dependsOnNodeId: 'I.31' },
    { id: 'i32-s11', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Circle at A through C for equilateral apex K.' },
    { id: 'i32-s12', type: 'INTERSECT_CIRCLES', circle1Id: 'cC_CA', circle2Id: 'cA_AC', pointId: 'K', label: 'K', pick: 'first', description: 'Mark equilateral apex K on CA.' },
    { id: 'i32-s13', type: 'DRAW_SEGMENT', segmentId: 'KC', fromPointId: 'K', toPointId: 'C', dashed: true, description: 'Join KC.' },
    { id: 'i32-s14', type: 'DRAW_SEGMENT', segmentId: 'KA', fromPointId: 'K', toPointId: 'A', dashed: true, description: 'Join KA.' },
    { id: 'i32-s15', type: 'DRAW_CIRCLE', circleId: 'cA_AB', centerPointId: 'A', radiusPointId: 'B', description: 'Circle at A with radius AB.' },
    { id: 'i32-s16', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KA', circleId: 'cA_AB', pointId: 'G1', label: 'G1', pick: 'second', description: 'Extend KA to circle cA_AB at G1.' },
    { id: 'i32-s17', type: 'DRAW_CIRCLE', circleId: 'cK_G1', centerPointId: 'K', radiusPointId: 'G1', description: 'Circle at K through G1.' },
    { id: 'i32-s18', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KC', circleId: 'cK_G1', pointId: 'V1', label: 'V1', pick: 'second', description: 'Transfer |AB| to CV1 along KC.' },
    { id: 'i32-s19', type: 'DRAW_CIRCLE', circleId: 'cC_AB', centerPointId: 'C', radiusPointId: 'V1', description: 'Circle at C with radius |AB|.' },
    { id: 'i32-s20', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KC', circleId: 'cC_CB', pointId: 'G2', label: 'G2', pick: 'second', description: 'Extend KC to circle cC_CB at G2.' },
    { id: 'i32-s21', type: 'DRAW_CIRCLE', circleId: 'cK_G2', centerPointId: 'K', radiusPointId: 'G2', description: 'Circle at K through G2.' },
    { id: 'i32-s22', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'KA', circleId: 'cK_G2', pointId: 'V2', label: 'V2', pick: 'second', description: 'Transfer |BC| to AV2 along KA.' },
    { id: 'i32-s23', type: 'DRAW_CIRCLE', circleId: 'cA_BC', centerPointId: 'A', radiusPointId: 'V2', description: 'Circle at A with radius |BC|.' },
    { id: 'i32-s24', type: 'INTERSECT_CIRCLES', circle1Id: 'cC_AB', circle2Id: 'cA_BC', pointId: 'E', label: 'E', pick: 'second', description: 'Mark point E inside exterior angle ACD so CE || BA.', justification: 'Prop. I.31', dependsOnNodeId: 'I.31' },
    { id: 'i32-s25', type: 'DRAW_SEGMENT', segmentId: 'CE', fromPointId: 'C', toPointId: 'E', description: 'Draw ray CE parallel to BA.' },
    { id: 'i32-s26', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight triangle ABC.' },
    { id: 'i32-s27', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'C'], right: ['A', 'C', 'E'], description: 'Since CE || BA, alternate interior angles BAC and ACE are equal (Prop. I.29).', justification: 'Prop. I.29', dependsOnNodeId: 'I.29' },
    { id: 'i32-s28', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'C'], right: ['E', 'C', 'D'], description: 'Since CE || BA, corresponding angles ABC and ECD are equal; hence ∠ACD = ∠BAC + ∠ABC (CN.2) and ∠A + ∠B + ∠C = 2R (I.13).', justification: 'Prop. I.29, CN.2 & I.13', dependsOnNodeId: 'I.13' },
  ],
});

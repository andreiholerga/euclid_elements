import { vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 46:
 * On a given straight line to describe a square.
 */
export const PROP_I_46: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.46',
  title: 'Proposition I.46 — Construct a Square',
  statement: 'On a given straight line to describe a square.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Def.23', 'Post.1', 'Post.3', 'I.3', 'I.11', 'I.29', 'I.31'],
  steps: [
    { id: 'i46-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-1.5, -1), draggable: true, description: 'Left endpoint A of given base AB.' },
    { id: 'i46-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(2, -1), draggable: true, description: 'Right endpoint B of given base AB.' },
    { id: 'i46-s3', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw given straight line AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i46-s4', type: 'DRAW_CIRCLE', circleId: 'cA', centerPointId: 'A', radiusPointId: 'B', description: 'Circle at A with radius AB.', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i46-s5', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cA', pointId: 'P', label: 'P', pick: 'first', description: 'Mark point P on AB produced past A with AP = AB.' },
    { id: 'i46-s6', type: 'DRAW_CIRCLE', circleId: 'cP', centerPointId: 'P', radiusPointId: 'B', description: 'Erect perpendicular at A (Prop. I.11): circle at P through B.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i46-s7', type: 'DRAW_CIRCLE', circleId: 'cB_BP', centerPointId: 'B', radiusPointId: 'P', description: 'Circle at B through P.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i46-s8', type: 'INTERSECT_CIRCLES', circle1Id: 'cP', circle2Id: 'cB_BP', pointId: 'Q', label: 'Q', pick: 'first', description: 'Mark perpendicular guide point Q.' },
    { id: 'i46-s9', type: 'DRAW_SEGMENT', segmentId: 'AQ', fromPointId: 'A', toPointId: 'Q', dashed: true, description: 'Ray AQ perpendicular to AB.' },
    { id: 'i46-s10', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AQ', circleId: 'cA', pointId: 'D', label: 'D', pick: 'second', description: 'Cut off AD = AB along the perpendicular (Prop. I.3).', justification: 'Prop. I.3', dependsOnNodeId: 'I.3' },
    { id: 'i46-s11', type: 'DRAW_CIRCLE', circleId: 'cD', centerPointId: 'D', radiusPointId: 'A', description: 'Circle at D with radius DA = AB for parallel DE (Prop. I.31).', justification: 'Prop. I.31', dependsOnNodeId: 'I.31' },
    { id: 'i46-s12', type: 'DRAW_CIRCLE', circleId: 'cB_BA', centerPointId: 'B', radiusPointId: 'A', description: 'Circle at B with radius BA = AB.' },
    { id: 'i46-s13', type: 'INTERSECT_CIRCLES', circle1Id: 'cD', circle2Id: 'cB_BA', pointId: 'E', label: 'E', pick: 'first', description: 'Mark fourth square vertex E where DE || AB and BE || AD.' },
    { id: 'i46-s14', type: 'DRAW_SEGMENT', segmentId: 'AD', fromPointId: 'A', toPointId: 'D', description: 'Draw side AD.' },
    { id: 'i46-s15', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', description: 'Draw opposite parallel side DE.' },
    { id: 'i46-s16', type: 'DRAW_SEGMENT', segmentId: 'BE', fromPointId: 'B', toPointId: 'E', description: 'Draw opposite parallel side BE.' },
    { id: 'i46-s17', type: 'HIGHLIGHT_POLYGON', polygonId: 'sqABED', vertexPointIds: ['A', 'B', 'E', 'D'], description: 'Highlight constructed square ABED.' },
    { id: 'i46-s18', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'B'], right: ['A', 'D'], description: 'Side AB equals AD.' },
    { id: 'i46-s19', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['D', 'E'], right: ['B', 'E'], description: 'Side DE equals BE and equals AB.' },
    { id: 'i46-s20', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['D', 'A', 'B'], right: ['A', 'B', 'E'], description: 'Adjacent angles DAB and ABE are equal right angles (Def. 10 & I.29).', justification: 'Prop. I.29 & Def. 10', dependsOnNodeId: 'I.29' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 47 (The Pythagorean Theorem):
 * Windmill ("Bride's Chair") construction proving a^2 + b^2 = c^2.
 */
export const PROP_I_47: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.47',
  title: 'Proposition I.47 — Pythagorean Theorem',
  statement:
    'In right-angled triangles the square on the side subtending the right angle is equal to the squares on the sides containing the right angle.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Post.1', 'Post.3', 'CN.2', 'I.4', 'I.12', 'I.14', 'I.31', 'I.46'],
  steps: [
    // Right triangle ABC constructed cleanly with ∠BAC = 90° for any draggable (A, B)
    { id: 'i47-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-1.7, 1.6), draggable: true, description: 'Right-angle vertex A of triangle ABC.' },
    { id: 'i47-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-2.5, 0), draggable: true, description: 'Second vertex B fixing leg AB.' },
    { id: 'i47-s3', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw leg AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i47-s4', type: 'DRAW_CIRCLE', circleId: 'cA_AB', centerPointId: 'A', radiusPointId: 'B', description: 'Erect perpendicular AC to AB at A (Prop. I.11): circle at A through B.' },
    { id: 'i47-s5', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cA_AB', pointId: 'P0', label: 'P0', pick: 'first', description: 'Opposite point P0 on AB produced past A.' },
    { id: 'i47-s6', type: 'DRAW_CIRCLE', circleId: 'cP0', centerPointId: 'P0', radiusPointId: 'B', description: 'Circle at P0 through B.' },
    { id: 'i47-s7', type: 'DRAW_CIRCLE', circleId: 'cB0', centerPointId: 'B', radiusPointId: 'P0', description: 'Circle at B through P0.' },
    { id: 'i47-s8', type: 'INTERSECT_CIRCLES', circle1Id: 'cP0', circle2Id: 'cB0', pointId: 'Q0', label: 'Q0', pick: 'first', description: 'Guide point Q0 perpendicular to AB.' },
    { id: 'i47-s9', type: 'DRAW_SEGMENT', segmentId: 'AQ0', fromPointId: 'A', toPointId: 'Q0', dashed: true, description: 'Perpendicular ray from A.' },
    { id: 'i47-s10', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AQ0', circleId: 'cA_AB', pointId: 'M0', label: 'M0', pick: 'second', description: 'Unit-leg point M0 on perpendicular with |AM0| = |AB|.' },
    { id: 'i47-s11', type: 'DRAW_CIRCLE', circleId: 'cM0', centerPointId: 'M0', radiusPointId: 'A', description: 'Extend AM0 to C with |AC| = 2|AB|.' },
    { id: 'i47-s12', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AQ0', circleId: 'cM0', pointId: 'C', label: 'C', pick: 'second', description: 'Mark vertex C so ∠BAC is a right angle (Def. 10).', justification: 'Def. 10', dependsOnNodeId: 'Def.10' },
    { id: 'i47-s13', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw leg AC.' },
    { id: 'i47-s14', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw hypotenuse BC subtending the right angle.' },
    // 1. Square BCED outward on hypotenuse BC (Prop. I.46)
    { id: 'i47-s15', type: 'DRAW_CIRCLE', circleId: 'cB_BC', centerPointId: 'B', radiusPointId: 'C', description: 'Describe square BCED on hypotenuse BC (Prop. I.46).', justification: 'Prop. I.46', dependsOnNodeId: 'I.46' },
    { id: 'i47-s16', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BC', circleId: 'cB_BC', pointId: 'P1', label: 'P1', pick: 'first', description: 'Point P1 on BC produced past B.' },
    { id: 'i47-s17', type: 'DRAW_CIRCLE', circleId: 'cP1', centerPointId: 'P1', radiusPointId: 'C', description: 'Circle at P1 through C.' },
    { id: 'i47-s18', type: 'DRAW_CIRCLE', circleId: 'cC_CP1', centerPointId: 'C', radiusPointId: 'P1', description: 'Circle at C through P1.' },
    { id: 'i47-s19', type: 'INTERSECT_CIRCLES', circle1Id: 'cP1', circle2Id: 'cC_CP1', pointId: 'Q1', label: 'Q1', pick: 'second', description: 'Outward perpendicular guide Q1 below BC.' },
    { id: 'i47-s20', type: 'DRAW_SEGMENT', segmentId: 'BQ1', fromPointId: 'B', toPointId: 'Q1', dashed: true, description: 'Ray BQ1.' },
    { id: 'i47-s21', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BQ1', circleId: 'cB_BC', pointId: 'D', label: 'D', pick: 'second', description: 'Square corner D.' },
    { id: 'i47-s22', type: 'DRAW_CIRCLE', circleId: 'cD_DB', centerPointId: 'D', radiusPointId: 'B', description: 'Circle at D through B.' },
    { id: 'i47-s23', type: 'DRAW_CIRCLE', circleId: 'cC_CB', centerPointId: 'C', radiusPointId: 'B', description: 'Circle at C through B.' },
    { id: 'i47-s24', type: 'INTERSECT_CIRCLES', circle1Id: 'cD_DB', circle2Id: 'cC_CB', pointId: 'E', label: 'E', pick: 'second', description: 'Square corner E.' },
    { id: 'i47-s25', type: 'DRAW_SEGMENT', segmentId: 'BD', fromPointId: 'B', toPointId: 'D', description: 'Draw side BD of hypotenuse square.' },
    { id: 'i47-s26', type: 'DRAW_SEGMENT', segmentId: 'DE', fromPointId: 'D', toPointId: 'E', description: 'Draw side DE of hypotenuse square.' },
    { id: 'i47-s27', type: 'DRAW_SEGMENT', segmentId: 'CE', fromPointId: 'C', toPointId: 'E', description: 'Draw side CE of hypotenuse square.' },
    // 2. Square ABFG outward on leg AB (Prop. I.46)
    { id: 'i47-s28', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AQ0', circleId: 'cA_AB', pointId: 'G', label: 'G', pick: 'first', description: 'Describe square ABFG outward on leg AB (Prop. I.46): outward corner G opposite C (Prop. I.14).' },
    { id: 'i47-s29', type: 'DRAW_CIRCLE', circleId: 'cG_GA', centerPointId: 'G', radiusPointId: 'A', description: 'Circle at G through A.' },
    { id: 'i47-s30', type: 'DRAW_CIRCLE', circleId: 'cB_BA', centerPointId: 'B', radiusPointId: 'A', description: 'Circle at B through A.' },
    { id: 'i47-s31', type: 'INTERSECT_CIRCLES', circle1Id: 'cG_GA', circle2Id: 'cB_BA', pointId: 'F', label: 'F', pick: 'second', description: 'Outward square corner F.' },
    { id: 'i47-s32', type: 'DRAW_SEGMENT', segmentId: 'AG', fromPointId: 'A', toPointId: 'G', description: 'Draw side AG of leg square ABFG.' },
    { id: 'i47-s33', type: 'DRAW_SEGMENT', segmentId: 'GF', fromPointId: 'G', toPointId: 'F', description: 'Draw side GF of leg square ABFG.' },
    { id: 'i47-s34', type: 'DRAW_SEGMENT', segmentId: 'BF', fromPointId: 'B', toPointId: 'F', description: 'Draw side BF of leg square ABFG.' },
    // 3. Square ACKH outward on leg AC (Prop. I.46)
    { id: 'i47-s37', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Describe square ACKH outward on leg AC (Prop. I.46).', justification: 'Prop. I.46', dependsOnNodeId: 'I.46' },
    { id: 'i47-s38', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AB', circleId: 'cA_AC', pointId: 'H', label: 'H', pick: 'first', description: 'Outward corner H on BA produced past A (Prop. I.14).' },
    { id: 'i47-s39', type: 'DRAW_CIRCLE', circleId: 'cH_HA', centerPointId: 'H', radiusPointId: 'A', description: 'Circle at H through A.' },
    { id: 'i47-s40', type: 'DRAW_CIRCLE', circleId: 'cC_CA', centerPointId: 'C', radiusPointId: 'A', description: 'Circle at C through A.' },
    { id: 'i47-s41', type: 'INTERSECT_CIRCLES', circle1Id: 'cH_HA', circle2Id: 'cC_CA', pointId: 'K', label: 'K', pick: 'first', description: 'Outward square corner K.' },
    { id: 'i47-s42', type: 'DRAW_SEGMENT', segmentId: 'AH', fromPointId: 'A', toPointId: 'H', description: 'Draw side AH of leg square ACKH.' },
    { id: 'i47-s43', type: 'DRAW_SEGMENT', segmentId: 'HK', fromPointId: 'H', toPointId: 'K', description: 'Draw side HK of leg square ACKH.' },
    { id: 'i47-s44', type: 'DRAW_SEGMENT', segmentId: 'CK', fromPointId: 'C', toPointId: 'K', description: 'Draw side CK of leg square ACKH.' },
    // 4. Altitude AL || BD dividing BCED into two rectangles (Prop. I.31 / I.12)
    { id: 'i47-s45', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BC', circleId: 'cA_AC', pointId: 'W1', label: 'W1', pick: 'first', description: 'Drop altitude AL perpendicular to BC and DE (Prop. I.12): W1 on BC.', justification: 'Prop. I.12 & I.31', dependsOnNodeId: 'I.12' },
    { id: 'i47-s46', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'BC', circleId: 'cA_AC', pointId: 'W2', label: 'W2', pick: 'second', description: 'Second intersection W2 on BC.' },
    { id: 'i47-s47', type: 'DRAW_CIRCLE', circleId: 'cW1', centerPointId: 'W1', radiusPointId: 'W2', description: 'Bisect W1W2: circle at W1 through W2.' },
    { id: 'i47-s48', type: 'DRAW_CIRCLE', circleId: 'cW2', centerPointId: 'W2', radiusPointId: 'W1', description: 'Bisect W1W2: circle at W2 through W1.' },
    { id: 'i47-s49', type: 'INTERSECT_CIRCLES', circle1Id: 'cW1', circle2Id: 'cW2', pointId: 'U1', label: 'U1', pick: 'first', description: 'Bisector point U1.' },
    { id: 'i47-s50', type: 'INTERSECT_CIRCLES', circle1Id: 'cW1', circle2Id: 'cW2', pointId: 'U2', label: 'U2', pick: 'second', description: 'Bisector point U2.' },
    { id: 'i47-s51', type: 'DRAW_SEGMENT', segmentId: 'U1U2', fromPointId: 'U1', toPointId: 'U2', dashed: true, description: 'Perpendicular altitude line through A.' },
    { id: 'i47-s52', type: 'INTERSECT_LINES', segment1Id: 'BC', segment2Id: 'U1U2', pointId: 'M', label: 'M', description: 'Altitude foot M on hypotenuse BC.' },
    { id: 'i47-s53', type: 'INTERSECT_LINES', segment1Id: 'DE', segment2Id: 'U1U2', pointId: 'L', label: 'L', description: 'Altitude endpoint L on DE dividing BCED into BDLM and CELM.' },
    { id: 'i47-s54', type: 'DRAW_SEGMENT', segmentId: 'AL', fromPointId: 'A', toPointId: 'L', dashed: true, description: 'Draw altitude AL parallel to BD and CE.', justification: 'Prop. I.31', dependsOnNodeId: 'I.31' },
    // 5. Congruence diagonals AD, FC and AE, BK (Prop. I.4)
    { id: 'i47-s55', type: 'DRAW_SEGMENT', segmentId: 'AD', fromPointId: 'A', toPointId: 'D', dashed: true, description: 'Join AD.' },
    { id: 'i47-s56', type: 'DRAW_SEGMENT', segmentId: 'FC', fromPointId: 'F', toPointId: 'C', dashed: true, description: 'Join FC.' },
    { id: 'i47-s57', type: 'DRAW_SEGMENT', segmentId: 'AE', fromPointId: 'A', toPointId: 'E', dashed: true, description: 'Join AE.' },
    { id: 'i47-s58', type: 'DRAW_SEGMENT', segmentId: 'BK', fromPointId: 'B', toPointId: 'K', dashed: true, description: 'Join BK.' },
    // Highlights & invariants
    { id: 'i47-s59', type: 'HIGHLIGHT_POLYGON', polygonId: 'sqABFG', vertexPointIds: ['A', 'B', 'F', 'G'], fillColor: 'rgba(245, 158, 11, 0.2)', description: 'Highlight square ABFG on leg AB.' },
    { id: 'i47-s60', type: 'HIGHLIGHT_POLYGON', polygonId: 'sqACKH', vertexPointIds: ['A', 'C', 'K', 'H'], fillColor: 'rgba(16, 185, 129, 0.2)', description: 'Highlight square ACKH on leg AC.' },
    { id: 'i47-s61', type: 'HIGHLIGHT_POLYGON', polygonId: 'sqBCED', vertexPointIds: ['B', 'C', 'E', 'D'], fillColor: 'rgba(59, 130, 246, 0.16)', description: 'Highlight square BCED on hypotenuse BC.' },
    { id: 'i47-s62', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], fillColor: 'rgba(239, 68, 68, 0.22)', description: 'Highlight right triangle ABC.' },
    { id: 'i47-s63', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'B', 'D'], right: ['C', 'B', 'F'], description: 'Adding ∠ABC to right angles ∠DBA and ∠FBC gives ∠ABD = ∠FBC (CN.2).', justification: 'Common Notion 2', dependsOnNodeId: 'CN.2' },
    { id: 'i47-s64', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'D'], right: ['F', 'C'], description: 'By SAS congruence (Prop. I.4), △ABD ≅ △FBC so area(ABFG) = area(BDLM).', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
    { id: 'i47-s65', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['A', 'C', 'E'], right: ['B', 'C', 'K'], description: 'Similarly ∠ACE = ∠BCK (CN.2).', justification: 'Common Notion 2', dependsOnNodeId: 'CN.2' },
    { id: 'i47-s66', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'E'], right: ['B', 'K'], description: 'By SAS congruence (Prop. I.4), △ACE ≅ △KBC so area(ACKH) = area(CELM), and AB² + AC² = BC².', justification: 'Prop. I.4', dependsOnNodeId: 'I.4' },
  ],
});

/**
 * Euclid's *Elements*, Book I, Proposition 48:
 * Converse of the Pythagorean Theorem.
 */
export const PROP_I_48: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.48',
  title: 'Proposition I.48 — Converse of Pythagoras',
  statement:
    'If in a triangle the square on one of the sides be equal to the squares on the remaining two sides of the triangle, the angle contained by the remaining two sides of the triangle is right.',
  category: 'proposition',
  prerequisites: ['Def.10', 'Post.1', 'Post.3', 'I.8', 'I.11', 'I.47'],
  steps: [
    { id: 'i48-s1', type: 'DEFINE_POINT', pointId: 'A', label: 'A', coords: vec2(-1, 2), description: 'Vertex A of triangle ABC with |AB|² + |AC|² = |BC|².' },
    { id: 'i48-s2', type: 'DEFINE_POINT', pointId: 'B', label: 'B', coords: vec2(-1, -1), description: 'Vertex B with |AB| = 3.' },
    { id: 'i48-s3', type: 'DEFINE_POINT', pointId: 'C', label: 'C', coords: vec2(3, 2), description: 'Vertex C with |AC| = 4 and |BC| = 5.' },
    { id: 'i48-s4', type: 'DRAW_SEGMENT', segmentId: 'AB', fromPointId: 'A', toPointId: 'B', description: 'Draw side AB.', justification: 'Postulate 1', dependsOnNodeId: 'Post.1' },
    { id: 'i48-s5', type: 'DRAW_SEGMENT', segmentId: 'AC', fromPointId: 'A', toPointId: 'C', description: 'Draw side AC.' },
    { id: 'i48-s6', type: 'DRAW_SEGMENT', segmentId: 'BC', fromPointId: 'B', toPointId: 'C', description: 'Draw side BC.' },
    { id: 'i48-s7', type: 'DRAW_CIRCLE', circleId: 'cA_AC', centerPointId: 'A', radiusPointId: 'C', description: 'Erect perpendicular AD at A to AC (Prop. I.11): circle at A through C.', justification: 'Prop. I.11', dependsOnNodeId: 'I.11' },
    { id: 'i48-s8', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AC', circleId: 'cA_AC', pointId: 'P', label: 'P', pick: 'first', description: 'Opposite point P on AC produced past A.' },
    { id: 'i48-s9', type: 'DRAW_CIRCLE', circleId: 'cP_PC', centerPointId: 'P', radiusPointId: 'C', description: 'Circle at P through C.' },
    { id: 'i48-s10', type: 'DRAW_CIRCLE', circleId: 'cC_CP', centerPointId: 'C', radiusPointId: 'P', description: 'Circle at C through P.' },
    { id: 'i48-s11', type: 'INTERSECT_CIRCLES', circle1Id: 'cP_PC', circle2Id: 'cC_CP', pointId: 'Q', label: 'Q', pick: 'first', description: 'Perpendicular guide Q on opposite side of AC from B.' },
    { id: 'i48-s12', type: 'DRAW_SEGMENT', segmentId: 'AQ', fromPointId: 'A', toPointId: 'Q', dashed: true, description: 'Perpendicular ray AQ.' },
    { id: 'i48-s13', type: 'DRAW_CIRCLE', circleId: 'cA_AB', centerPointId: 'A', radiusPointId: 'B', description: 'Cut off AD equal to AB along the perpendicular (Prop. I.3).', justification: 'Postulate 3', dependsOnNodeId: 'Post.3' },
    { id: 'i48-s14', type: 'INTERSECT_LINE_CIRCLE', segmentId: 'AQ', circleId: 'cA_AB', pointId: 'D', label: 'D', pick: 'second', description: 'Mark point D so AD ⊥ AC and |AD| = |AB|.' },
    { id: 'i48-s15', type: 'DRAW_SEGMENT', segmentId: 'AD', fromPointId: 'A', toPointId: 'D', dashed: true, description: 'Join auxiliary leg AD.' },
    { id: 'i48-s16', type: 'DRAW_SEGMENT', segmentId: 'DC', fromPointId: 'D', toPointId: 'C', dashed: true, description: 'Join auxiliary hypotenuse DC.' },
    { id: 'i48-s17', type: 'HIGHLIGHT_POLYGON', polygonId: 'triABC', vertexPointIds: ['A', 'B', 'C'], description: 'Highlight given triangle ABC.' },
    { id: 'i48-s18', type: 'HIGHLIGHT_POLYGON', polygonId: 'triADC', vertexPointIds: ['A', 'D', 'C'], fillColor: 'rgba(16, 185, 129, 0.18)', description: 'Highlight auxiliary right triangle ADC.', justification: 'Prop. I.47', dependsOnNodeId: 'I.47' },
    { id: 'i48-s19', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['A', 'D'], right: ['A', 'B'], description: 'AD equals AB by construction.' },
    { id: 'i48-s20', type: 'ASSERT_EQUAL', assertionKind: 'SEGMENT_LENGTH', left: ['D', 'C'], right: ['B', 'C'], description: 'By Prop. I.47, DC² = AD² + AC² = AB² + AC² = BC², hence DC = BC.', justification: 'Prop. I.47', dependsOnNodeId: 'I.47' },
    { id: 'i48-s21', type: 'ASSERT_EQUAL', assertionKind: 'ANGLE', left: ['B', 'A', 'C'], right: ['D', 'A', 'C'], description: 'By SSS congruence (Prop. I.8), ∠BAC = ∠DAC = 90° (Def. 10).', justification: 'Prop. I.8 & Def. 10', dependsOnNodeId: 'I.8' },
  ],
});

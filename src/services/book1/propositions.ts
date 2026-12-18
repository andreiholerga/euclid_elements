import { type DAG, vec2 } from '../../core/index.ts';
import { type ProofDefinition } from '../proofTypes.ts';
import { validateBookCatalogue } from '../validation.ts';
import { BOOK1_FOUNDATIONS } from './foundations.ts';

/**
 * Euclid's *Elements*, Book I, Proposition 1:
 * On a given finite straight line, to construct an equilateral triangle.
 */
export const PROP_I_1: ProofDefinition = Object.freeze<ProofDefinition>({
  id: 'I.1',
  title: 'Proposition I.1 — Equilateral Triangle',
  statement: 'On a given finite straight line to construct an equilateral triangle.',
  category: 'proposition',
  prerequisites: ['Def.15', 'Def.20', 'Post.1', 'Post.3', 'CN.1'],
  steps: [
    {
      id: 'i1-s1',
      type: 'DEFINE_POINT',
      pointId: 'A',
      label: 'A',
      coords: vec2(-2, -1),
      draggable: true,
      description: 'Let A be the first endpoint of the given finite straight line.',
    },
    {
      id: 'i1-s2',
      type: 'DEFINE_POINT',
      pointId: 'B',
      label: 'B',
      coords: vec2(2, -1),
      draggable: true,
      description: 'Let B be the second endpoint of the given finite straight line.',
    },
    {
      id: 'i1-s3',
      type: 'DRAW_SEGMENT',
      segmentId: 'AB',
      fromPointId: 'A',
      toPointId: 'B',
      description: 'Join finite straight line AB.',
      justification: 'Postulate 1',
      dependsOnNodeId: 'Post.1',
    },
    {
      id: 'i1-s4',
      type: 'DRAW_CIRCLE',
      circleId: 'cA',
      centerPointId: 'A',
      radiusPointId: 'B',
      description: 'With center A and distance AB, describe circle BCD.',
      justification: 'Postulate 3',
      dependsOnNodeId: 'Post.3',
    },
    {
      id: 'i1-s5',
      type: 'DRAW_CIRCLE',
      circleId: 'cB',
      centerPointId: 'B',
      radiusPointId: 'A',
      description: 'With center B and distance BA, describe circle ACE.',
      justification: 'Postulate 3',
      dependsOnNodeId: 'Post.3',
    },
    {
      id: 'i1-s6',
      type: 'INTERSECT_CIRCLES',
      circle1Id: 'cA',
      circle2Id: 'cB',
      pointId: 'C',
      label: 'C',
      pick: 'first',
      description: 'From the point C, in which the circles cut one another, mark the apex.',
    },
    {
      id: 'i1-s7',
      type: 'DRAW_SEGMENT',
      segmentId: 'CA',
      fromPointId: 'C',
      toPointId: 'A',
      description: 'Join straight line CA from C to A.',
      justification: 'Postulate 1',
      dependsOnNodeId: 'Post.1',
    },
    {
      id: 'i1-s8',
      type: 'DRAW_SEGMENT',
      segmentId: 'CB',
      fromPointId: 'C',
      toPointId: 'B',
      description: 'Join straight line CB from C to B.',
      justification: 'Postulate 1',
      dependsOnNodeId: 'Post.1',
    },
    {
      id: 'i1-s9',
      type: 'HIGHLIGHT_POLYGON',
      polygonId: 'triABC',
      vertexPointIds: ['A', 'B', 'C'],
      description: 'Highlight the constructed equilateral triangle ABC.',
      justification: 'Definition 20',
      dependsOnNodeId: 'Def.20',
    },
    {
      id: 'i1-s10',
      type: 'ASSERT_EQUAL',
      assertionKind: 'SEGMENT_LENGTH',
      left: ['A', 'C'],
      right: ['A', 'B'],
      description: 'Since A is the center of circle BCD, AC equals AB.',
      justification: 'Definition 15',
      dependsOnNodeId: 'Def.15',
    },
    {
      id: 'i1-s11',
      type: 'ASSERT_EQUAL',
      assertionKind: 'SEGMENT_LENGTH',
      left: ['B', 'C'],
      right: ['A', 'B'],
      description: 'Since B is the center of circle ACE, BC equals BA.',
      justification: 'Definition 15',
      dependsOnNodeId: 'Def.15',
    },
    {
      id: 'i1-s12',
      type: 'ASSERT_EQUAL',
      assertionKind: 'SEGMENT_LENGTH',
      left: ['A', 'C'],
      right: ['B', 'C'],
      description: 'Things equal to the same thing (AB) are equal to one another: AC = BC.',
      justification: 'Common Notion 1',
      dependsOnNodeId: 'CN.1',
    },
  ],
});

/**
 * Encoded Book I Propositions (incrementally expanded across Days 4–9).
 */
export const BOOK1_PROPOSITIONS: readonly ProofDefinition[] = Object.freeze([PROP_I_1]);

/**
 * Complete Book I catalogue combining Foundations and Propositions.
 */
export const BOOK1_CATALOG: readonly ProofDefinition[] = Object.freeze([
  ...BOOK1_FOUNDATIONS,
  ...BOOK1_PROPOSITIONS,
]);

/**
 * Validates `definitions` and constructs the dependency {@link DAG} for Euclid's *Elements*, Book I.
 *
 * @param definitions - Book I entries to validate and connect (defaults to {@link BOOK1_CATALOG}).
 * @returns Validated {@link DAG} mapping `prerequisite -> dependent`.
 * @throws {Error} If any definition fails validation or introduces a missing prerequisite or cycle.
 */
export function buildBook1DAG(
  definitions: readonly ProofDefinition[] = BOOK1_CATALOG,
): DAG<ProofDefinition> {
  const result = validateBookCatalogue(definitions);
  if (!result.valid) {
    throw new Error(`Invalid Book I catalogue: ${result.errors.join(' | ')}`);
  }
  return result.value;
}

import { type Circle, type Line, type Vec2 } from '../core/index.ts';

/**
 * Classification of an entry in Euclid's Elements dependency DAG.
 */
export type ProofNodeCategory = 'definition' | 'postulate' | 'common-notion' | 'proposition';

/**
 * Common metadata shared by every instruction in the Euclidean proof DSL.
 */
export interface ProofStepBase {
  readonly id: string;
  readonly description: string;
  readonly justification?: string;
  readonly dependsOnNodeId?: string;
}

/**
 * Introduces a named Euclidean point at given coordinates (optionally draggable in the UI).
 */
export interface DefinePointInstruction extends ProofStepBase {
  readonly type: 'DEFINE_POINT';
  readonly pointId: string;
  readonly label: string;
  readonly coords: Vec2;
  readonly draggable?: boolean;
}

/**
 * Draws a straightedge segment between two previously defined points (Postulate 1).
 */
export interface DrawSegmentInstruction extends ProofStepBase {
  readonly type: 'DRAW_SEGMENT';
  readonly segmentId: string;
  readonly fromPointId: string;
  readonly toPointId: string;
  readonly dashed?: boolean;
}

/**
 * Constructs a compass circle centered at `centerPointId` passing through `radiusPointId` (Postulate 3).
 */
export interface DrawCircleInstruction extends ProofStepBase {
  readonly type: 'DRAW_CIRCLE';
  readonly circleId: string;
  readonly centerPointId: string;
  readonly radiusPointId: string;
}

/**
 * Constructs a point at the intersection of two existing circles.
 */
export interface IntersectCirclesInstruction extends ProofStepBase {
  readonly type: 'INTERSECT_CIRCLES';
  readonly circle1Id: string;
  readonly circle2Id: string;
  readonly pointId: string;
  readonly label: string;
  readonly pick: 'first' | 'second';
}

/**
 * Constructs a point at the intersection of an existing segment/line and circle.
 */
export interface IntersectLineCircleInstruction extends ProofStepBase {
  readonly type: 'INTERSECT_LINE_CIRCLE';
  readonly segmentId: string;
  readonly circleId: string;
  readonly pointId: string;
  readonly label: string;
  readonly pick: 'first' | 'second';
}

/**
 * Constructs the intersection point of two non-parallel segments/lines.
 */
export interface IntersectLinesInstruction extends ProofStepBase {
  readonly type: 'INTERSECT_LINES';
  readonly segment1Id: string;
  readonly segment2Id: string;
  readonly pointId: string;
  readonly label: string;
}

/**
 * Highlights a closed polygon formed by at least three constructed points.
 */
export interface HighlightPolygonInstruction extends ProofStepBase {
  readonly type: 'HIGHLIGHT_POLYGON';
  readonly polygonId: string;
  readonly vertexPointIds: readonly string[];
  readonly fillColor?: string;
}

/**
 * Asserts geometric equality of two segment lengths or two interior angles.
 */
export interface AssertEqualInstruction extends ProofStepBase {
  readonly type: 'ASSERT_EQUAL';
  readonly assertionKind: 'SEGMENT_LENGTH' | 'ANGLE';
  readonly left: readonly string[];
  readonly right: readonly string[];
  readonly tolerance?: number;
}

/**
 * Discriminated union of all Euclidean proof DSL instructions.
 */
export type ProofInstruction =
  | DefinePointInstruction
  | DrawSegmentInstruction
  | DrawCircleInstruction
  | IntersectCirclesInstruction
  | IntersectLineCircleInstruction
  | IntersectLinesInstruction
  | HighlightPolygonInstruction
  | AssertEqualInstruction;

/**
 * Declarative specification of a Euclidean Definition, Postulate, Common Notion, or Proposition.
 */
export interface ProofDefinition {
  readonly id: string;
  readonly title: string;
  readonly statement: string;
  readonly category: ProofNodeCategory;
  readonly prerequisites: readonly string[];
  readonly steps: readonly ProofInstruction[];
}

/**
 * Constructed point stored in a {@link GeometricSceneState}.
 */
export interface ConstructedPoint {
  readonly id: string;
  readonly label: string;
  readonly coords: Vec2;
  readonly draggable: boolean;
}

/**
 * Constructed straightedge segment stored in a {@link GeometricSceneState}.
 */
export interface ConstructedSegment {
  readonly id: string;
  readonly line: Line;
  readonly fromPointId: string;
  readonly toPointId: string;
  readonly dashed: boolean;
}

/**
 * Constructed compass circle stored in a {@link GeometricSceneState}.
 */
export interface ConstructedCircle {
  readonly id: string;
  readonly circle: Circle;
  readonly centerPointId: string;
  readonly radiusPointId: string;
}

/**
 * Highlighted polygon stored in a {@link GeometricSceneState}.
 */
export interface HighlightedPolygon {
  readonly id: string;
  readonly vertexPointIds: readonly string[];
  readonly points: readonly Vec2[];
  readonly fillColor: string;
}

/**
 * Verified geometric equality check recorded during proof execution.
 */
export interface AssertionRecord {
  readonly stepId: string;
  readonly assertionKind: 'SEGMENT_LENGTH' | 'ANGLE';
  readonly leftValue: number;
  readonly rightValue: number;
  readonly passed: true;
}

/**
 * Immutable snapshot of all geometric objects constructed up to a proof step.
 */
export interface GeometricSceneState {
  readonly points: Readonly<Record<string, ConstructedPoint>>;
  readonly segments: Readonly<Record<string, ConstructedSegment>>;
  readonly circles: Readonly<Record<string, ConstructedCircle>>;
  readonly polygons: readonly HighlightedPolygon[];
  readonly assertions: readonly AssertionRecord[];
}

/**
 * Trace entry pairing an executed instruction with the resulting scene snapshot.
 */
export interface ProofStepTrace {
  readonly stepIndex: number;
  readonly instruction: ProofInstruction;
  readonly scene: GeometricSceneState;
}

/**
 * Discriminated result returned by {@link executeProof}.
 */
export type ProofExecutionResult =
  | {
      readonly ok: true;
      readonly proofId: string;
      readonly steps: readonly ProofStepTrace[];
      readonly finalScene: GeometricSceneState;
    }
  | {
      readonly ok: false;
      readonly proofId: string;
      readonly failedStepIndex: number;
      readonly error: string;
      readonly steps: readonly ProofStepTrace[];
    };

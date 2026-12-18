import {
  EPSILON,
  type Vec2,
  angleAtVertex,
  approxEqual,
  circleFromPoints,
  distance,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
  line,
  vec2,
} from '../core/index.ts';
import {
  type AssertionRecord,
  type ConstructedCircle,
  type ConstructedPoint,
  type ConstructedSegment,
  type GeometricSceneState,
  type HighlightedPolygon,
  type ProofDefinition,
  type ProofExecutionResult,
  type ProofInstruction,
  type ProofStepTrace,
} from './proofTypes.ts';

interface MutableScene {
  points: Record<string, ConstructedPoint>;
  segments: Record<string, ConstructedSegment>;
  circles: Record<string, ConstructedCircle>;
  polygons: HighlightedPolygon[];
  assertions: AssertionRecord[];
}

function requireNonEmptyId(value: string, label: string): void {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new RangeError(`${label} must be a non-empty string.`);
  }
}

function requirePoint(scene: MutableScene, pointId: string): ConstructedPoint {
  requireNonEmptyId(pointId, 'Point id');
  const point = scene.points[pointId];
  if (!point) {
    throw new Error(`Referenced point "${pointId}" has not been defined yet.`);
  }
  return point;
}

function requireUniquePointId(scene: MutableScene, pointId: string): void {
  requireNonEmptyId(pointId, 'Point id');
  if (scene.points[pointId]) {
    throw new Error(`Duplicate point id "${pointId}".`);
  }
}

function requireSegment(scene: MutableScene, segmentId: string): ConstructedSegment {
  requireNonEmptyId(segmentId, 'Segment id');
  const segment = scene.segments[segmentId];
  if (!segment) {
    throw new Error(`Referenced segment "${segmentId}" has not been drawn yet.`);
  }
  return segment;
}

function requireCircle(scene: MutableScene, circleId: string): ConstructedCircle {
  requireNonEmptyId(circleId, 'Circle id');
  const found = scene.circles[circleId];
  if (!found) {
    throw new Error(`Referenced circle "${circleId}" has not been drawn yet.`);
  }
  return found;
}

function freezeScene(scene: MutableScene): GeometricSceneState {
  return Object.freeze({
    points: Object.freeze({ ...scene.points }),
    segments: Object.freeze({ ...scene.segments }),
    circles: Object.freeze({ ...scene.circles }),
    polygons: Object.freeze([...scene.polygons]),
    assertions: Object.freeze([...scene.assertions]),
  });
}

function applyInstruction(
  scene: MutableScene,
  step: ProofInstruction,
  overrides?: Readonly<Record<string, Vec2>>,
): void {
  requireNonEmptyId(step.id, 'Step id');
  requireNonEmptyId(step.description, 'Step description');

  switch (step.type) {
    case 'DEFINE_POINT': {
      requireUniquePointId(scene, step.pointId);
      requireNonEmptyId(step.label, 'Point label');
      const rawCoords = overrides?.[step.pointId] ?? step.coords;
      const validCoords = vec2(rawCoords.x, rawCoords.y);
      scene.points[step.pointId] = Object.freeze({
        id: step.pointId,
        label: step.label,
        coords: validCoords,
        draggable: Boolean(step.draggable),
      });
      return;
    }

    case 'DRAW_SEGMENT': {
      requireNonEmptyId(step.segmentId, 'Segment id');
      if (scene.segments[step.segmentId]) {
        throw new Error(`Duplicate segment id "${step.segmentId}".`);
      }
      const fromPt = requirePoint(scene, step.fromPointId);
      const toPt = requirePoint(scene, step.toPointId);
      const geomLine = line(fromPt.coords, toPt.coords);
      scene.segments[step.segmentId] = Object.freeze({
        id: step.segmentId,
        line: geomLine,
        fromPointId: step.fromPointId,
        toPointId: step.toPointId,
        dashed: Boolean(step.dashed),
      });
      return;
    }

    case 'DRAW_CIRCLE': {
      requireNonEmptyId(step.circleId, 'Circle id');
      if (scene.circles[step.circleId]) {
        throw new Error(`Duplicate circle id "${step.circleId}".`);
      }
      const center = requirePoint(scene, step.centerPointId);
      const radiusPt = requirePoint(scene, step.radiusPointId);
      const geomCircle = circleFromPoints(center.coords, radiusPt.coords);
      scene.circles[step.circleId] = Object.freeze({
        id: step.circleId,
        circle: geomCircle,
        centerPointId: step.centerPointId,
        radiusPointId: step.radiusPointId,
      });
      return;
    }

    case 'INTERSECT_CIRCLES': {
      requireUniquePointId(scene, step.pointId);
      requireNonEmptyId(step.label, 'Point label');
      const c1 = requireCircle(scene, step.circle1Id);
      const c2 = requireCircle(scene, step.circle2Id);
      const intersection = intersectCircles(c1.circle, c2.circle);
      if (intersection.kind === 'none' || intersection.kind === 'coincident') {
        throw new Error(
          `Circles "${step.circle1Id}" and "${step.circle2Id}" do not intersect at discrete points.`,
        );
      }
      if (intersection.kind === 'tangent' && step.pick === 'second') {
        throw new Error(
          `Circles "${step.circle1Id}" and "${step.circle2Id}" are tangent (only 1 point available).`,
        );
      }
      const chosen = step.pick === 'first' ? intersection.points[0] : intersection.points[1];
      scene.points[step.pointId] = Object.freeze({
        id: step.pointId,
        label: step.label,
        coords: chosen,
        draggable: false,
      });
      return;
    }

    case 'INTERSECT_LINE_CIRCLE': {
      requireUniquePointId(scene, step.pointId);
      requireNonEmptyId(step.label, 'Point label');
      const seg = requireSegment(scene, step.segmentId);
      const circ = requireCircle(scene, step.circleId);
      const intersection = intersectLineCircle(seg.line, circ.circle);
      if (intersection.kind === 'none') {
        throw new Error(
          `Line "${step.segmentId}" and circle "${step.circleId}" do not intersect.`,
        );
      }
      if (intersection.kind === 'tangent' && step.pick === 'second') {
        throw new Error(
          `Line "${step.segmentId}" and circle "${step.circleId}" are tangent (only 1 point available).`,
        );
      }
      const chosen = step.pick === 'first' ? intersection.points[0] : intersection.points[1];
      scene.points[step.pointId] = Object.freeze({
        id: step.pointId,
        label: step.label,
        coords: chosen,
        draggable: false,
      });
      return;
    }

    case 'INTERSECT_LINES': {
      requireUniquePointId(scene, step.pointId);
      requireNonEmptyId(step.label, 'Point label');
      const seg1 = requireSegment(scene, step.segment1Id);
      const seg2 = requireSegment(scene, step.segment2Id);
      const intersection = intersectLines(seg1.line, seg2.line);
      if (intersection.kind !== 'intersecting') {
        throw new Error(
          `Lines "${step.segment1Id}" and "${step.segment2Id}" are parallel or coincident.`,
        );
      }
      scene.points[step.pointId] = Object.freeze({
        id: step.pointId,
        label: step.label,
        coords: intersection.point!,
        draggable: false,
      });
      return;
    }

    case 'HIGHLIGHT_POLYGON': {
      requireNonEmptyId(step.polygonId, 'Polygon id');
      if (scene.polygons.some((p) => p.id === step.polygonId)) {
        throw new Error(`Duplicate polygon id "${step.polygonId}".`);
      }
      if (step.vertexPointIds.length < 3) {
        throw new RangeError('Polygon requires at least 3 vertex points.');
      }
      const resolvedPoints = step.vertexPointIds.map((id) => requirePoint(scene, id).coords);
      scene.polygons.push(
        Object.freeze({
          id: step.polygonId,
          vertexPointIds: Object.freeze([...step.vertexPointIds]),
          points: Object.freeze(resolvedPoints),
          fillColor: step.fillColor ?? 'rgba(59, 130, 246, 0.18)',
        }),
      );
      return;
    }

    case 'ASSERT_EQUAL': {
      const tolerance = step.tolerance ?? EPSILON;
      let leftValue: number;
      let rightValue: number;

      if (step.assertionKind === 'SEGMENT_LENGTH') {
        if (step.left.length !== 2 || step.right.length !== 2) {
          throw new RangeError('SEGMENT_LENGTH assertion requires 2 point ids on each side.');
        }
        leftValue = distance(
          requirePoint(scene, step.left[0]).coords,
          requirePoint(scene, step.left[1]).coords,
        );
        rightValue = distance(
          requirePoint(scene, step.right[0]).coords,
          requirePoint(scene, step.right[1]).coords,
        );
      } else {
        if (step.left.length !== 3 || step.right.length !== 3) {
          throw new RangeError('ANGLE assertion requires 3 point ids on each side.');
        }
        leftValue = angleAtVertex(
          requirePoint(scene, step.left[0]).coords,
          requirePoint(scene, step.left[1]).coords,
          requirePoint(scene, step.left[2]).coords,
        );
        rightValue = angleAtVertex(
          requirePoint(scene, step.right[0]).coords,
          requirePoint(scene, step.right[1]).coords,
          requirePoint(scene, step.right[2]).coords,
        );
      }

      if (!approxEqual(leftValue, rightValue, tolerance)) {
        throw new Error(
          `Assertion "${step.id}" failed: ${leftValue} does not equal ${rightValue} within ${tolerance}.`,
        );
      }

      scene.assertions.push(
        Object.freeze({
          stepId: step.id,
          assertionKind: step.assertionKind,
          leftValue,
          rightValue,
          passed: true,
        }),
      );
      return;
    }
  }
}

/**
 * Executes a declarative Euclidean {@link ProofDefinition} step-by-step against the
 * from-scratch geometry core, returning either the complete trace and final scene or
 * a structured non-crashing error result if any construction or invariant fails.
 *
 * @param proof - Declarative proof specification.
 * @param pointOverrides - Optional coordinate overrides for draggable starting points.
 * @returns Frozen {@link ProofExecutionResult}.
 */
export function executeProof(
  proof: ProofDefinition,
  pointOverrides?: Readonly<Record<string, Vec2>>,
): ProofExecutionResult {
  const scene: MutableScene = {
    points: {},
    segments: {},
    circles: {},
    polygons: [],
    assertions: [],
  };
  const traces: ProofStepTrace[] = [];

  try {
    requireNonEmptyId(proof.id, 'Proof id');
    requireNonEmptyId(proof.title, 'Proof title');
  } catch (err) {
    return Object.freeze({
      ok: false,
      proofId: proof.id,
      failedStepIndex: -1,
      error: (err as Error).message,
      steps: Object.freeze([]),
    });
  }

  for (let i = 0; i < proof.steps.length; i++) {
    const instruction = proof.steps[i];
    try {
      applyInstruction(scene, instruction, pointOverrides);
      traces.push(
        Object.freeze({
          stepIndex: i,
          instruction,
          scene: freezeScene(scene),
        }),
      );
    } catch (err) {
      return Object.freeze({
        ok: false,
        proofId: proof.id,
        failedStepIndex: i,
        error: (err as Error).message,
        steps: Object.freeze(traces),
      });
    }
  }

  const finalScene = freezeScene(scene);
  return Object.freeze({
    ok: true,
    proofId: proof.id,
    steps: Object.freeze(traces),
    finalScene,
  });
}

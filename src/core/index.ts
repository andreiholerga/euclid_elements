/**
 * Layer 1 — Core Mathematical & Graph Frameworks (built from scratch).
 * Zero dependency on UI or application services.
 *
 * @module core
 */
export { EPSILON, isFiniteNumber, approxEqual, clamp } from './constants.ts';
export {
  type Vec2,
  assertFiniteVec2,
  vec2,
  add,
  sub,
  scale,
  negate,
  lengthSq,
  length,
  distance,
  dot,
  cross,
  normalize,
  perp,
  vec2Equals,
} from './math/vec2.ts';
export {
  type Circle,
  assertValidCircle,
  circle,
  circleFromPoints,
  pointOnCircle,
  isPointOnCircle,
  circleEquals,
} from './math/circle.ts';
export {
  type CircleIntersectionKind,
  type CircleIntersectionResult,
  type LineCircleIntersectionKind,
  type LineCircleIntersectionResult,
  extendSegment,
  intersectCircles,
  intersectLineCircle,
} from './math/intersections.ts';
export {
  type Line,
  assertValidLine,
  line,
  lineDirection,
  lineLength,
  signedDistanceToLine,
  distanceToLine,
  isPointOnLine,
  areCollinear,
  triangleArea,
  angleAtVertex,
} from './math/line.ts';
export {
  type DagNode,
  type DagEdge,
  DAG,
  createDAG,
} from './dag/dag.ts';
export {
  getRoots,
  getLeaves,
  topologicalSort,
  getAncestors,
  getDescendants,
  getNodeDepths,
} from './dag/dagQueries.ts';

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
  rotate,
  lerp,
  midpoint,
  angleBetween,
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
  type LineIntersectionKind,
  type LineIntersectionResult,
  extendSegment,
  intersectCircles,
  intersectLineCircle,
  intersectLines,
} from './math/intersections.ts';
export {
  type Mat2,
  assertFiniteMat2,
  mat2,
  determinant,
  mulMat2Vec2,
  mulMat2,
  inverse,
  solveLinear2x2,
} from './math/mat2.ts';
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
  projectPointOntoLine,
  reflectPointAcrossLine,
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
export {
  DEFAULT_DAG_HORIZONTAL_SPACING,
  DEFAULT_DAG_VERTICAL_SPACING,
  DEFAULT_DAG_PADDING_X,
  DEFAULT_DAG_PADDING_Y,
  type DagLayoutOptions,
  type DagNodeLayout,
  type DagEdgeLayout,
  type DagLayoutResult,
  computeDagLayout,
} from './dag/dagLayout.ts';

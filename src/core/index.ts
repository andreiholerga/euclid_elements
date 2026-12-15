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
} from './math/vec2.ts';

/**
 * Layer 2 — Application Services, Validation & Proof Engine.
 *
 * @module services
 */
export { getAppMetadata, type AppMetadata } from './appMetadata.ts';
export {
  type ProofNodeCategory,
  type ProofStepBase,
  type DefinePointInstruction,
  type DrawSegmentInstruction,
  type DrawCircleInstruction,
  type IntersectCirclesInstruction,
  type IntersectLineCircleInstruction,
  type IntersectLinesInstruction,
  type HighlightPolygonInstruction,
  type AssertEqualInstruction,
  type ProofInstruction,
  type ProofDefinition,
  type ConstructedPoint,
  type ConstructedSegment,
  type ConstructedCircle,
  type HighlightedPolygon,
  type AssertionRecord,
  type GeometricSceneState,
  type ProofStepTrace,
  type ProofExecutionResult,
} from './proofTypes.ts';
export { executeProof } from './proofEngine.ts';
export {
  DEFAULT_MAX_COORD,
  type ValidationResult,
  validateCoordinate,
  validateDistinctPoints,
  validateNonCollinearTriangle,
  validatePointOverrides,
  validateProofDefinition,
  validateBookCatalogue,
} from './validation.ts';

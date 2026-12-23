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
export {
  BOOK1_DEFINITIONS,
  BOOK1_POSTULATES,
  BOOK1_COMMON_NOTIONS,
  BOOK1_FOUNDATIONS,
} from './book1/foundations.ts';
export {
  PROP_I_1,
  PROP_I_2,
  PROP_I_3,
  PROP_I_4,
  PROP_I_5,
  PROP_I_6,
  PROP_I_7,
  PROP_I_8,
  PROP_I_9,
  PROP_I_10,
  PROP_I_11,
  PROP_I_12,
  PROP_I_13,
  PROP_I_14,
  PROP_I_15,
  PROP_I_16,
  PROP_I_22,
  PROP_I_23,
  PROP_I_27,
  PROP_I_28,
  PROP_I_29,
  PROP_I_30,
  PROP_I_31,
  PROP_I_32,
  PROP_I_46,
  PROP_I_47,
  PROP_I_48,
  BOOK1_PROPOSITIONS,
  BOOK1_CATALOG,
  buildBook1DAG,
} from './book1/propositions.ts';
export {
  type TreeCategoryFilter,
  type Book1TreeLayoutDirection,
  type Book1TreeLayoutOptions,
  type DependencyHighlightState,
  FULLSCREEN_TREE_LAYOUT_OPTIONS,
  buildBook1TreeLayout,
  computeDependencyHighlight,
} from './book1/treeService.ts';
export {
  type SceneBounds,
  type ViewportTransform,
  computeSceneBounds,
  createViewportTransform,
  worldToCanvas,
  canvasToWorld,
} from './book1/canvasViewport.ts';
export {
  type DraggablePointSpec,
  type InteractiveProofEvaluation,
  type ProofStepNavAction,
  extractDraggablePoints,
  updatePointOverride,
  evaluateInteractiveProof,
  stepProofTraceIndex,
  stepCatalogNode,
} from './book1/interactiveProofService.ts';
export type { DagLayoutResult, DagNodeLayout, DagEdgeLayout, DAG, Vec2 } from '../core/index.ts';

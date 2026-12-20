import { type Vec2 } from '../../core/index.ts';
import { executeProof } from '../proofEngine.ts';
import { type ProofDefinition, type ProofExecutionResult } from '../proofTypes.ts';
import { DEFAULT_MAX_COORD, validatePointOverrides } from '../validation.ts';

/**
 * Metadata and live coordinate state for a single draggable starting point in a proof.
 */
export interface DraggablePointSpec {
  readonly pointId: string;
  readonly label: string;
  readonly defaultCoords: Vec2;
  readonly currentCoords: Vec2;
  readonly isOverridden: boolean;
}

/**
 * Result of evaluating a proof under interactive vertex overrides, preserving the last valid
 * geometric construction so UI views remain stable on degenerate configurations.
 */
export interface InteractiveProofEvaluation {
  readonly ok: boolean;
  readonly execution: ProofExecutionResult;
  readonly validationErrors: readonly string[];
  readonly appliedOverrides: Readonly<Record<string, Vec2>>;
  readonly hasCustomOverrides: boolean;
}

/**
 * Extracts all draggable starting points (`DEFINE_POINT` with `draggable: true`) in definition
 * order, resolving each point's active coordinates against optional live overrides.
 *
 * @param proof - Target proof definition.
 * @param overrides - Optional active point overrides keyed by point ID.
 * @returns Frozen array of draggable point specifications.
 */
export function extractDraggablePoints(
  proof: ProofDefinition,
  overrides?: Readonly<Record<string, Vec2>>,
): readonly DraggablePointSpec[] {
  const specs: DraggablePointSpec[] = [];
  for (const step of proof.steps) {
    if (step.type === 'DEFINE_POINT' && step.draggable) {
      const override = overrides?.[step.pointId];
      specs.push(
        Object.freeze({
          pointId: step.pointId,
          label: step.label,
          defaultCoords: step.coords,
          currentCoords: override ?? step.coords,
          isOverridden: override !== undefined,
        }),
      );
    }
  }
  return Object.freeze(specs);
}

/**
 * Returns a new frozen point-override map with `pointId` updated to `nextCoords`.
 * Coordinates are stored verbatim without throwing so non-finite or degenerate entries
 * are surfaced through {@link evaluateInteractiveProof} validation errors instead of crashing.
 *
 * @param currentOverrides - Existing point override map.
 * @param pointId - Identifier of the starting point being updated.
 * @param nextCoords - Candidate world coordinates `{ x, y }`.
 * @returns Frozen updated override map.
 */
export function updatePointOverride(
  currentOverrides: Readonly<Record<string, Vec2>>,
  pointId: string,
  nextCoords: Vec2,
): Readonly<Record<string, Vec2>> {
  if (typeof pointId !== 'string' || pointId.trim().length === 0) {
    throw new RangeError('Point id must be a non-empty string.');
  }
  return Object.freeze({
    ...currentOverrides,
    [pointId]: Object.freeze({ x: nextCoords.x, y: nextCoords.y }),
  });
}

/**
 * Validates candidate vertex overrides and recomputes the geometric proof in real time.
 * When a candidate configuration is degenerate or out of bounds, returns descriptive validation
 * errors alongside `previousValidExecution` (or the baseline proof) so the UI never crashes.
 *
 * @param proof - Active proof definition.
 * @param candidateOverrides - Proposed vertex coordinates keyed by point ID.
 * @param previousValidExecution - Optional last valid execution to preserve on degenerate input.
 * @param maxAbs - Maximum allowed coordinate magnitude (defaults to {@link DEFAULT_MAX_COORD}).
 * @returns Interactive evaluation bundle with execution trace, validation errors, and override status.
 */
export function evaluateInteractiveProof(
  proof: ProofDefinition,
  candidateOverrides: Readonly<Record<string, Vec2>>,
  previousValidExecution?: ProofExecutionResult,
  maxAbs: number = DEFAULT_MAX_COORD,
): InteractiveProofEvaluation {
  const overrideKeys = Object.keys(candidateOverrides);
  if (overrideKeys.length === 0) {
    const baseline = executeProof(proof);
    return Object.freeze({
      ok: baseline.ok,
      execution: baseline,
      validationErrors: baseline.ok ? Object.freeze([]) : Object.freeze([baseline.error]),
      appliedOverrides: Object.freeze({}),
      hasCustomOverrides: false,
    });
  }

  const validation = validatePointOverrides(proof, candidateOverrides, maxAbs);
  if (validation.valid) {
    const liveExecution = executeProof(proof, validation.value);
    return Object.freeze({
      ok: true,
      execution: liveExecution,
      validationErrors: Object.freeze([]),
      appliedOverrides: validation.value,
      hasCustomOverrides: true,
    });
  }

  const fallbackExecution =
    previousValidExecution && previousValidExecution.ok
      ? previousValidExecution
      : executeProof(proof);

  return Object.freeze({
    ok: false,
    execution: fallbackExecution,
    validationErrors: Object.freeze([...validation.errors]),
    appliedOverrides: Object.freeze({}),
    hasCustomOverrides: true,
  });
}

/**
 * Navigation action for stepping through an executed proof's instruction trace.
 */
export type ProofStepNavAction = 'prev' | 'next' | 'start' | 'end';

/**
 * Computes the next clamped step index within a proof trace for keyboard and toolbar navigation.
 *
 * @param currentIndex - Current zero-based step index (`-1` means blank canvas before step 1).
 * @param totalSteps - Total number of steps in the active proof trace.
 * @param action - Navigation command (`'prev'`, `'next'`, `'start'`, or `'end'`).
 * @returns Clamped target step index (or `-1` when `totalSteps === 0` or stepping before step 1).
 */
export function stepProofTraceIndex(
  currentIndex: number,
  totalSteps: number,
  action: ProofStepNavAction,
): number {
  if (!Number.isInteger(totalSteps) || totalSteps < 0) {
    throw new RangeError('Total steps must be a non-negative integer.');
  }
  if (totalSteps === 0) {
    return -1;
  }
  switch (action) {
    case 'start':
      return 0;
    case 'end':
      return totalSteps - 1;
    case 'prev':
      return Math.max(-1, currentIndex - 1);
    case 'next':
      return Math.min(totalSteps - 1, currentIndex + 1);
  }
}

/**
 * Steps sequentially backward (`-1`) or forward (`1`) across an ordered list of Book I node IDs,
 * wrapping cleanly at either end.
 *
 * @param orderedIds - Ordered list of catalog node IDs.
 * @param currentId - Currently selected node ID.
 * @param direction - Step direction (`-1` for previous, `1` for next).
 * @returns Next selected node ID, or `currentId` if `orderedIds` is empty.
 */
export function stepCatalogNode(
  orderedIds: readonly string[],
  currentId: string,
  direction: -1 | 1,
): string {
  if (orderedIds.length === 0) {
    return currentId;
  }
  const index = orderedIds.indexOf(currentId);
  const startIndex = index === -1 ? 0 : index;
  const nextIndex = (startIndex + direction + orderedIds.length) % orderedIds.length;
  return orderedIds[nextIndex];
}

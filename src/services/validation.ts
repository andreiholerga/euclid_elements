import {
  DAG,
  EPSILON,
  type Vec2,
  areCollinear,
  distance,
  isFiniteNumber,
  vec2,
} from '../core/index.ts';
import { executeProof } from './proofEngine.ts';
import { type ProofDefinition, type ProofNodeCategory } from './proofTypes.ts';

/**
 * Default absolute coordinate bound enforced when validating user-supplied points.
 */
export const DEFAULT_MAX_COORD = 1e6;

/**
 * Structured outcome returned by Layer 2 validation helpers without throwing uncaught exceptions.
 *
 * @typeParam T - Normalized value returned on success.
 */
export type ValidationResult<T = void> =
  | { readonly valid: true; readonly value: T }
  | { readonly valid: false; readonly errors: readonly string[] };

const VALID_CATEGORIES: ReadonlySet<ProofNodeCategory> = new Set([
  'definition',
  'postulate',
  'common-notion',
  'proposition',
]);

function ok<T>(value: T): ValidationResult<T> {
  return Object.freeze({ valid: true, value });
}

function fail<T>(errors: readonly string[]): ValidationResult<T> {
  return Object.freeze({ valid: false, errors: Object.freeze([...errors]) });
}

/**
 * Validates that a 2D coordinate pair consists of finite real numbers within `[-maxAbs, maxAbs]`.
 *
 * @param coords - Candidate coordinate pair.
 * @param maxAbs - Maximum allowed absolute coordinate magnitude (defaults to {@link DEFAULT_MAX_COORD}).
 * @returns Validated frozen {@link Vec2} or validation error messages.
 */
export function validateCoordinate(
  coords: Vec2,
  maxAbs: number = DEFAULT_MAX_COORD,
): ValidationResult<Vec2> {
  if (!isFiniteNumber(maxAbs) || maxAbs <= 0) {
    return fail(['Maximum coordinate bound must be a finite positive number.']);
  }
  if (!isFiniteNumber(coords.x) || !isFiniteNumber(coords.y)) {
    return fail(['Coordinates must be finite real numbers (no NaN or Infinity).']);
  }
  if (Math.abs(coords.x) > maxAbs || Math.abs(coords.y) > maxAbs) {
    return fail([`Coordinates (${coords.x}, ${coords.y}) exceed allowed bound ±${maxAbs}.`]);
  }
  return ok(vec2(coords.x, coords.y));
}

/**
 * Validates that two points are finite and separated by strictly more than `minDistance`.
 *
 * @param p1 - First point.
 * @param p2 - Second point.
 * @param label1 - Human-readable label for `p1`.
 * @param label2 - Human-readable label for `p2`.
 * @param minDistance - Minimum required separation (defaults to {@link EPSILON}).
 * @returns Validation result indicating whether the pair is non-degenerate.
 */
export function validateDistinctPoints(
  p1: Vec2,
  p2: Vec2,
  label1: string,
  label2: string,
  minDistance: number = EPSILON,
): ValidationResult<void> {
  const v1 = validateCoordinate(p1);
  if (!v1.valid) {
    return fail(v1.errors.map((e) => `Point "${label1}": ${e}`));
  }
  const v2 = validateCoordinate(p2);
  if (!v2.valid) {
    return fail(v2.errors.map((e) => `Point "${label2}": ${e}`));
  }
  if (!isFiniteNumber(minDistance) || minDistance < 0) {
    return fail(['Minimum point separation must be a finite non-negative number.']);
  }
  if (distance(v1.value, v2.value) <= minDistance) {
    return fail([`Points "${label1}" and "${label2}" must not coincide.`]);
  }
  return ok(undefined);
}

/**
 * Validates that three vertices form a non-degenerate triangle (not collinear within `tolerance`).
 *
 * @param a - First vertex.
 * @param b - Second vertex.
 * @param c - Third vertex.
 * @param tolerance - Collinearity tolerance (defaults to {@link EPSILON}).
 * @returns Validation result indicating whether the triangle has positive area.
 */
export function validateNonCollinearTriangle(
  a: Vec2,
  b: Vec2,
  c: Vec2,
  tolerance: number = EPSILON,
): ValidationResult<void> {
  const va = validateCoordinate(a);
  const vb = validateCoordinate(b);
  const vc = validateCoordinate(c);
  const errors: string[] = [];
  if (!va.valid) errors.push(...va.errors.map((e) => `Vertex A: ${e}`));
  if (!vb.valid) errors.push(...vb.errors.map((e) => `Vertex B: ${e}`));
  if (!vc.valid) errors.push(...vc.errors.map((e) => `Vertex C: ${e}`));
  if (errors.length > 0) {
    return fail(errors);
  }
  if (!isFiniteNumber(tolerance) || tolerance < 0) {
    return fail(['Collinearity tolerance must be a finite non-negative number.']);
  }
  if (areCollinear(a, b, c, tolerance)) {
    return fail(['Triangle vertices cannot be collinear (degenerate zero-area configuration).']);
  }
  return ok(undefined);
}

/**
 * Validates user-supplied point coordinate overrides against a {@link ProofDefinition} and verifies
 * that re-executing the proof with those overrides does not produce a degenerate construction.
 *
 * @param proof - Target proof definition.
 * @param overrides - Map from point ID to override coordinates.
 * @param maxAbs - Maximum allowed absolute coordinate magnitude (defaults to {@link DEFAULT_MAX_COORD}).
 * @returns Frozen normalized override map on success, or descriptive validation errors on failure.
 */
export function validatePointOverrides(
  proof: ProofDefinition,
  overrides: Readonly<Record<string, Vec2>>,
  maxAbs: number = DEFAULT_MAX_COORD,
): ValidationResult<Readonly<Record<string, Vec2>>> {
  const definedPointIds = new Set<string>();
  for (const step of proof.steps) {
    if (step.type === 'DEFINE_POINT') {
      definedPointIds.add(step.pointId);
    }
  }

  const errors: string[] = [];
  const normalized: Record<string, Vec2> = {};

  for (const [pointId, coords] of Object.entries(overrides)) {
    if (!definedPointIds.has(pointId)) {
      errors.push(`Cannot override unknown starting point "${pointId}" in proof "${proof.id}".`);
      continue;
    }
    const coordCheck = validateCoordinate(coords, maxAbs);
    if (!coordCheck.valid) {
      errors.push(...coordCheck.errors.map((e) => `Override "${pointId}": ${e}`));
      continue;
    }
    normalized[pointId] = coordCheck.value;
  }

  if (errors.length > 0) {
    return fail(errors);
  }

  const execution = executeProof(proof, normalized);
  if (!execution.ok) {
    return fail([
      `Degenerate construction at step ${execution.failedStepIndex + 1}: ${execution.error}`,
    ]);
  }

  return ok(Object.freeze(normalized));
}

/**
 * Validates structural metadata, step uniqueness, prerequisite integrity, and geometric
 * executability of a single {@link ProofDefinition}.
 *
 * @param proof - Proof definition to inspect.
 * @returns Validation result containing the validated {@link ProofDefinition} or collected error strings.
 */
export function validateProofDefinition(proof: ProofDefinition): ValidationResult<ProofDefinition> {
  const errors: string[] = [];

  if (proof.id.trim().length === 0) {
    errors.push('Proof id must be a non-empty string.');
  }
  if (proof.title.trim().length === 0) {
    errors.push(`Proof "${proof.id}": title must be a non-empty string.`);
  }
  if (proof.statement.trim().length === 0) {
    errors.push(`Proof "${proof.id}": statement must be a non-empty string.`);
  }
  if (!VALID_CATEGORIES.has(proof.category)) {
    errors.push(`Proof "${proof.id}": invalid category "${String(proof.category)}".`);
  }

  const seenPrereqs = new Set<string>();
  for (const prereq of proof.prerequisites) {
    if (prereq.trim().length === 0) {
      errors.push(`Proof "${proof.id}": prerequisite id must be non-empty.`);
    } else if (prereq === proof.id) {
      errors.push(`Proof "${proof.id}": cannot list itself as a prerequisite.`);
    } else if (seenPrereqs.has(prereq)) {
      errors.push(`Proof "${proof.id}": duplicate prerequisite "${prereq}".`);
    } else {
      seenPrereqs.add(prereq);
    }
  }

  const seenSteps = new Set<string>();
  for (const step of proof.steps) {
    if (step.id.trim().length === 0) {
      errors.push(`Proof "${proof.id}": step id must be non-empty.`);
    } else if (seenSteps.has(step.id)) {
      errors.push(`Proof "${proof.id}": duplicate step id "${step.id}".`);
    } else {
      seenSteps.add(step.id);
    }
  }

  if (errors.length > 0) {
    return fail(errors);
  }

  if (proof.steps.length > 0) {
    const execution = executeProof(proof);
    if (!execution.ok) {
      return fail([
        `Proof "${proof.id}" failed at step ${execution.failedStepIndex + 1}: ${execution.error}`,
      ]);
    }
  }

  return ok(proof);
}

/**
 * Validates an entire catalogue of {@link ProofDefinition} entries and assembles them into
 * a verified dependency {@link DAG} (`prerequisite -> dependent`).
 *
 * @param definitions - Ordered list of Book I definitions, postulates, common notions, and propositions.
 * @returns Validated {@link DAG} on success, or all discovered validation/graph errors on failure.
 */
export function validateBookCatalogue(
  definitions: readonly ProofDefinition[],
): ValidationResult<DAG<ProofDefinition>> {
  const errors: string[] = [];
  const dag = new DAG<ProofDefinition>();

  for (const def of definitions) {
    const check = validateProofDefinition(def);
    if (!check.valid) {
      errors.push(...check.errors);
      continue;
    }
    try {
      dag.addNode(def.id, def);
    } catch (err) {
      errors.push((err as Error).message);
    }
  }

  if (errors.length > 0) {
    return fail(errors);
  }

  for (const def of definitions) {
    for (const prereq of def.prerequisites) {
      try {
        dag.addEdge(prereq, def.id);
      } catch (err) {
        errors.push(`Proof "${def.id}": ${(err as Error).message}`);
      }
    }
  }

  if (errors.length > 0) {
    return fail(errors);
  }

  return ok(dag);
}

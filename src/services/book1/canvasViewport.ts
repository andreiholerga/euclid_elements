import { type Vec2, isFiniteNumber, vec2 } from '../../core/index.ts';
import { type GeometricSceneState } from '../proofTypes.ts';

/**
 * Axis-aligned world bounding box computed for a {@link GeometricSceneState}.
 */
export interface SceneBounds {
  readonly minX: number;
  readonly maxX: number;
  readonly minY: number;
  readonly maxY: number;
}

/**
 * Viewport projection parameters mapping world Euclidean space to SVG pixels.
 */
export interface ViewportTransform {
  readonly bounds: SceneBounds;
  readonly width: number;
  readonly height: number;
  readonly padding: number;
  readonly scale: number;
  readonly worldCenterX: number;
  readonly worldCenterY: number;
}

/**
 * Computes a padded world bounding box enclosing all constructed points and circles
 * in `scene`, falling back cleanly on empty or single-point scenes.
 *
 * @param scene - Evaluated geometric scene snapshot.
 * @returns Frozen {@link SceneBounds}.
 */
export function computeSceneBounds(scene: GeometricSceneState): SceneBounds {
  const points = Object.values(scene.points);
  const circles = Object.values(scene.circles);

  if (points.length === 0) {
    return Object.freeze({ minX: -5, maxX: 5, minY: -5, maxY: 5 });
  }

  let minX = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const pt of points) {
    minX = Math.min(minX, pt.coords.x);
    maxX = Math.max(maxX, pt.coords.x);
    minY = Math.min(minY, pt.coords.y);
    maxY = Math.max(maxY, pt.coords.y);
  }

  for (const circ of circles) {
    const { center, radius } = circ.circle;
    minX = Math.min(minX, center.x - radius);
    maxX = Math.max(maxX, center.x + radius);
    minY = Math.min(minY, center.y - radius);
    maxY = Math.max(maxY, center.y + radius);
  }

  const spanX = maxX - minX;
  const spanY = maxY - minY;
  const margin = Math.max(1.25, Math.max(spanX, spanY) * 0.14);

  return Object.freeze({
    minX: minX - margin,
    maxX: maxX + margin,
    minY: minY - margin,
    maxY: maxY + margin,
  });
}

/**
 * Builds an aspect-preserving {@link ViewportTransform} fitting `bounds` inside a
 * `width × height` SVG viewport with uniform pixel `padding`.
 *
 * @param bounds - World coordinate bounds.
 * @param width - SVG viewport width in pixels (`> 0`).
 * @param height - SVG viewport height in pixels (`> 0`).
 * @param padding - Inner margin in pixels (`>= 0`).
 * @returns Frozen {@link ViewportTransform}.
 * @throws {RangeError} If dimensions or padding are invalid or leave non-positive inner space.
 */
export function createViewportTransform(
  bounds: SceneBounds,
  width: number,
  height: number,
  padding: number = 32,
): ViewportTransform {
  if (!isFiniteNumber(width) || width <= 0 || !isFiniteNumber(height) || height <= 0) {
    throw new RangeError('Viewport width and height must be finite positive numbers.');
  }
  if (!isFiniteNumber(padding) || padding < 0) {
    throw new RangeError('Viewport padding must be a finite non-negative number.');
  }
  const innerW = width - 2 * padding;
  const innerH = height - 2 * padding;
  if (innerW <= 0 || innerH <= 0) {
    throw new RangeError('Viewport padding leaves no drawable inner area.');
  }

  const worldW = Math.max(1e-6, bounds.maxX - bounds.minX);
  const worldH = Math.max(1e-6, bounds.maxY - bounds.minY);
  const scale = Math.min(innerW / worldW, innerH / worldH);

  return Object.freeze({
    bounds,
    width,
    height,
    padding,
    scale,
    worldCenterX: (bounds.minX + bounds.maxX) / 2,
    worldCenterY: (bounds.minY + bounds.maxY) / 2,
  });
}

/**
 * Maps a world Euclidean point `(x, y)` (y-up) to SVG pixel coordinates (y-down).
 */
export function worldToCanvas(viewport: ViewportTransform, point: Vec2): Vec2 {
  const sx = viewport.width / 2 + (point.x - viewport.worldCenterX) * viewport.scale;
  const sy = viewport.height / 2 - (point.y - viewport.worldCenterY) * viewport.scale;
  return vec2(sx, sy);
}

/**
 * Maps an SVG pixel coordinate `(sx, sy)` (y-down) back into world Euclidean space (y-up).
 */
export function canvasToWorld(viewport: ViewportTransform, canvasPoint: Vec2): Vec2 {
  const wx = viewport.worldCenterX + (canvasPoint.x - viewport.width / 2) / viewport.scale;
  const wy = viewport.worldCenterY - (canvasPoint.y - viewport.height / 2) / viewport.scale;
  return vec2(wx, wy);
}

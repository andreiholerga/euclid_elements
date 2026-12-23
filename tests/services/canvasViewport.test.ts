import { describe, expect, it } from 'vitest';
import { approxEqual, vec2, vec2Equals } from '../../src/core/index.ts';
import { BOOK1_FOUNDATIONS } from '../../src/services/book1/foundations.ts';
import { PROP_I_1, PROP_I_14, PROP_I_47 } from '../../src/services/book1/propositions.ts';
import {
  canvasToWorld,
  computeSceneBounds,
  createViewportTransform,
  worldToCanvas,
} from '../../src/services/book1/canvasViewport.ts';
import { executeProof } from '../../src/services/proofEngine.ts';
import { type GeometricSceneState } from '../../src/services/proofTypes.ts';

describe('services/book1/canvasViewport', () => {
  it('computes safe bounds for empty, single-point, and full proof scenes', () => {
    const emptyScene: GeometricSceneState = {
      points: {},
      segments: {},
      circles: {},
      polygons: [],
      assertions: [],
    };
    expect(computeSceneBounds(emptyScene)).toEqual({ minX: -5, maxX: 5, minY: -5, maxY: 5 });

    const singleScene: GeometricSceneState = {
      points: { P: { id: 'P', label: 'P', coords: vec2(2, -3), draggable: true } },
      segments: {},
      circles: {},
      polygons: [],
      assertions: [],
    };
    const singleBounds = computeSceneBounds(singleScene);
    expect(singleBounds.minX).toBeLessThan(2);
    expect(singleBounds.maxX).toBeGreaterThan(2);

    const i1 = executeProof(PROP_I_1);
    expect(i1.ok).toBe(true);
    if (i1.ok) {
      const bounds = computeSceneBounds(i1.finalScene);
      // Circles centered at (-2,-1) and (2,-1) with radius 4 extend to x = -6..6
      expect(bounds.minX).toBeLessThan(-6);
      expect(bounds.maxX).toBeGreaterThan(6);
    }
  });

  it('frames complex proofs tightly when auxiliary circles and helper points are excluded', () => {
    const i47 = executeProof(PROP_I_47);
    expect(i47.ok).toBe(true);
    if (i47.ok) {
      const fullBounds = computeSceneBounds(i47.finalScene);
      const focusedSetBounds = computeSceneBounds(i47.finalScene, {
        includeAuxiliaryCircles: false,
        focusPointIds: new Set(['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M']),
        marginRatio: 0.16,
        minMargin: 1,
      });
      const focusedArrayBounds = computeSceneBounds(i47.finalScene, {
        includeAuxiliaryCircles: false,
        focusPointIds: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'K', 'L', 'M'],
        marginRatio: 0.16,
        minMargin: 1,
      });

      expect(focusedArrayBounds).toEqual(focusedSetBounds);
      // Focused bounds dramatically tighten the framing compared to raw auxiliary circles
      const fullWidth = fullBounds.maxX - fullBounds.minX;
      const focusedWidth = focusedSetBounds.maxX - focusedSetBounds.minX;
      expect(focusedWidth).toBeLessThan(fullWidth * 0.55);

      // Unknown focusPointIds fall back cleanly to all scene points
      const fallbackBounds = computeSceneBounds(i47.finalScene, {
        includeAuxiliaryCircles: false,
        focusPointIds: ['NON_EXISTENT'],
      });
      expect(fallbackBounds.maxX - fallbackBounds.minX).toBeGreaterThan(focusedWidth);
    }
  });

  it('preserves full circle framing for circle-centric scenes while trimming multi-segment scenes', () => {
    const def15 = BOOK1_FOUNDATIONS.find((entry) => entry.id === 'Def.15');
    expect(def15).toBeDefined();
    if (def15) {
      const result = executeProof(def15);
      expect(result.ok).toBe(true);
      if (result.ok) {
        const focusedBounds = computeSceneBounds(result.finalScene, {
          includeAuxiliaryCircles: false,
        });
        // Circle at (0,0) with radius 3 must still remain enclosed
        expect(focusedBounds.minX).toBeLessThan(-3);
        expect(focusedBounds.maxX).toBeGreaterThan(3);
        expect(focusedBounds.minY).toBeLessThan(-3);
        expect(focusedBounds.maxY).toBeGreaterThan(3);
      }
    }

    // I.14 has 1 circle, 0 polygons, and 3 solid segments (not circle-centric)
    const i14 = executeProof(PROP_I_14);
    expect(i14.ok).toBe(true);
    if (i14.ok) {
      const fullBounds = computeSceneBounds(i14.finalScene);
      const focusedBounds = computeSceneBounds(i14.finalScene, {
        includeAuxiliaryCircles: false,
      });
      expect(focusedBounds.minY).toBeGreaterThan(fullBounds.minY);
    }

    // 1 circle + 1 polygon should not be treated as circle-centric
    const polyCircleScene: GeometricSceneState = {
      points: {
        A: { id: 'A', label: 'A', coords: vec2(0, 0), draggable: true },
        B: { id: 'B', label: 'B', coords: vec2(2, 0), draggable: true },
        C: { id: 'C', label: 'C', coords: vec2(1, 2), draggable: false },
      },
      segments: {},
      circles: {
        cA: {
          id: 'cA',
          centerPointId: 'A',
          radiusPointId: 'B',
          circle: { center: vec2(0, 0), radius: 10 },
        },
      },
      polygons: [
        {
          id: 'tri',
          vertexPointIds: ['A', 'B', 'C'],
          points: [vec2(0, 0), vec2(2, 0), vec2(1, 2)],
          fillColor: 'rgba(29, 78, 216, 0.12)',
        },
      ],
      assertions: [],
    };
    const polyBounds = computeSceneBounds(polyCircleScene, { includeAuxiliaryCircles: false });
    expect(polyBounds.maxX).toBeLessThan(6);
  });

  it('validates computeSceneBounds margin options', () => {
    const emptyScene: GeometricSceneState = {
      points: {},
      segments: {},
      circles: {},
      polygons: [],
      assertions: [],
    };
    expect(() => computeSceneBounds(emptyScene, { marginRatio: -0.1 })).toThrow(RangeError);
    expect(() => computeSceneBounds(emptyScene, { marginRatio: Number.NaN })).toThrow(RangeError);
    expect(() => computeSceneBounds(emptyScene, { minMargin: -1 })).toThrow(RangeError);
    expect(() => computeSceneBounds(emptyScene, { minMargin: Number.POSITIVE_INFINITY })).toThrow(
      RangeError,
    );
  });

  it('projects world coordinates to canvas and back losslessly', () => {
    const bounds = { minX: -4, maxX: 4, minY: -3, maxY: 3 };
    const vp = createViewportTransform(bounds, 600, 420);
    expect(vp.scale).toBeGreaterThan(0);

    const originCanvas = worldToCanvas(vp, vec2(0, 0));
    expect(approxEqual(originCanvas.x, 300)).toBe(true);
    expect(approxEqual(originCanvas.y, 210)).toBe(true);

    const sample = vec2(2.5, 1.75);
    const projected = worldToCanvas(vp, sample);
    expect(projected.y).toBeLessThan(originCanvas.y); // y-up -> y-down
    expect(vec2Equals(canvasToWorld(vp, projected), sample)).toBe(true);
  });

  it('validates viewport dimensions and padding', () => {
    const bounds = { minX: -1, maxX: 1, minY: -1, maxY: 1 };
    expect(() => createViewportTransform(bounds, 0, 400)).toThrow(RangeError);
    expect(() => createViewportTransform(bounds, 400, -10)).toThrow(RangeError);
    expect(() => createViewportTransform(bounds, 400, 400, -1)).toThrow(RangeError);
    expect(() => createViewportTransform(bounds, 100, 100, 60)).toThrow(RangeError);
  });
});

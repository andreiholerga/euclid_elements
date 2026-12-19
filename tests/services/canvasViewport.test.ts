import { describe, expect, it } from 'vitest';
import { approxEqual, vec2, vec2Equals } from '../../src/core/index.ts';
import { PROP_I_1 } from '../../src/services/book1/propositions.ts';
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

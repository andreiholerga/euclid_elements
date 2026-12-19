import { describe, expect, it } from 'vitest';
import { DAG, createDAG } from '../../../src/core/dag/dag.ts';
import {
  DEFAULT_DAG_HORIZONTAL_SPACING,
  DEFAULT_DAG_PADDING_X,
  DEFAULT_DAG_PADDING_Y,
  DEFAULT_DAG_VERTICAL_SPACING,
  computeDagLayout,
} from '../../../src/core/dag/dagLayout.ts';
import { buildBook1DAG } from '../../../src/services/book1/propositions.ts';

describe('core/dag/dagLayout', () => {
  it('handles an empty DAG cleanly using default and custom padding', () => {
    const empty = new DAG<string>();
    const layout = computeDagLayout(empty);
    expect(layout.nodes).toEqual([]);
    expect(layout.edges).toEqual([]);
    expect(layout.nodeMap).toEqual({});
    expect(layout.width).toBe(DEFAULT_DAG_PADDING_X * 2);
    expect(layout.height).toBe(DEFAULT_DAG_PADDING_Y * 2);
    expect(layout.maxDepth).toBe(0);
    expect(Object.isFrozen(layout)).toBe(true);
  });

  it('positions nodes in strictly descending depth ranks and breaks barycenter ties deterministically', () => {
    const dag = createDAG(
      [
        { id: 'R1', data: 1 },
        { id: 'R2', data: 2 },
        { id: 'C1', data: 3 },
        { id: 'C2', data: 4 },
        { id: 'C3', data: 5 },
      ],
      [
        { from: 'R1', to: 'C2' },
        { from: 'R1', to: 'C3' },
        { from: 'R2', to: 'C1' },
      ],
    );

    const layout = computeDagLayout(dag, {
      horizontalSpacing: 100,
      verticalSpacing: 80,
      paddingX: 20,
      paddingY: 30,
    });

    expect(layout.maxDepth).toBe(1);
    expect(layout.width).toBe(200 + 40);
    expect(layout.height).toBe(80 + 60);

    // R1 (order 0) is parent of C2 and C3 (barycenter 0); R2 (order 1) is parent of C1 (barycenter 1)
    expect(layout.nodeMap.C2.orderInRank).toBe(0);
    expect(layout.nodeMap.C3.orderInRank).toBe(1);
    expect(layout.nodeMap.C1.orderInRank).toBe(2);

    // Rank 0 (2 nodes) is centered over rank 1 (3 nodes)
    expect(layout.nodeMap.R1.x).toBe(70);
    expect(layout.nodeMap.R2.x).toBe(170);
    expect(layout.nodeMap.R1.y).toBe(30);
    expect(layout.nodeMap.C1.y).toBe(110);

    for (const edge of layout.edges) {
      expect(edge.y2).toBeGreaterThan(edge.y1);
    }
  });

  it('lays out the full 44-node Book I DAG without overlapping coordinates', () => {
    const dag = buildBook1DAG();
    const layout = computeDagLayout(dag);

    expect(layout.nodes).toHaveLength(44);
    expect(layout.edges).toHaveLength(dag.edgeCount());
    expect(layout.maxDepth).toBeGreaterThanOrEqual(5);
    expect(layout.width).toBeGreaterThan(DEFAULT_DAG_HORIZONTAL_SPACING);
    expect(layout.height).toBeGreaterThan(DEFAULT_DAG_VERTICAL_SPACING);

    const seenCoords = new Set<string>();
    for (const node of layout.nodes) {
      const key = `${node.x},${node.y}`;
      expect(seenCoords.has(key)).toBe(false);
      seenCoords.add(key);
    }
    for (const edge of layout.edges) {
      expect(edge.y2).toBeGreaterThan(edge.y1);
    }
  });

  it('rejects invalid spacing or padding options', () => {
    const dag = new DAG<number>();
    expect(() => computeDagLayout(dag, { horizontalSpacing: 0 })).toThrow(RangeError);
    expect(() => computeDagLayout(dag, { verticalSpacing: -10 })).toThrow(RangeError);
    expect(() => computeDagLayout(dag, { paddingX: -1 })).toThrow(RangeError);
    expect(() => computeDagLayout(dag, { paddingY: Number.NaN })).toThrow(RangeError);
  });
});

import { describe, expect, it } from 'vitest';
import { DAG, createDAG } from '../../../src/core/dag/dag.ts';
import {
  getAncestors,
  getDescendants,
  getLeaves,
  getNodeDepths,
  getRoots,
  topologicalSort,
} from '../../../src/core/dag/dagQueries.ts';

function buildEuclidSampleDag(): DAG<string> {
  return createDAG(
    [
      { id: 'Post.1', data: 'Line through two points' },
      { id: 'Post.3', data: 'Circle with center and radius' },
      { id: 'CN.1', data: 'Things equal to the same thing' },
      { id: 'I.1', data: 'Equilateral triangle' },
      { id: 'I.2', data: 'Place equal segment at point' },
      { id: 'I.3', data: 'Cut off equal segment' },
      { id: 'I.4', data: 'SAS congruence' },
    ],
    [
      { from: 'Post.1', to: 'I.1' },
      { from: 'Post.3', to: 'I.1' },
      { from: 'CN.1', to: 'I.1' },
      { from: 'I.1', to: 'I.2' },
      { from: 'Post.1', to: 'I.2' },
      { from: 'Post.3', to: 'I.2' },
      { from: 'I.2', to: 'I.3' },
      { from: 'Post.3', to: 'I.3' },
    ],
  );
}

describe('core/dag/dagQueries', () => {
  it('identifies roots and leaves cleanly including an empty DAG', () => {
    const empty = new DAG<string>();
    expect(getRoots(empty)).toEqual([]);
    expect(getLeaves(empty)).toEqual([]);
    expect(topologicalSort(empty)).toEqual([]);

    const dag = buildEuclidSampleDag();
    expect(getRoots(dag)).toEqual(['Post.1', 'Post.3', 'CN.1', 'I.4']);
    expect(getLeaves(dag)).toEqual(['I.3', 'I.4']);
  });

  it('produces a valid topological order where every prerequisite precedes its dependents', () => {
    const dag = buildEuclidSampleDag();
    const order = topologicalSort(dag);
    expect(order).toHaveLength(dag.nodeCount());
    expect(Object.isFrozen(order)).toBe(true);

    const indexById = new Map(order.map((id, idx) => [id, idx]));
    for (const edge of dag.getEdges()) {
      expect(indexById.get(edge.from)!).toBeLessThan(indexById.get(edge.to)!);
    }
  });

  it('computes ancestors and descendants across multi-hop diamond dependencies', () => {
    const dag = buildEuclidSampleDag();

    expect(getAncestors(dag, 'Post.1')).toEqual([]);
    expect(getAncestors(dag, 'I.1')).toEqual(['Post.1', 'Post.3', 'CN.1']);
    expect(getAncestors(dag, 'I.3')).toEqual(['Post.1', 'Post.3', 'CN.1', 'I.1', 'I.2']);

    expect(getDescendants(dag, 'I.3')).toEqual([]);
    expect(getDescendants(dag, 'CN.1')).toEqual(['I.1', 'I.2', 'I.3']);
    expect(getDescendants(dag, 'Post.1')).toEqual(['I.1', 'I.2', 'I.3']);

    // Diamond graph to cover already-visited branches in BFS
    const diamond = createDAG(
      [
        { id: 'A', data: 1 },
        { id: 'B', data: 2 },
        { id: 'C', data: 3 },
        { id: 'D', data: 4 },
      ],
      [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
        { from: 'B', to: 'D' },
        { from: 'C', to: 'D' },
      ],
    );
    expect(getAncestors(diamond, 'D')).toEqual(['A', 'B', 'C']);
    expect(getDescendants(diamond, 'A')).toEqual(['B', 'C', 'D']);
  });

  it('rejects missing or invalid node IDs in ancestor/descendant queries', () => {
    const dag = buildEuclidSampleDag();
    expect(() => getAncestors(dag, '')).toThrow(RangeError);
    expect(() => getAncestors(dag, 'I.99')).toThrow('Missing DAG node: "I.99".');
    expect(() => getDescendants(dag, '')).toThrow(RangeError);
    expect(() => getDescendants(dag, 'I.99')).toThrow('Missing DAG node: "I.99".');
  });

  it('computes longest-path depth from roots', () => {
    const dag = buildEuclidSampleDag();
    const depths = getNodeDepths(dag);
    expect(depths.get('Post.1')).toBe(0);
    expect(depths.get('Post.3')).toBe(0);
    expect(depths.get('CN.1')).toBe(0);
    expect(depths.get('I.4')).toBe(0);
    expect(depths.get('I.1')).toBe(1);
    expect(depths.get('I.2')).toBe(2);
    expect(depths.get('I.3')).toBe(3);
  });
});

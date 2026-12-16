import { describe, expect, it } from 'vitest';
import { DAG, createDAG } from '../../../src/core/dag/dag.ts';

describe('core/dag/dag', () => {
  it('registers nodes and edges and exposes immutable views', () => {
    const dag = new DAG<{ title: string }>();
    const p1 = dag.addNode('Post.1', { title: 'Draw a straight line' });
    dag.addNode('Post.3', { title: 'Describe a circle' });
    dag.addNode('I.1', { title: 'Equilateral triangle' });

    expect(Object.isFrozen(p1)).toBe(true);
    expect(dag.hasNode('Post.1')).toBe(true);
    expect(dag.hasNode('Missing')).toBe(false);
    expect(dag.getNode('I.1')).toEqual({ id: 'I.1', data: { title: 'Equilateral triangle' } });
    expect(dag.nodeCount()).toBe(3);
    expect(dag.getNodes().map((n) => n.id)).toEqual(['Post.1', 'Post.3', 'I.1']);

    const e1 = dag.addEdge('Post.1', 'I.1');
    const e2 = dag.addEdge('Post.3', 'I.1');
    expect(Object.isFrozen(e1)).toBe(true);
    expect(e2).toEqual({ from: 'Post.3', to: 'I.1' });

    expect(dag.hasEdge('Post.1', 'I.1')).toBe(true);
    expect(dag.hasEdge('I.1', 'Post.1')).toBe(false);
    expect(dag.hasEdge('Unknown', 'I.1')).toBe(false);
    expect(dag.edgeCount()).toBe(2);
    expect(dag.getEdges()).toEqual([
      { from: 'Post.1', to: 'I.1' },
      { from: 'Post.3', to: 'I.1' },
    ]);
    expect(dag.getOutgoing('Post.1')).toEqual(['I.1']);
    expect(dag.getIncoming('I.1')).toEqual(['Post.1', 'Post.3']);
  });

  it('rejects invalid node ids, duplicate nodes, and missing nodes', () => {
    const dag = new DAG<number>();
    expect(() => dag.addNode('', 1)).toThrow(RangeError);
    expect(() => dag.addNode('   ', 1)).toThrow(RangeError);

    dag.addNode('A', 1);
    expect(() => dag.addNode('A', 2)).toThrow('Duplicate DAG node id: "A".');
    expect(() => dag.getNode('B')).toThrow('Missing DAG node: "B".');
    expect(() => dag.getOutgoing('B')).toThrow('Missing DAG node: "B".');
    expect(() => dag.getIncoming('B')).toThrow('Missing DAG node: "B".');
  });

  it('rejects missing edge endpoints, self-loops, duplicate edges, and cycles', () => {
    const dag = createDAG(
      [
        { id: 'A', data: 'root' },
        { id: 'B', data: 'mid' },
        { id: 'C', data: 'leaf' },
        { id: 'D', data: 'extra' },
      ],
      [
        { from: 'A', to: 'B' },
        { from: 'B', to: 'C' },
        { from: 'A', to: 'D' },
      ],
    );

    expect(() => dag.addEdge('', 'B')).toThrow(RangeError);
    expect(() => dag.addEdge('A', '  ')).toThrow(RangeError);
    expect(() => dag.addEdge('Missing', 'B')).toThrow('Missing source DAG node: "Missing".');
    expect(() => dag.addEdge('A', 'Missing')).toThrow('Missing target DAG node: "Missing".');
    expect(() => dag.addEdge('A', 'A')).toThrow('Self-loop is not allowed in a DAG: "A".');
    expect(() => dag.addEdge('A', 'B')).toThrow('Duplicate DAG edge: "A" -> "B".');
    expect(() => dag.addEdge('C', 'A')).toThrow('Adding edge "C" -> "A" would introduce a cycle.');
    expect(() => dag.addEdge('B', 'A')).toThrow('Adding edge "B" -> "A" would introduce a cycle.');
  });

  it('evaluates reachability with hasPath across multi-hop and diamond graphs', () => {
    const dag = createDAG(
      [
        { id: 'A', data: 1 },
        { id: 'B', data: 2 },
        { id: 'C', data: 3 },
        { id: 'D', data: 4 },
        { id: 'E', data: 5 },
      ],
      [
        { from: 'A', to: 'B' },
        { from: 'A', to: 'C' },
        { from: 'B', to: 'D' },
        { from: 'C', to: 'D' },
      ],
    );

    expect(dag.hasPath('A', 'A')).toBe(true);
    expect(dag.hasPath('A', 'D')).toBe(true);
    expect(dag.hasPath('D', 'A')).toBe(false);
    expect(dag.hasPath('A', 'E')).toBe(false);
    expect(() => dag.hasPath('Missing', 'A')).toThrow('Missing DAG node: "Missing".');
  });
});

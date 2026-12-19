import { describe, expect, it } from 'vitest';
import { DAG } from '../../src/core/index.ts';
import { buildBook1DAG } from '../../src/services/book1/propositions.ts';
import {
  buildBook1TreeLayout,
  computeDependencyHighlight,
} from '../../src/services/book1/treeService.ts';
import { type ProofDefinition } from '../../src/services/proofTypes.ts';

describe('services/book1/treeService', () => {
  it('computes Book I SVG layout and ancestor/descendant highlights', () => {
    const dag = buildBook1DAG();
    const layout = buildBook1TreeLayout(dag);
    expect(layout.nodes).toHaveLength(44);
    expect(layout.edges).toHaveLength(dag.edgeCount());

    const state = computeDependencyHighlight(dag, 'I.1', '', 'all');
    expect(state.selectedId).toBe('I.1');
    expect(state.ancestorIds.has('Post.1')).toBe(true);
    expect(state.ancestorIds.has('Post.3')).toBe(true);
    expect(state.descendantIds.has('I.47')).toBe(true);
    expect(state.directPrereqIds.has('Def.15')).toBe(true);
    expect(state.directDependentIds.has('I.2')).toBe(true);
    expect(state.orderedMatches).toHaveLength(44);
  });

  it('filters by search query and category without crashing on unknown or empty DAG selection', () => {
    const dag = buildBook1DAG();

    const pythagorasOnly = computeDependencyHighlight(dag, 'I.47', 'pythagorean', 'proposition');
    expect(pythagorasOnly.orderedMatches.map((d) => d.id)).toEqual(['I.47']);
    expect(pythagorasOnly.matchingIds.has('I.47')).toBe(true);
    expect(pythagorasOnly.matchingIds.has('Def.1')).toBe(false);

    const postulatesOnly = computeDependencyHighlight(dag, 'Missing.Id', '  ', 'postulate');
    expect(postulatesOnly.selectedId).toBe('Def.1');
    expect(postulatesOnly.orderedMatches).toHaveLength(5);

    const emptyDag = new DAG<ProofDefinition>();
    const emptyState = computeDependencyHighlight(emptyDag, 'I.1', '', 'all');
    expect(emptyState.selectedId).toBe('');
    expect(emptyState.orderedMatches).toEqual([]);
    expect(emptyState.ancestorIds.size).toBe(0);
    expect(emptyState.descendantIds.size).toBe(0);
  });
});

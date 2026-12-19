import {
  type DAG,
  type DagLayoutResult,
  computeDagLayout,
  getAncestors,
  getDescendants,
} from '../../core/index.ts';
import { type ProofDefinition, type ProofNodeCategory } from '../proofTypes.ts';

/**
 * Category filter accepted by the Master dependency tree UI.
 */
export type TreeCategoryFilter = 'all' | ProofNodeCategory;

/**
 * Computed dependency highlighting and search/filter state for the Master DAG view.
 */
export interface DependencyHighlightState {
  readonly selectedId: string;
  readonly ancestorIds: ReadonlySet<string>;
  readonly descendantIds: ReadonlySet<string>;
  readonly directPrereqIds: ReadonlySet<string>;
  readonly directDependentIds: ReadonlySet<string>;
  readonly matchingIds: ReadonlySet<string>;
  readonly orderedMatches: readonly ProofDefinition[];
}

/**
 * Computes the layered SVG layout for a Book I dependency {@link DAG} on behalf of Layer 3 UI.
 *
 * @param dag - Validated Book I dependency DAG.
 * @returns Layered {@link DagLayoutResult} with node and edge coordinates.
 */
export function buildBook1TreeLayout(dag: DAG<ProofDefinition>): DagLayoutResult {
  return computeDagLayout(dag, {
    horizontalSpacing: 112,
    verticalSpacing: 92,
    paddingX: 56,
    paddingY: 44,
  });
}

/**
 * Evaluates ancestor/descendant sets and search/category filtering for a selected node
 * in the Book I dependency DAG without crashing if `selectedId` is unknown or empty.
 *
 * @param dag - Validated Book I dependency DAG.
 * @param selectedId - Currently focused node identifier.
 * @param searchQuery - Free-text filter matched against ID, title, or statement.
 * @param categoryFilter - Category filter (`'all'` or a specific {@link ProofNodeCategory}).
 * @returns Frozen {@link DependencyHighlightState}.
 */
export function computeDependencyHighlight(
  dag: DAG<ProofDefinition>,
  selectedId: string,
  searchQuery: string,
  categoryFilter: TreeCategoryFilter,
): DependencyHighlightState {
  const allNodes = dag.getNodes();
  const safeSelectedId = dag.hasNode(selectedId)
    ? selectedId
    : (allNodes[0]?.id ?? '');

  const ancestorIds = safeSelectedId
    ? new Set(getAncestors(dag, safeSelectedId))
    : new Set<string>();
  const descendantIds = safeSelectedId
    ? new Set(getDescendants(dag, safeSelectedId))
    : new Set<string>();
  const directPrereqIds = safeSelectedId
    ? new Set(dag.getIncoming(safeSelectedId))
    : new Set<string>();
  const directDependentIds = safeSelectedId
    ? new Set(dag.getOutgoing(safeSelectedId))
    : new Set<string>();

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const orderedMatches: ProofDefinition[] = [];
  const matchingIds = new Set<string>();

  for (const node of allNodes) {
    const def = node.data;
    if (categoryFilter !== 'all' && def.category !== categoryFilter) {
      continue;
    }
    if (normalizedQuery.length > 0) {
      const haystack = `${def.id} ${def.title} ${def.statement}`.toLowerCase();
      if (!haystack.includes(normalizedQuery)) {
        continue;
      }
    }
    matchingIds.add(def.id);
    orderedMatches.push(def);
  }

  return Object.freeze({
    selectedId: safeSelectedId,
    ancestorIds,
    descendantIds,
    directPrereqIds,
    directDependentIds,
    matchingIds,
    orderedMatches: Object.freeze(orderedMatches),
  });
}

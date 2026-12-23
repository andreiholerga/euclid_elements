import {
  type DAG,
  type DagEdgeLayout,
  type DagLayoutResult,
  type DagNodeLayout,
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
 * Flow orientation for a Book I dependency tree diagram.
 */
export type Book1TreeLayoutDirection = 'vertical' | 'horizontal';

/**
 * Optional layout spacing and orientation overrides for {@link buildBook1TreeLayout}.
 */
export interface Book1TreeLayoutOptions {
  /** Spacing between sibling nodes on the same rank (default: `112`). */
  readonly horizontalSpacing?: number;
  /** Spacing between consecutive dependency depth ranks (default: `92`). */
  readonly verticalSpacing?: number;
  /** Horizontal outer canvas padding (default: `56`). */
  readonly paddingX?: number;
  /** Vertical outer canvas padding (default: `44`). */
  readonly paddingY?: number;
  /** Flow orientation: `'vertical'` (top-to-bottom, default) or `'horizontal'` (left-to-right). */
  readonly direction?: Book1TreeLayoutDirection;
}

/**
 * Spacious layout options tuned for full-screen Book I dependency tree cards
 * displaying both ID badges and human-readable titles without crowding or overlap.
 */
export const FULLSCREEN_TREE_LAYOUT_OPTIONS: Readonly<Book1TreeLayoutOptions> = Object.freeze({
  horizontalSpacing: 226,
  verticalSpacing: 54,
  paddingX: 120,
  paddingY: 32,
  direction: 'vertical',
});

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
 * @param options - Optional spacing, padding, and flow direction overrides.
 * @returns Layered {@link DagLayoutResult} with node and edge coordinates.
 * @throws {RangeError} If any spacing, padding, or direction option is invalid.
 */
export function buildBook1TreeLayout(
  dag: DAG<ProofDefinition>,
  options: Book1TreeLayoutOptions = {},
): DagLayoutResult {
  const direction = options.direction ?? 'vertical';
  if (direction !== 'vertical' && direction !== 'horizontal') {
    throw new RangeError('Tree layout direction must be "vertical" or "horizontal".');
  }

  const base = computeDagLayout(dag, {
    horizontalSpacing: options.horizontalSpacing ?? 112,
    verticalSpacing: options.verticalSpacing ?? 92,
    paddingX: options.paddingX ?? 56,
    paddingY: options.paddingY ?? 44,
  });

  if (direction === 'vertical') {
    return base;
  }

  const nodes: DagNodeLayout[] = [];
  const nodeMap: Record<string, DagNodeLayout> = {};
  for (const node of base.nodes) {
    const transposed: DagNodeLayout = Object.freeze({
      id: node.id,
      depth: node.depth,
      orderInRank: node.orderInRank,
      x: node.y,
      y: node.x,
    });
    nodes.push(transposed);
    nodeMap[node.id] = transposed;
  }

  const edges: DagEdgeLayout[] = base.edges.map((edge) =>
    Object.freeze({
      from: edge.from,
      to: edge.to,
      x1: edge.y1,
      y1: edge.x1,
      x2: edge.y2,
      y2: edge.x2,
    }),
  );

  return Object.freeze({
    nodes: Object.freeze(nodes),
    nodeMap: Object.freeze(nodeMap),
    edges: Object.freeze(edges),
    width: base.height,
    height: base.width,
    maxDepth: base.maxDepth,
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

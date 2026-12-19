import { isFiniteNumber } from '../constants.ts';
import { type DAG } from './dag.ts';
import { getNodeDepths, topologicalSort } from './dagQueries.ts';

/**
 * Default horizontal spacing (in SVG units) between sibling nodes on the same rank.
 */
export const DEFAULT_DAG_HORIZONTAL_SPACING = 120;

/**
 * Default vertical spacing (in SVG units) between consecutive depth ranks.
 */
export const DEFAULT_DAG_VERTICAL_SPACING = 96;

/**
 * Default horizontal canvas padding (in SVG units).
 */
export const DEFAULT_DAG_PADDING_X = 64;

/**
 * Default vertical canvas padding (in SVG units).
 */
export const DEFAULT_DAG_PADDING_Y = 48;

/**
 * Spacing and margin options for {@link computeDagLayout}.
 */
export interface DagLayoutOptions {
  readonly horizontalSpacing?: number;
  readonly verticalSpacing?: number;
  readonly paddingX?: number;
  readonly paddingY?: number;
}

/**
 * Positioned node within a layered DAG diagram.
 */
export interface DagNodeLayout {
  readonly id: string;
  readonly depth: number;
  readonly orderInRank: number;
  readonly x: number;
  readonly y: number;
}

/**
 * Positioned directed edge connecting two laid-out nodes.
 */
export interface DagEdgeLayout {
  readonly from: string;
  readonly to: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
}

/**
 * Complete layered SVG coordinate layout produced by {@link computeDagLayout}.
 */
export interface DagLayoutResult {
  readonly nodes: readonly DagNodeLayout[];
  readonly nodeMap: Readonly<Record<string, DagNodeLayout>>;
  readonly edges: readonly DagEdgeLayout[];
  readonly width: number;
  readonly height: number;
  readonly maxDepth: number;
}

function assertPositiveSpacing(value: number, label: string): void {
  if (!isFiniteNumber(value) || value <= 0) {
    throw new RangeError(`${label} must be a finite strictly positive number.`);
  }
}

function assertNonNegativePadding(value: number, label: string): void {
  if (!isFiniteNumber(value) || value < 0) {
    throw new RangeError(`${label} must be a finite non-negative number.`);
  }
}

/**
 * Computes clean layered depth/rank `(x, y)` coordinates for every node and edge in a {@link DAG},
 * using longest-path depth ranks and barycenter ordering to reduce edge crossings.
 *
 * @typeParam TData - Payload type stored on each DAG node.
 * @param dag - Validated DAG instance.
 * @param options - Optional spacing and padding settings.
 * @returns Frozen {@link DagLayoutResult} suitable for SVG tree rendering.
 * @throws {RangeError} If any spacing or padding option is invalid.
 */
export function computeDagLayout<TData>(
  dag: DAG<TData>,
  options: DagLayoutOptions = {},
): DagLayoutResult {
  const horizontalSpacing = options.horizontalSpacing ?? DEFAULT_DAG_HORIZONTAL_SPACING;
  const verticalSpacing = options.verticalSpacing ?? DEFAULT_DAG_VERTICAL_SPACING;
  const paddingX = options.paddingX ?? DEFAULT_DAG_PADDING_X;
  const paddingY = options.paddingY ?? DEFAULT_DAG_PADDING_Y;

  assertPositiveSpacing(horizontalSpacing, 'Horizontal spacing');
  assertPositiveSpacing(verticalSpacing, 'Vertical spacing');
  assertNonNegativePadding(paddingX, 'Horizontal padding');
  assertNonNegativePadding(paddingY, 'Vertical padding');

  if (dag.nodeCount() === 0) {
    return Object.freeze({
      nodes: Object.freeze([]),
      nodeMap: Object.freeze({}),
      edges: Object.freeze([]),
      width: paddingX * 2,
      height: paddingY * 2,
      maxDepth: 0,
    });
  }

  const depths = getNodeDepths(dag);
  const topoOrder = topologicalSort(dag);
  const topoIndex = new Map<string, number>(topoOrder.map((id, idx) => [id, idx]));

  let maxDepth = 0;
  for (const depth of depths.values()) {
    if (depth > maxDepth) {
      maxDepth = depth;
    }
  }

  const ranks: string[][] = Array.from({ length: maxDepth + 1 }, () => []);
  for (const id of topoOrder) {
    ranks[depths.get(id)!].push(id);
  }

  const orderInRank = new Map<string, number>();
  for (let d = 0; d <= maxDepth; d++) {
    const rank = ranks[d];
    if (d > 0) {
      const barycenter = new Map<string, number>();
      for (const id of rank) {
        const parents = dag.getIncoming(id);
        let sum = 0;
        for (const p of parents) {
          sum += orderInRank.get(p)!;
        }
        barycenter.set(id, sum / parents.length);
      }
      rank.sort((a, b) => {
        const diff = barycenter.get(a)! - barycenter.get(b)!;
        return diff !== 0 ? diff : topoIndex.get(a)! - topoIndex.get(b)!;
      });
    }
    rank.forEach((id, idx) => orderInRank.set(id, idx));
  }

  const maxRankCount = Math.max(...ranks.map((r) => r.length));
  const totalInnerWidth = (maxRankCount - 1) * horizontalSpacing;

  const nodes: DagNodeLayout[] = [];
  const nodeMap: Record<string, DagNodeLayout> = {};

  for (let d = 0; d <= maxDepth; d++) {
    const rank = ranks[d];
    const rankInnerWidth = (rank.length - 1) * horizontalSpacing;
    const startX = paddingX + (totalInnerWidth - rankInnerWidth) / 2;
    const y = paddingY + d * verticalSpacing;

    for (let i = 0; i < rank.length; i++) {
      const id = rank[i];
      const layout: DagNodeLayout = Object.freeze({
        id,
        depth: d,
        orderInRank: i,
        x: startX + i * horizontalSpacing,
        y,
      });
      nodes.push(layout);
      nodeMap[id] = layout;
    }
  }

  const edges: DagEdgeLayout[] = dag.getEdges().map((edge) => {
    const source = nodeMap[edge.from];
    const target = nodeMap[edge.to];
    return Object.freeze({
      from: edge.from,
      to: edge.to,
      x1: source.x,
      y1: source.y,
      x2: target.x,
      y2: target.y,
    });
  });

  return Object.freeze({
    nodes: Object.freeze(nodes),
    nodeMap: Object.freeze(nodeMap),
    edges: Object.freeze(edges),
    width: totalInnerWidth + paddingX * 2,
    height: maxDepth * verticalSpacing + paddingY * 2,
    maxDepth,
  });
}

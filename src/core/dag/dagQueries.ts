import { type DAG } from './dag.ts';

/**
 * Returns the IDs of all root nodes in `dag` (nodes with zero incoming prerequisite edges),
 * preserving node insertion order.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @returns Frozen array of root node IDs.
 */
export function getRoots<TData>(dag: DAG<TData>): readonly string[] {
  const roots: string[] = [];
  for (const node of dag.getNodes()) {
    if (dag.getIncoming(node.id).length === 0) {
      roots.push(node.id);
    }
  }
  return Object.freeze(roots);
}

/**
 * Returns the IDs of all leaf nodes in `dag` (nodes with zero outgoing dependent edges),
 * preserving node insertion order.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @returns Frozen array of leaf node IDs.
 */
export function getLeaves<TData>(dag: DAG<TData>): readonly string[] {
  const leaves: string[] = [];
  for (const node of dag.getNodes()) {
    if (dag.getOutgoing(node.id).length === 0) {
      leaves.push(node.id);
    }
  }
  return Object.freeze(leaves);
}

/**
 * Computes a deterministic topological ordering of all nodes in `dag` using Kahn's algorithm.
 * Every prerequisite node appears strictly before any node that depends on it.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @returns Frozen array of node IDs in topological order.
 */
export function topologicalSort<TData>(dag: DAG<TData>): readonly string[] {
  const inDegree = new Map<string, number>();
  const queue: string[] = [];

  for (const node of dag.getNodes()) {
    const deg = dag.getIncoming(node.id).length;
    inDegree.set(node.id, deg);
    if (deg === 0) {
      queue.push(node.id);
    }
  }

  const order: string[] = [];
  let head = 0;

  while (head < queue.length) {
    const current = queue[head++];
    order.push(current);

    for (const next of dag.getOutgoing(current)) {
      const updated = inDegree.get(next)! - 1;
      inDegree.set(next, updated);
      if (updated === 0) {
        queue.push(next);
      }
    }
  }

  return Object.freeze(order);
}

/**
 * Returns all strict ancestor IDs of `nodeId` (direct and transitive prerequisites),
 * ordered topologically.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @param nodeId - Target node identifier.
 * @returns Frozen array of ancestor node IDs.
 * @throws {RangeError} If `nodeId` is empty or whitespace-only.
 * @throws {Error} If `nodeId` does not exist in `dag`.
 */
export function getAncestors<TData>(dag: DAG<TData>, nodeId: string): readonly string[] {
  dag.getNode(nodeId);
  const visited = new Set<string>();
  const queue: string[] = [...dag.getIncoming(nodeId)];

  for (const id of queue) {
    visited.add(id);
  }

  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    for (const parent of dag.getIncoming(current)) {
      if (!visited.has(parent)) {
        visited.add(parent);
        queue.push(parent);
      }
    }
  }

  return Object.freeze(topologicalSort(dag).filter((id) => visited.has(id)));
}

/**
 * Returns all strict descendant IDs of `nodeId` (direct and transitive dependents),
 * ordered topologically.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @param nodeId - Source node identifier.
 * @returns Frozen array of descendant node IDs.
 * @throws {RangeError} If `nodeId` is empty or whitespace-only.
 * @throws {Error} If `nodeId` does not exist in `dag`.
 */
export function getDescendants<TData>(dag: DAG<TData>, nodeId: string): readonly string[] {
  dag.getNode(nodeId);
  const visited = new Set<string>();
  const queue: string[] = [...dag.getOutgoing(nodeId)];

  for (const id of queue) {
    visited.add(id);
  }

  let head = 0;
  while (head < queue.length) {
    const current = queue[head++];
    for (const child of dag.getOutgoing(current)) {
      if (!visited.has(child)) {
        visited.add(child);
        queue.push(child);
      }
    }
  }

  return Object.freeze(topologicalSort(dag).filter((id) => visited.has(id)));
}

/**
 * Computes the longest-path depth (rank from roots) for every node in `dag`.
 * Root nodes receive depth `0`; every other node receives `1 + max(depth of incoming parents)`.
 *
 * @typeParam TData - Payload type stored on each node.
 * @param dag - Validated DAG instance.
 * @returns Read-only map from node ID to non-negative integer depth.
 */
export function getNodeDepths<TData>(dag: DAG<TData>): ReadonlyMap<string, number> {
  const depths = new Map<string, number>();
  for (const id of topologicalSort(dag)) {
    const parents = dag.getIncoming(id);
    let maxParentDepth = -1;
    for (const parent of parents) {
      const parentDepth = depths.get(parent)!;
      if (parentDepth > maxParentDepth) {
        maxParentDepth = parentDepth;
      }
    }
    depths.set(id, maxParentDepth + 1);
  }
  return depths;
}

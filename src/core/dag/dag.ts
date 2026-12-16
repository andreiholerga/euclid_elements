/**
 * Immutable node stored inside a {@link DAG}.
 *
 * @typeParam TData - Domain payload associated with the node.
 */
export interface DagNode<TData = unknown> {
  readonly id: string;
  readonly data: TData;
}

/**
 * Immutable directed edge `from -> to` inside a {@link DAG}.
 */
export interface DagEdge {
  readonly from: string;
  readonly to: string;
}

/**
 * Validates that a DAG node identifier is a non-empty string.
 *
 * @param id - Node identifier to inspect.
 * @param role - Descriptive label used in error messages.
 * @throws {RangeError} If `id` is not a non-empty string after trimming.
 */
function assertValidNodeId(id: string, role: string): void {
  if (typeof id !== 'string' || id.trim().length === 0) {
    throw new RangeError(`${role} must be a non-empty string.`);
  }
}

/**
 * From-scratch Directed Acyclic Graph (DAG) with strict validation for
 * duplicate nodes, missing endpoints, duplicate edges, self-loops, and cycles.
 *
 * @typeParam TData - Payload type attached to each node.
 */
export class DAG<TData = unknown> {
  private readonly nodes = new Map<string, DagNode<TData>>();
  private readonly outgoing = new Map<string, Set<string>>();
  private readonly incoming = new Map<string, Set<string>>();

  /**
   * Adds a new node with unique identifier `id` and payload `data`.
   *
   * @param id - Unique non-empty node identifier.
   * @param data - Payload stored on the node.
   * @returns Frozen {@link DagNode}.
   * @throws {RangeError} If `id` is empty or whitespace-only.
   * @throws {Error} If a node with `id` already exists in the graph.
   */
  addNode(id: string, data: TData): DagNode<TData> {
    assertValidNodeId(id, 'DAG node id');
    if (this.nodes.has(id)) {
      throw new Error(`Duplicate DAG node id: "${id}".`);
    }
    const node: DagNode<TData> = Object.freeze({ id, data });
    this.nodes.set(id, node);
    this.outgoing.set(id, new Set<string>());
    this.incoming.set(id, new Set<string>());
    return node;
  }

  /**
   * Checks whether a node with `id` exists in the graph.
   *
   * @param id - Node identifier.
   * @returns `true` if present, `false` otherwise.
   */
  hasNode(id: string): boolean {
    return this.nodes.has(id);
  }

  /**
   * Retrieves a node by `id`.
   *
   * @param id - Node identifier.
   * @returns Frozen {@link DagNode}.
   * @throws {RangeError} If `id` is invalid.
   * @throws {Error} If no node with `id` exists.
   */
  getNode(id: string): DagNode<TData> {
    assertValidNodeId(id, 'DAG node id');
    const node = this.nodes.get(id);
    if (!node) {
      throw new Error(`Missing DAG node: "${id}".`);
    }
    return node;
  }

  /**
   * Returns all nodes in insertion order as a frozen array.
   */
  getNodes(): readonly DagNode<TData>[] {
    return Object.freeze(Array.from(this.nodes.values()));
  }

  /**
   * Returns the total number of nodes in the graph.
   */
  nodeCount(): number {
    return this.nodes.size;
  }

  /**
   * Adds a directed edge `from -> to` after checking endpoint existence,
   * self-loops, duplicate edges, and cycle formation.
   *
   * @param from - Source node identifier.
   * @param to - Target node identifier.
   * @returns Frozen {@link DagEdge}.
   * @throws {RangeError} If either identifier is empty or whitespace-only.
   * @throws {Error} If either node is missing, `from === to`, edge already exists, or adding it introduces a cycle.
   */
  addEdge(from: string, to: string): DagEdge {
    assertValidNodeId(from, 'Source DAG node id');
    assertValidNodeId(to, 'Target DAG node id');
    if (!this.nodes.has(from)) {
      throw new Error(`Missing source DAG node: "${from}".`);
    }
    if (!this.nodes.has(to)) {
      throw new Error(`Missing target DAG node: "${to}".`);
    }
    if (from === to) {
      throw new Error(`Self-loop is not allowed in a DAG: "${from}".`);
    }
    const outSet = this.outgoing.get(from)!;
    if (outSet.has(to)) {
      throw new Error(`Duplicate DAG edge: "${from}" -> "${to}".`);
    }
    if (this.hasPath(to, from)) {
      throw new Error(`Adding edge "${from}" -> "${to}" would introduce a cycle.`);
    }

    outSet.add(to);
    this.incoming.get(to)!.add(from);
    return Object.freeze({ from, to });
  }

  /**
   * Checks whether directed edge `from -> to` exists in the graph.
   */
  hasEdge(from: string, to: string): boolean {
    const outSet = this.outgoing.get(from);
    return outSet !== undefined && outSet.has(to);
  }

  /**
   * Returns all directed edges in deterministic node/insertion order as a frozen array.
   */
  getEdges(): readonly DagEdge[] {
    const edges: DagEdge[] = [];
    for (const [from, targets] of this.outgoing.entries()) {
      for (const to of targets) {
        edges.push(Object.freeze({ from, to }));
      }
    }
    return Object.freeze(edges);
  }

  /**
   * Returns the total number of directed edges in the graph.
   */
  edgeCount(): number {
    let count = 0;
    for (const targets of this.outgoing.values()) {
      count += targets.size;
    }
    return count;
  }

  /**
   * Returns the IDs of direct outgoing neighbors of `id`.
   *
   * @throws {RangeError} If `id` is invalid.
   * @throws {Error} If `id` does not exist in the graph.
   */
  getOutgoing(id: string): readonly string[] {
    this.getNode(id);
    return Object.freeze(Array.from(this.outgoing.get(id)!));
  }

  /**
   * Returns the IDs of direct incoming neighbors of `id`.
   *
   * @throws {RangeError} If `id` is invalid.
   * @throws {Error} If `id` does not exist in the graph.
   */
  getIncoming(id: string): readonly string[] {
    this.getNode(id);
    return Object.freeze(Array.from(this.incoming.get(id)!));
  }

  /**
   * Determines whether a directed path exists from `from` to `to` (reflexive when `from === to`).
   *
   * @param from - Start node identifier.
   * @param to - Destination node identifier.
   * @returns `true` if `to` is reachable from `from`, `false` otherwise.
   * @throws {RangeError} If either identifier is invalid.
   * @throws {Error} If either node does not exist in the graph.
   */
  hasPath(from: string, to: string): boolean {
    this.getNode(from);
    this.getNode(to);
    if (from === to) {
      return true;
    }

    const visited = new Set<string>([from]);
    const queue: string[] = [from];

    while (queue.length > 0) {
      const current = queue.shift()!;
      for (const next of this.outgoing.get(current)!) {
        if (next === to) {
          return true;
        }
        if (!visited.has(next)) {
          visited.add(next);
          queue.push(next);
        }
      }
    }

    return false;
  }
}

/**
 * Convenience builder that constructs and validates a {@link DAG} from node and edge lists.
 *
 * @typeParam TData - Payload type attached to each node.
 * @param nodes - Nodes to register in the graph.
 * @param edges - Directed edges to validate and add.
 * @returns Populated {@link DAG} instance.
 * @throws {RangeError | Error} If any node or edge fails validation or introduces a cycle.
 */
export function createDAG<TData = unknown>(
  nodes: readonly DagNode<TData>[],
  edges: readonly DagEdge[],
): DAG<TData> {
  const dag = new DAG<TData>();
  for (const node of nodes) {
    dag.addNode(node.id, node.data);
  }
  for (const edge of edges) {
    dag.addEdge(edge.from, edge.to);
  }
  return dag;
}

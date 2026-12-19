import { useState } from 'react';
import {
  type DAG,
  type DagLayoutResult,
  type DependencyHighlightState,
  type ProofDefinition,
  type TreeCategoryFilter,
} from '../services/index.ts';

/**
 * Display mode for the Master dependency pane.
 */
export type MasterTreeViewMode = 'dag' | 'list';

/**
 * Props for {@link MasterTreeHeader} rendered inside `AppShell`'s `masterSubHeader`.
 */
export interface MasterTreeHeaderProps {
  readonly searchQuery: string;
  readonly onSearchQueryChange: (query: string) => void;
  readonly categoryFilter: TreeCategoryFilter;
  readonly onCategoryFilterChange: (category: TreeCategoryFilter) => void;
  readonly viewMode: MasterTreeViewMode;
  readonly onViewModeChange: (mode: MasterTreeViewMode) => void;
}

const CATEGORY_OPTIONS: readonly { readonly id: TreeCategoryFilter; readonly label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'definition', label: 'Definitions' },
  { id: 'postulate', label: 'Postulates' },
  { id: 'common-notion', label: 'Common Notions' },
  { id: 'proposition', label: 'Propositions' },
];

/**
 * Sticky sub-header controls for searching, category filtering, and toggling DAG vs. List views.
 */
export function MasterTreeHeader({
  searchQuery,
  onSearchQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  viewMode,
  onViewModeChange,
}: MasterTreeHeaderProps) {
  return (
    <div className="tree-controls">
      <div className="tree-controls-row">
        <input
          type="search"
          className="tree-search-input"
          placeholder="Search Book I (e.g. I.47, Pythagoras, Post.3)..."
          aria-label="Search Book I entries"
          value={searchQuery}
          onChange={(e) => onSearchQueryChange(e.target.value)}
        />
        <div className="view-toggle-group" role="group" aria-label="Master view mode">
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'dag' ? ' is-active' : ''}`}
            onClick={() => onViewModeChange('dag')}
          >
            DAG Tree
          </button>
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'list' ? ' is-active' : ''}`}
            onClick={() => onViewModeChange('list')}
          >
            Outline
          </button>
        </div>
      </div>

      <div className="category-pills" role="group" aria-label="Filter by category">
        {CATEGORY_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`category-pill${categoryFilter === option.id ? ' is-active' : ''}`}
            onClick={() => onCategoryFilterChange(option.id)}
          >
            {option.label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * Props for {@link MasterTreePane}.
 */
export interface MasterTreePaneProps {
  readonly dag: DAG<ProofDefinition>;
  readonly layout: DagLayoutResult;
  readonly highlight: DependencyHighlightState;
  readonly viewMode: MasterTreeViewMode;
  readonly onSelectNode: (id: string) => void;
  readonly onResetFilters: () => void;
}

function getCategoryColor(category: ProofDefinition['category']): string {
  switch (category) {
    case 'definition':
      return '#6d28d9';
    case 'postulate':
      return '#b45309';
    case 'common-notion':
      return '#047857';
    case 'proposition':
      return '#1d4ed8';
  }
}

/**
 * Interactive Master Dependency Tree & SVG DAG Pane with ancestor/descendant highlighting.
 */
export function MasterTreePane({
  dag,
  layout,
  highlight,
  viewMode,
  onSelectNode,
  onResetFilters,
}: MasterTreePaneProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  if (viewMode === 'list') {
    if (highlight.orderedMatches.length === 0) {
      return (
        <div className="tree-list">
          <div className="detail-card">
            <p style={{ margin: '0 0 0.75rem', color: 'var(--ink-secondary)' }}>
              No Book I entries match the current search or category filter.
            </p>
            <button type="button" className="category-pill is-active" onClick={onResetFilters}>
              Reset Filters
            </button>
          </div>
        </div>
      );
    }

    return (
      <div className="tree-list">
        {highlight.orderedMatches.map((entry) => {
          const isSelected = entry.id === highlight.selectedId;
          const isAncestor = highlight.ancestorIds.has(entry.id);
          const isDescendant = highlight.descendantIds.has(entry.id);
          const prereqCount = dag.getIncoming(entry.id).length;
          const dependentCount = dag.getOutgoing(entry.id).length;

          const stateClass = isSelected
            ? ' is-selected'
            : isAncestor
              ? ' is-ancestor'
              : isDescendant
                ? ' is-descendant'
                : '';

          return (
            <button
              key={entry.id}
              type="button"
              className={`tree-list-item${stateClass}`}
              onClick={() => onSelectNode(entry.id)}
            >
              <div className="tree-list-item-top">
                <span className="tree-list-item-id">{entry.id}</span>
                <span className={`badge badge-${entry.category}`}>{entry.category}</span>
              </div>
              <span className="tree-list-item-title">{entry.title}</span>
              <span className="tree-list-item-meta">
                {prereqCount} prerequisites · {dependentCount} dependents
                {isAncestor ? ' · Prerequisite of selected' : ''}
                {isDescendant ? ' · Uses selected' : ''}
              </span>
            </button>
          );
        })}
      </div>
    );
  }

  const activeId = hoveredId ?? highlight.selectedId;
  const activeNode = dag.hasNode(activeId) ? dag.getNode(activeId).data : null;

  return (
    <div className="dag-canvas-wrap">
      <div className="dag-toolbar">
        <button
          type="button"
          className="dag-zoom-btn"
          aria-label="Zoom out DAG"
          onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.15).toFixed(2))))}
        >
          -
        </button>
        <span>{Math.round(zoom * 100)}%</span>
        <button
          type="button"
          className="dag-zoom-btn"
          aria-label="Zoom in DAG"
          onClick={() => setZoom((z) => Math.min(1.6, Number((z + 0.15).toFixed(2))))}
        >
          +
        </button>
        <button
          type="button"
          className="dag-zoom-btn"
          onClick={() => setZoom(1)}
        >
          Reset
        </button>
        <div className="dag-legend">
          <span className="dag-legend-item">
            <span className="dag-legend-swatch" style={{ background: '#1d4ed8' }} /> Selected
          </span>
          <span className="dag-legend-item">
            <span className="dag-legend-swatch" style={{ background: '#b45309' }} /> Ancestor
          </span>
          <span className="dag-legend-item">
            <span className="dag-legend-swatch" style={{ background: '#047857' }} /> Descendant
          </span>
        </div>
      </div>

      {activeNode ? (
        <div
          style={{
            margin: '0.45rem 0 0.25rem',
            padding: '0.35rem 0.6rem',
            fontSize: '0.78rem',
            color: 'var(--ink-secondary)',
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border-subtle)',
            borderRadius: '6px',
          }}
        >
          <strong>{activeNode.id}:</strong> {activeNode.title}
        </div>
      ) : null}

      <svg
        width={Math.round(layout.width * zoom)}
        height={Math.round(layout.height * zoom)}
        viewBox={`0 0 ${layout.width} ${layout.height}`}
        role="img"
        aria-label="Euclid Book I dependency directed acyclic graph"
        style={{ display: 'block' }}
      >
        <g>
          {layout.edges.map((edge) => {
            const toSelected = edge.to === highlight.selectedId;
            const fromSelected = edge.from === highlight.selectedId;
            const onAncestorChain =
              (highlight.ancestorIds.has(edge.from) || fromSelected) &&
              (highlight.ancestorIds.has(edge.to) || toSelected) &&
              (toSelected || highlight.ancestorIds.has(edge.to));
            const onDescendantChain =
              (fromSelected || highlight.descendantIds.has(edge.from)) &&
              highlight.descendantIds.has(edge.to);

            const matchesFilter =
              highlight.matchingIds.has(edge.from) || highlight.matchingIds.has(edge.to);

            const stroke = onAncestorChain
              ? '#b45309'
              : onDescendantChain
                ? '#047857'
                : '#cbd5e1';
            const strokeWidth = onAncestorChain || onDescendantChain ? 2.2 : 1.15;
            const opacity = onAncestorChain || onDescendantChain ? 0.92 : matchesFilter ? 0.65 : 0.18;

            const midY = (edge.y1 + edge.y2) / 2;
            const d = `M ${edge.x1} ${edge.y1 + 16} C ${edge.x1} ${midY}, ${edge.x2} ${midY}, ${edge.x2} ${edge.y2 - 16}`;

            return (
              <path
                key={`${edge.from}->${edge.to}`}
                d={d}
                fill="none"
                stroke={stroke}
                strokeWidth={strokeWidth}
                opacity={opacity}
              />
            );
          })}
        </g>

        <g>
          {layout.nodes.map((pos) => {
            const def = dag.getNode(pos.id).data;
            const isSelected = pos.id === highlight.selectedId;
            const isAncestor = highlight.ancestorIds.has(pos.id);
            const isDescendant = highlight.descendantIds.has(pos.id);
            const isMatch = highlight.matchingIds.has(pos.id);
            const isHighlighted = isSelected || isAncestor || isDescendant;

            const fill = isSelected
              ? '#1d4ed8'
              : isAncestor
                ? '#fef3c7'
                : isDescendant
                  ? '#d1fae5'
                  : '#ffffff';
            const stroke = isSelected
              ? '#1e3a8a'
              : isAncestor
                ? '#b45309'
                : isDescendant
                  ? '#047857'
                  : '#b4a588';
            const textColor = isSelected ? '#ffffff' : '#1a2430';
            const opacity = isMatch || isHighlighted ? 1 : 0.25;

            return (
              <g
                key={pos.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                style={{ cursor: 'pointer', opacity }}
                role="button"
                tabIndex={0}
                aria-label={`${def.id} ${def.title}`}
                aria-pressed={isSelected}
                onClick={() => onSelectNode(pos.id)}
                onMouseEnter={() => setHoveredId(pos.id)}
                onMouseLeave={() => setHoveredId(null)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectNode(pos.id);
                  }
                }}
              >
                <title>{`${def.id} — ${def.title}`}</title>
                <rect
                  x={-40}
                  y={-16}
                  width={80}
                  height={32}
                  rx={8}
                  fill={fill}
                  stroke={stroke}
                  strokeWidth={isSelected ? 2.6 : isHighlighted ? 2 : 1.25}
                />
                <circle
                  cx={-26}
                  cy={0}
                  r={4}
                  fill={isSelected ? '#ffffff' : getCategoryColor(def.category)}
                />
                <text
                  x={6}
                  y={4}
                  textAnchor="middle"
                  fontSize={12}
                  fontWeight={isSelected ? 700 : 600}
                  fontFamily="ui-monospace, Menlo, monospace"
                  fill={textColor}
                >
                  {pos.id}
                </text>
              </g>
            );
          })}
        </g>
      </svg>
    </div>
  );
}

/**
 * Props for {@link MasterTreeFooter} rendered inside `AppShell`'s `masterSubFooter`.
 */
export interface MasterTreeFooterProps {
  readonly totalCount: number;
  readonly highlight: DependencyHighlightState;
  readonly hasActiveFilter: boolean;
  readonly onResetFilters: () => void;
}

/**
 * Sticky sub-footer summarizing matching nodes and selected node dependency counts.
 */
export function MasterTreeFooter({
  totalCount,
  highlight,
  hasActiveFilter,
  onResetFilters,
}: MasterTreeFooterProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '0.5rem' }}>
      <span>
        Showing <strong>{highlight.orderedMatches.length}</strong> of {totalCount} ·{' '}
        <strong>{highlight.selectedId}</strong> ({highlight.ancestorIds.size} ancestors,{' '}
        {highlight.descendantIds.size} descendants)
      </span>
      {hasActiveFilter ? (
        <button type="button" className="dag-zoom-btn" onClick={onResetFilters}>
          Clear
        </button>
      ) : null}
    </div>
  );
}

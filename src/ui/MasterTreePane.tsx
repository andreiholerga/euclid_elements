import { type PointerEvent, type WheelEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  type DAG,
  type DagLayoutResult,
  type DependencyHighlightState,
  FULLSCREEN_TREE_LAYOUT_OPTIONS,
  type ProofDefinition,
  type ProofNodeCategory,
  type TreeCategoryFilter,
  buildBook1TreeLayout,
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
  readonly onOpenFullscreenTree?: () => void;
}

const CATEGORY_OPTIONS: readonly {
  readonly id: TreeCategoryFilter;
  readonly shortLabel: string;
  readonly fullLabel: string;
}[] = [
  { id: 'all', shortLabel: 'All', fullLabel: 'All' },
  { id: 'definition', shortLabel: 'Defs', fullLabel: 'Definitions' },
  { id: 'postulate', shortLabel: 'Post.', fullLabel: 'Postulates' },
  { id: 'common-notion', shortLabel: 'Notions', fullLabel: 'Common Notions' },
  { id: 'proposition', shortLabel: 'Props', fullLabel: 'Propositions' },
];

const CATEGORY_GROUP_META: readonly {
  readonly id: ProofNodeCategory;
  readonly heading: string;
}[] = [
  { id: 'definition', heading: 'Definitions' },
  { id: 'postulate', heading: 'Postulates' },
  { id: 'common-notion', heading: 'Common Notions' },
  { id: 'proposition', heading: 'Propositions' },
];

const DAG_NODE_HALF_W = 53;
const DAG_NODE_HALF_H = 22;
const DAG_VIEWBOX_PAD = 6;

const FS_NODE_HALF_W = 108;
const FS_NODE_HALF_H = 18;
const FS_MIN_SCALE = 0.35;
const FS_MAX_SCALE = 2.4;

/**
 * Extracts the concise human-readable title after an em-dash prefix
 * (e.g. "Proposition I.47 — Pythagorean Theorem" -> "Pythagorean Theorem").
 */
function getShortTitle(fullTitle: string): string {
  const dashIndex = fullTitle.indexOf(' — ');
  return dashIndex >= 0 ? fullTitle.slice(dashIndex + 3) : fullTitle;
}

/**
 * Truncates a label cleanly with an ellipsis when exceeding `maxChars`.
 */
function truncateLabel(text: string, maxChars: number): string {
  if (text.length <= maxChars) {
    return text;
  }
  return `${text.slice(0, Math.max(1, maxChars - 1)).trimEnd()}…`;
}

function getCategoryColor(category: ProofNodeCategory): string {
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

function getCategorySoftBg(category: ProofNodeCategory): string {
  switch (category) {
    case 'definition':
      return '#f3e8ff';
    case 'postulate':
      return '#fef3c7';
    case 'common-notion':
      return '#d1fae5';
    case 'proposition':
      return '#dbeafe';
  }
}

function clampScale(value: number): number {
  return Math.min(FS_MAX_SCALE, Math.max(FS_MIN_SCALE, value));
}

/**
 * Sticky sub-header controls for searching, switching Outline vs. Graph views,
 * launching the full-screen dependency tree, and filtering Book I entries by category.
 */
export function MasterTreeHeader({
  searchQuery,
  onSearchQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  viewMode,
  onViewModeChange,
  onOpenFullscreenTree,
}: MasterTreeHeaderProps) {
  return (
    <div className="tree-controls">
      <div className="tree-controls-row">
        <div className="tree-search-wrap">
          <svg
            className="tree-search-icon"
            viewBox="0 0 16 16"
            width="14"
            height="14"
            fill="none"
            aria-hidden="true"
          >
            <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.5" />
            <line
              x1="10.7"
              y1="10.7"
              x2="14"
              y2="14"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
          <input
            type="search"
            className="tree-search-input"
            placeholder="Search Book I..."
            aria-label="Search Book I entries"
            value={searchQuery}
            onChange={(e) => onSearchQueryChange(e.target.value)}
          />
          {searchQuery.length > 0 ? (
            <button
              type="button"
              className="tree-search-clear"
              aria-label="Clear search"
              onClick={() => onSearchQueryChange('')}
            >
              ×
            </button>
          ) : null}
        </div>

        <div className="view-toggle-group" role="group" aria-label="Navigator view mode">
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'list' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'list'}
            onClick={() => onViewModeChange('list')}
          >
            Outline
          </button>
          <button
            type="button"
            className={`view-toggle-btn${viewMode === 'dag' ? ' is-active' : ''}`}
            aria-pressed={viewMode === 'dag'}
            onClick={() => onViewModeChange('dag')}
          >
            Graph
          </button>
        </div>

        {onOpenFullscreenTree ? (
          <button
            type="button"
            className="tree-expand-btn"
            aria-label="Open full-screen dependency tree"
            title="Full-screen dependency tree (T)"
            onClick={onOpenFullscreenTree}
          >
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
              <path
                d="M10 2.5h3.5V6M6 13.5H2.5V10M13.5 2.5L9.5 6.5M2.5 13.5l4-4"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        ) : null}
      </div>

      <div className="category-pills" role="group" aria-label="Filter by category">
        {CATEGORY_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            className={`category-pill${categoryFilter === option.id ? ' is-active' : ''}`}
            aria-pressed={categoryFilter === option.id}
            aria-label={option.id === 'all' ? 'All Book I entries' : option.fullLabel}
            title={option.id === 'all' ? 'All Book I entries' : option.fullLabel}
            onClick={() => onCategoryFilterChange(option.id)}
          >
            {option.shortLabel}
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
  readonly onOpenFullscreenTree?: () => void;
}

/**
 * Interactive Master Navigator supporting a clean categorized Outline view and
 * a de-cluttered, responsive SVG DAG Dependency Graph.
 */
export function MasterTreePane({
  dag,
  layout,
  highlight,
  viewMode,
  onSelectNode,
  onResetFilters,
  onOpenFullscreenTree,
}: MasterTreePaneProps) {
  // Zoom multiplier relative to Fit-to-width (1 = 100% of pane width).
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const selectedItemRef = useRef<HTMLButtonElement | null>(null);
  const dagViewportRef = useRef<HTMLDivElement | null>(null);
  const dagSvgRef = useRef<SVGSVGElement | null>(null);

  const groupedMatches = useMemo(() => {
    const byCategory = new Map<ProofNodeCategory, ProofDefinition[]>();
    for (const meta of CATEGORY_GROUP_META) {
      byCategory.set(meta.id, []);
    }
    for (const entry of highlight.orderedMatches) {
      byCategory.get(entry.category)?.push(entry);
    }
    return CATEGORY_GROUP_META.map((meta) => ({
      ...meta,
      items: byCategory.get(meta.id) ?? [],
    })).filter((group) => group.items.length > 0);
  }, [highlight.orderedMatches]);

  const focusId = hoveredId && dag.hasNode(hoveredId) ? hoveredId : highlight.selectedId;
  const focusNode = dag.hasNode(focusId) ? dag.getNode(focusId).data : null;

  const focusDirectPrereqs = useMemo(
    () => (focusId && dag.hasNode(focusId) ? new Set(dag.getIncoming(focusId)) : new Set<string>()),
    [dag, focusId],
  );
  const focusDirectDependents = useMemo(
    () => (focusId && dag.hasNode(focusId) ? new Set(dag.getOutgoing(focusId)) : new Set<string>()),
    [dag, focusId],
  );

  // Separate background edges from sharp direct prerequisite/dependent edges for clean z-order.
  const { backgroundEdges, directEdges } = useMemo(() => {
    const bg: (typeof layout.edges)[number][] = [];
    const direct: { edge: (typeof layout.edges)[number]; kind: 'prereq' | 'dependent' }[] = [];
    for (const edge of layout.edges) {
      if (edge.to === focusId) {
        direct.push({ edge, kind: 'prereq' });
      } else if (edge.from === focusId) {
        direct.push({ edge, kind: 'dependent' });
      } else {
        bg.push(edge);
      }
    }
    return { backgroundEdges: bg, directEdges: direct };
  }, [layout.edges, focusId]);

  // Keep the selected outline item visible when navigating via keyboard or detail chips.
  useEffect(() => {
    if (viewMode !== 'list') {
      return;
    }
    const el = selectedItemRef.current;
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ block: 'nearest' });
    }
  }, [viewMode, highlight.selectedId]);

  // Center the selected node vertically in the DAG viewport when switching or selecting.
  useEffect(() => {
    if (viewMode !== 'dag') {
      return;
    }
    const viewport = dagViewportRef.current;
    const svg = dagSvgRef.current;
    const nodePos = layout.nodeMap[highlight.selectedId];
    if (!viewport || !svg || !nodePos || layout.width <= 0 || layout.height <= 0) {
      return;
    }
    const renderedWidth = svg.clientWidth || viewport.clientWidth;
    const renderedHeight = (renderedWidth / layout.width) * layout.height;
    const targetX = (nodePos.x / layout.width) * renderedWidth - viewport.clientWidth / 2;
    const targetY = (nodePos.y / layout.height) * renderedHeight - viewport.clientHeight / 2;
    if (typeof viewport.scrollTo === 'function') {
      viewport.scrollTo({
        left: Math.max(0, targetX),
        top: Math.max(0, targetY),
        behavior: 'smooth',
      });
    }
  }, [viewMode, highlight.selectedId, layout, zoomScale]);

  if (viewMode === 'list') {
    if (highlight.orderedMatches.length === 0) {
      return (
        <div className="tree-empty-state" role="status">
          <p className="tree-empty-text">
            No Book I entries match the current search or category filter.
          </p>
          <button type="button" className="tree-reset-btn" onClick={onResetFilters}>
            Reset filters
          </button>
        </div>
      );
    }

    return (
      <nav className="tree-list" aria-label="Book I Outline">
        {groupedMatches.map((group) => (
          <section
            key={group.id}
            className="tree-group"
            aria-labelledby={`tree-group-heading-${group.id}`}
          >
            <div className="tree-group-header" id={`tree-group-heading-${group.id}`}>
              <span
                className={`tree-group-dot is-${group.id}`}
                aria-hidden="true"
              />
              <span className="tree-group-title">{group.heading}</span>
              <span className="tree-group-count">{group.items.length}</span>
            </div>

            <div className="tree-group-items">
              {group.items.map((entry) => {
                const isSelected = entry.id === highlight.selectedId;
                const isDirectPrereq = highlight.directPrereqIds.has(entry.id);
                const isDirectDependent = highlight.directDependentIds.has(entry.id);
                const isIndirectAncestor = !isDirectPrereq && highlight.ancestorIds.has(entry.id);
                const isIndirectDescendant =
                  !isDirectDependent && highlight.descendantIds.has(entry.id);
                const shortTitle = getShortTitle(entry.title);

                const stateClass = isSelected
                  ? ' is-selected'
                  : isDirectPrereq
                    ? ' is-prereq'
                    : isDirectDependent
                      ? ' is-dependent'
                      : isIndirectAncestor
                        ? ' is-ancestor'
                        : isIndirectDescendant
                          ? ' is-descendant'
                          : '';

                const relationTag = isDirectPrereq
                  ? 'Prerequisite'
                  : isDirectDependent
                    ? 'Uses this'
                    : null;

                return (
                  <button
                    key={entry.id}
                    ref={isSelected ? selectedItemRef : null}
                    type="button"
                    className={`tree-list-item${stateClass}`}
                    aria-current={isSelected ? 'true' : undefined}
                    aria-label={`${entry.id}: ${shortTitle}${relationTag ? ` (${relationTag})` : ''}`}
                    title={entry.title}
                    onClick={() => onSelectNode(entry.id)}
                  >
                    <span className={`tree-id-pill is-${entry.category}`}>{entry.id}</span>
                    <span className="tree-list-item-title">{shortTitle}</span>
                    {relationTag ? (
                      <span
                        className={`tree-rel-tag ${isDirectPrereq ? 'is-prereq' : 'is-dependent'}`}
                      >
                        {relationTag}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </nav>
    );
  }

  // DAG Graph View
  const isFit = Math.abs(zoomScale - 1) < 0.01;

  const buildEdgePath = (edge: (typeof layout.edges)[number], isDirect: boolean): string => {
    const yStart = edge.y1 + DAG_NODE_HALF_H;
    const yEnd = edge.y2 - DAG_NODE_HALF_H - (isDirect ? 3 : 0);
    const span = Math.max(24, yEnd - yStart);
    const ctrlOffset = Math.min(span * 0.48, 120);
    return `M ${edge.x1} ${yStart} C ${edge.x1} ${yStart + ctrlOffset}, ${edge.x2} ${yEnd - ctrlOffset}, ${edge.x2} ${yEnd}`;
  };

  return (
    <div className="dag-view">
      <div className="dag-toolbar" role="toolbar" aria-label="Dependency graph controls">
        <div className="dag-zoom-controls">
          <button
            type="button"
            className="dag-zoom-btn"
            aria-label="Zoom out graph"
            disabled={zoomScale <= 0.75}
            onClick={() => setZoomScale((z) => Math.max(0.75, Number((z - 0.25).toFixed(2))))}
          >
            −
          </button>
          <button
            type="button"
            className={`dag-zoom-btn dag-fit-btn${isFit ? ' is-active' : ''}`}
            aria-label="Fit graph to pane width"
            onClick={() => setZoomScale(1)}
          >
            {isFit ? 'Fit' : `${Math.round(zoomScale * 100)}%`}
          </button>
          <button
            type="button"
            className="dag-zoom-btn"
            aria-label="Zoom in graph"
            disabled={zoomScale >= 2.25}
            onClick={() => setZoomScale((z) => Math.min(2.25, Number((z + 0.25).toFixed(2))))}
          >
            +
          </button>
        </div>

        {onOpenFullscreenTree ? (
          <button
            type="button"
            className="dag-fullscreen-btn"
            aria-label="Expand dependency tree to full screen"
            title="Expand dependency tree to full screen (T)"
            onClick={onOpenFullscreenTree}
          >
            ⤢ Full Screen
          </button>
        ) : (
          <div className="dag-legend" aria-label="Graph color legend">
            <span className="dag-legend-item">
              <span className="dag-legend-swatch is-selected" aria-hidden="true" />
              Selected
            </span>
            <span className="dag-legend-item">
              <span className="dag-legend-swatch is-prereq" aria-hidden="true" />
              Prereq
            </span>
            <span className="dag-legend-item">
              <span className="dag-legend-swatch is-dependent" aria-hidden="true" />
              Uses
            </span>
          </div>
        )}
      </div>

      {focusNode ? (
        <div className="dag-focus-strip" aria-live="polite">
          <span className={`tree-id-pill is-${focusNode.category}`}>{focusNode.id}</span>
          <span className="dag-focus-title">{getShortTitle(focusNode.title)}</span>
          <span className="dag-focus-meta">
            {focusDirectPrereqs.size} in · {focusDirectDependents.size} out
          </span>
        </div>
      ) : null}

      <div className="dag-viewport" ref={dagViewportRef}>
        <svg
          ref={dagSvgRef}
          className="dag-svg"
          viewBox={`${-DAG_VIEWBOX_PAD} ${-DAG_VIEWBOX_PAD} ${layout.width + DAG_VIEWBOX_PAD * 2} ${layout.height + DAG_VIEWBOX_PAD * 2}`}
          role="img"
          aria-label="Euclid Book I dependency directed acyclic graph"
          style={{
            width: `${Math.round(zoomScale * 100)}%`,
            height: 'auto',
            display: 'block',
          }}
        >
          <defs>
            <marker
              id="dag-arrow-prereq"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b45309" />
            </marker>
            <marker
              id="dag-arrow-dependent"
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="6"
              markerHeight="6"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#047857" />
            </marker>
          </defs>

          {/* Background lattice: kept whisper-faint to prevent visual spaghetti */}
          <g className="dag-edges-bg" aria-hidden="true">
            {backgroundEdges.map((edge) => (
              <path
                key={`${edge.from}->${edge.to}`}
                d={buildEdgePath(edge, false)}
                fill="none"
                stroke="#64748b"
                strokeWidth={1.1}
                opacity={0.08}
              />
            ))}
          </g>

          {/* Direct prerequisite and dependent edges rendered sharply on top */}
          <g className="dag-edges-focus" aria-hidden="true">
            {directEdges.map(({ edge, kind }) => {
              const stroke = kind === 'prereq' ? '#b45309' : '#047857';
              const marker =
                kind === 'prereq' ? 'url(#dag-arrow-prereq)' : 'url(#dag-arrow-dependent)';
              return (
                <path
                  key={`${edge.from}->${edge.to}`}
                  d={buildEdgePath(edge, true)}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={2.8}
                  strokeLinecap="round"
                  opacity={0.92}
                  markerEnd={marker}
                />
              );
            })}
          </g>

          {/* Interactive DAG nodes */}
          <g className="dag-nodes">
            {layout.nodes.map((pos) => {
              const def = dag.getNode(pos.id).data;
              const isSelected = pos.id === highlight.selectedId;
              const isHovered = pos.id === hoveredId;
              const isDirectPrereq = focusDirectPrereqs.has(pos.id);
              const isDirectDependent = focusDirectDependents.has(pos.id);
              const isMatch = highlight.matchingIds.has(pos.id);
              const isProminent = isSelected || isHovered || isDirectPrereq || isDirectDependent;

              const fill = isSelected
                ? '#1d4ed8'
                : isDirectPrereq
                  ? '#fef3c7'
                  : isDirectDependent
                    ? '#d1fae5'
                    : '#ffffff';
              const stroke = isSelected
                ? '#1e3a8a'
                : isHovered
                  ? '#1d4ed8'
                  : isDirectPrereq
                    ? '#b45309'
                    : isDirectDependent
                      ? '#047857'
                      : '#cbd5e1';
              const textColor = isSelected ? '#ffffff' : '#1a2430';
              const opacity = isProminent ? 1 : isMatch ? 0.68 : 0.2;
              const shortTitle = getShortTitle(def.title);

              return (
                <g
                  key={pos.id}
                  className={`dag-node${isSelected ? ' is-selected' : ''}`}
                  transform={`translate(${pos.x}, ${pos.y})`}
                  style={{ cursor: 'pointer', opacity }}
                  role="button"
                  tabIndex={0}
                  aria-label={`${def.id}: ${shortTitle}`}
                  aria-current={isSelected ? 'true' : undefined}
                  aria-pressed={isSelected}
                  onClick={() => onSelectNode(pos.id)}
                  onMouseEnter={() => setHoveredId(pos.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(pos.id)}
                  onBlur={() => setHoveredId(null)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectNode(pos.id);
                    }
                  }}
                >
                  <title>{`${def.id} — ${shortTitle}`}</title>
                  {isSelected ? (
                    <rect
                      x={-DAG_NODE_HALF_W - 4}
                      y={-DAG_NODE_HALF_H - 4}
                      width={(DAG_NODE_HALF_W + 4) * 2}
                      height={(DAG_NODE_HALF_H + 4) * 2}
                      rx={13}
                      fill="none"
                      stroke="#1d4ed8"
                      strokeWidth={2}
                      opacity={0.3}
                    />
                  ) : null}
                  <rect
                    x={-DAG_NODE_HALF_W}
                    y={-DAG_NODE_HALF_H}
                    width={DAG_NODE_HALF_W * 2}
                    height={DAG_NODE_HALF_H * 2}
                    rx={10}
                    fill={fill}
                    stroke={stroke}
                    strokeWidth={isSelected ? 2.6 : isProminent ? 2.1 : 1.3}
                  />
                  <circle
                    cx={-DAG_NODE_HALF_W + 12}
                    cy={0}
                    r={4.5}
                    fill={isSelected ? '#ffffff' : getCategoryColor(def.category)}
                  />
                  <text
                    x={7}
                    y={6.5}
                    textAnchor="middle"
                    fontSize={19}
                    fontWeight={isSelected ? 700 : 600}
                    fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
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
    </div>
  );
}

/**
 * Props for {@link FullScreenTreeModal}, a spacious, interactive full-viewport
 * Book I Dependency Tree explorer with drag-to-pan, zoom, fit, and floating inspector.
 */
export interface FullScreenTreeModalProps {
  readonly dag: DAG<ProofDefinition>;
  readonly highlight: DependencyHighlightState;
  readonly searchQuery: string;
  readonly onSearchQueryChange: (query: string) => void;
  readonly categoryFilter: TreeCategoryFilter;
  readonly onCategoryFilterChange: (category: TreeCategoryFilter) => void;
  readonly onSelectNode: (id: string) => void;
  readonly onOpenProof: (id: string) => void;
  readonly onClose: () => void;
}

interface TreeCamera {
  readonly scale: number;
  readonly tx: number;
  readonly ty: number;
  readonly isFitted: boolean;
}

/**
 * Full-screen interactive Book I Dependency Tree with spacious ID+title node cards,
 * whisper-faint background lattice, sharp direct prerequisite/dependent edges,
 * drag-to-pan, wheel/button zoom, and a floating entry inspector card.
 */
export function FullScreenTreeModal({
  dag,
  highlight,
  searchQuery,
  onSearchQueryChange,
  categoryFilter,
  onCategoryFilterChange,
  onSelectNode,
  onOpenProof,
  onClose,
}: FullScreenTreeModalProps) {
  const layout = useMemo(
    () => buildBook1TreeLayout(dag, FULLSCREEN_TREE_LAYOUT_OPTIONS),
    [dag],
  );

  const stageRef = useRef<HTMLDivElement | null>(null);
  const [stageSize, setStageSize] = useState<{ readonly width: number; readonly height: number }>({
    width: 1360,
    height: 820,
  });

  const computeFitCamera = useCallback(
    (width: number, height: number): TreeCamera => {
      const safeW = Math.max(320, width);
      const safeH = Math.max(240, height);
      const padX = 28;
      const padTop = 58;
      const padBottom = 20;
      const usableH = Math.max(180, safeH - padTop - padBottom);
      const fitScale = clampScale(
        Math.min((safeW - padX * 2) / layout.width, usableH / layout.height, 1.15),
      );
      return {
        scale: fitScale,
        tx: (safeW - layout.width * fitScale) / 2,
        ty: padTop + (usableH - layout.height * fitScale) / 2,
        isFitted: true,
      };
    },
    [layout.width, layout.height],
  );

  const [camera, setCamera] = useState<TreeCamera>(() => computeFitCamera(1360, 820));
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [isPanning, setIsPanning] = useState<boolean>(false);

  const dragRef = useRef<{
    readonly pointerId: number;
    readonly startX: number;
    readonly startY: number;
    readonly originTx: number;
    readonly originTy: number;
    moved: boolean;
  } | null>(null);
  const suppressNextNodeClickRef = useRef<boolean>(false);

  // Measure the live full-screen stage and keep Fit mode synchronized with viewport size.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) {
      return;
    }

    const updateSize = (width: number, height: number) => {
      if (width <= 0 || height <= 0) {
        return;
      }
      setStageSize({ width, height });
      setCamera((prev) => (prev.isFitted ? computeFitCamera(width, height) : prev));
    };

    updateSize(el.clientWidth, el.clientHeight);

    if (typeof ResizeObserver === 'undefined') {
      return;
    }
    const observer = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (rect) {
        updateSize(rect.width, rect.height);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [computeFitCamera]);

  // Support Escape to close the full-screen modal cleanly.
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return;
      }
      const target = event.target as HTMLElement | null;
      if (target?.tagName === 'INPUT') {
        target.blur();
        return;
      }
      event.preventDefault();
      onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const centerOnNode = useCallback(
    (nodeId: string, nextScale: number) => {
      const nodePos = layout.nodeMap[nodeId];
      const clamped = clampScale(nextScale);
      if (!nodePos) {
        setCamera(computeFitCamera(stageSize.width, stageSize.height));
        return;
      }
      // Shift center slightly left on wide screens so the floating bottom-right inspector never overlaps.
      const focusCenterX = stageSize.width >= 1024 ? stageSize.width * 0.44 : stageSize.width * 0.5;
      const focusCenterY = stageSize.height * 0.48;
      setCamera({
        scale: clamped,
        tx: focusCenterX - nodePos.x * clamped,
        ty: focusCenterY - nodePos.y * clamped,
        isFitted: false,
      });
    },
    [layout.nodeMap, stageSize.width, stageSize.height, computeFitCamera],
  );

  const zoomAtPoint = useCallback((factor: number, clientX: number, clientY: number) => {
    setCamera((prev) => {
      const nextScale = clampScale(Number((prev.scale * factor).toFixed(3)));
      if (Math.abs(nextScale - prev.scale) < 0.001) {
        return prev;
      }
      const worldX = (clientX - prev.tx) / prev.scale;
      const worldY = (clientY - prev.ty) / prev.scale;
      return {
        scale: nextScale,
        tx: clientX - worldX * nextScale,
        ty: clientY - worldY * nextScale,
        isFitted: false,
      };
    });
  }, []);

  const handleZoomByStep = (factor: number) => {
    zoomAtPoint(factor, stageSize.width / 2, stageSize.height / 2);
  };

  const handleFit = () => {
    setCamera(computeFitCamera(stageSize.width, stageSize.height));
  };

  const handleActualSize = () => {
    centerOnNode(highlight.selectedId, 1);
  };

  const handleWheel = (event: WheelEvent<HTMLDivElement>) => {
    const el = stageRef.current;
    if (!el) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('.fs-tree-inspector')) {
      return;
    }
    event.preventDefault();
    const rect = el.getBoundingClientRect();
    const factor = event.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAtPoint(factor, event.clientX - rect.left, event.clientY - rect.top);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target?.closest('.fs-tree-inspector, .fs-tree-legend, button, input')) {
      return;
    }
    dragRef.current = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      originTx: camera.tx,
      originTy: camera.ty,
      moved: false,
    };
    event.currentTarget.setPointerCapture?.(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (!drag.moved && Math.hypot(dx, dy) > 5) {
      drag.moved = true;
      setIsPanning(true);
    }
    if (drag.moved) {
      setCamera((prev) => ({
        ...prev,
        tx: drag.originTx + dx,
        ty: drag.originTy + dy,
        isFitted: false,
      }));
    }
  };

  const endPointerDrag = (event: PointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) {
      return;
    }
    if (drag.moved) {
      suppressNextNodeClickRef.current = true;
      window.setTimeout(() => {
        suppressNextNodeClickRef.current = false;
      }, 0);
    }
    dragRef.current = null;
    setIsPanning(false);
    if (event.currentTarget.hasPointerCapture?.(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
  };

  const focusId = hoveredId && dag.hasNode(hoveredId) ? hoveredId : highlight.selectedId;
  const selectedEntry = dag.hasNode(highlight.selectedId)
    ? dag.getNode(highlight.selectedId).data
    : null;

  const focusDirectPrereqs = useMemo(
    () => (focusId && dag.hasNode(focusId) ? new Set(dag.getIncoming(focusId)) : new Set<string>()),
    [dag, focusId],
  );
  const focusDirectDependents = useMemo(
    () => (focusId && dag.hasNode(focusId) ? new Set(dag.getOutgoing(focusId)) : new Set<string>()),
    [dag, focusId],
  );

  const selectedDirectPrereqs = useMemo(
    () =>
      selectedEntry ? dag.getIncoming(selectedEntry.id).map((id) => dag.getNode(id).data) : [],
    [dag, selectedEntry],
  );
  const selectedDirectDependents = useMemo(
    () =>
      selectedEntry ? dag.getOutgoing(selectedEntry.id).map((id) => dag.getNode(id).data) : [],
    [dag, selectedEntry],
  );

  const { backgroundEdges, directEdges } = useMemo(() => {
    const bg: (typeof layout.edges)[number][] = [];
    const direct: { edge: (typeof layout.edges)[number]; kind: 'prereq' | 'dependent' }[] = [];
    for (const edge of layout.edges) {
      if (edge.to === focusId) {
        direct.push({ edge, kind: 'prereq' });
      } else if (edge.from === focusId) {
        direct.push({ edge, kind: 'dependent' });
      } else {
        bg.push(edge);
      }
    }
    return { backgroundEdges: bg, directEdges: direct };
  }, [layout.edges, focusId]);

  const buildFsEdgePath = (edge: (typeof layout.edges)[number], isDirect: boolean): string => {
    const yStart = edge.y1 + FS_NODE_HALF_H;
    const yEnd = edge.y2 - FS_NODE_HALF_H - (isDirect ? 4 : 0);
    const span = Math.max(20, yEnd - yStart);
    const ctrlOffset = Math.min(span * 0.45, 96);
    return `M ${edge.x1} ${yStart} C ${edge.x1} ${yStart + ctrlOffset}, ${edge.x2} ${yEnd - ctrlOffset}, ${edge.x2} ${yEnd}`;
  };

  const handleInspectorJump = (targetId: string) => {
    onSelectNode(targetId);
    if (!camera.isFitted) {
      centerOnNode(targetId, camera.scale);
    }
  };

  const isActualSize = !camera.isFitted && Math.abs(camera.scale - 1) < 0.02;

  return (
    <div
      className="fs-tree-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Book I Dependency Tree"
    >
      <header className="fs-tree-header">
        <div className="fs-tree-header-left">
          <span className="fs-tree-title-mark" aria-hidden="true">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none">
              <circle cx="10" cy="4" r="2.2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="5" cy="15" r="2.2" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="15" cy="15" r="2.2" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M9 6L6 13M11 6l3 7"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <h2 className="fs-tree-title">Book I Dependency Tree</h2>
        </div>

        <div className="fs-tree-controls">
          <div className="fs-tree-search-wrap">
            <svg
              className="tree-search-icon"
              viewBox="0 0 16 16"
              width="14"
              height="14"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="7" cy="7" r="4.8" stroke="currentColor" strokeWidth="1.5" />
              <line
                x1="10.7"
                y1="10.7"
                x2="14"
                y2="14"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            <input
              type="search"
              className="fs-tree-search-input"
              placeholder="Search Book I..."
              aria-label="Search full-screen dependency tree"
              value={searchQuery}
              onChange={(e) => onSearchQueryChange(e.target.value)}
            />
            {searchQuery.length > 0 ? (
              <button
                type="button"
                className="tree-search-clear"
                aria-label="Clear search"
                onClick={() => onSearchQueryChange('')}
              >
                ×
              </button>
            ) : null}
          </div>

          <div className="fs-tree-categories" role="group" aria-label="Filter tree by category">
            {CATEGORY_OPTIONS.map((option) => (
              <button
                key={option.id}
                type="button"
                className={`category-pill${categoryFilter === option.id ? ' is-active' : ''}`}
                aria-pressed={categoryFilter === option.id}
                onClick={() => onCategoryFilterChange(option.id)}
              >
                {option.fullLabel}
              </button>
            ))}
          </div>
        </div>

        <div className="fs-tree-header-right">
          <div className="fs-tree-zoom-group" role="group" aria-label="Tree zoom controls">
            <button
              type="button"
              className="dag-zoom-btn"
              aria-label="Zoom out dependency tree"
              disabled={camera.scale <= FS_MIN_SCALE + 0.01}
              onClick={() => handleZoomByStep(1 / 1.25)}
            >
              −
            </button>
            <button
              type="button"
              className={`dag-zoom-btn${camera.isFitted ? ' is-active' : ''}`}
              aria-label="Fit entire tree to screen"
              onClick={handleFit}
            >
              Fit
            </button>
            <button
              type="button"
              className={`dag-zoom-btn${isActualSize ? ' is-active' : ''}`}
              aria-label="Zoom to 100% centered on selected entry"
              onClick={handleActualSize}
            >
              100%
            </button>
            <button
              type="button"
              className="dag-zoom-btn"
              aria-label="Zoom in dependency tree"
              disabled={camera.scale >= FS_MAX_SCALE - 0.01}
              onClick={() => handleZoomByStep(1.25)}
            >
              +
            </button>
            <span className="fs-zoom-readout" aria-live="polite">
              {Math.round(camera.scale * 100)}%
            </span>
          </div>

          <button type="button" className="fs-tree-close-btn" onClick={onClose}>
            ← Back to Proof <kbd>Esc</kbd>
          </button>
        </div>
      </header>

      <div
        ref={stageRef}
        className={`fs-tree-stage${isPanning ? ' is-panning' : ''}`}
        onWheel={handleWheel}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endPointerDrag}
        onPointerCancel={endPointerDrag}
      >
        <div className="fs-tree-legend" aria-label="Graph legend and interactions">
          <span className="dag-legend-item">
            <span className="dag-legend-swatch is-selected" aria-hidden="true" />
            Selected
          </span>
          <span className="dag-legend-item">
            <span className="dag-legend-swatch is-prereq" aria-hidden="true" />
            Prerequisite
          </span>
          <span className="dag-legend-item">
            <span className="dag-legend-swatch is-dependent" aria-hidden="true" />
            Uses this
          </span>
          <span className="fs-tree-legend-sep" aria-hidden="true">
            ·
          </span>
          <span className="fs-tree-legend-hint">Drag to pan · Scroll to zoom · Double-click to open</span>
        </div>

        <svg
          className="fs-tree-svg"
          width="100%"
          height="100%"
          role="img"
          aria-label="Full-screen Euclid Book I dependency tree"
        >
          <defs>
            <pattern id="fs-tree-dot-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <circle cx="12" cy="12" r="1" fill="#c8beab" opacity="0.55" />
            </pattern>
            <marker
              id="fs-arrow-prereq"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#b45309" />
            </marker>
            <marker
              id="fs-arrow-dependent"
              viewBox="0 0 10 10"
              refX="8.5"
              refY="5"
              markerWidth="6.5"
              markerHeight="6.5"
              orient="auto-start-reverse"
            >
              <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="#047857" />
            </marker>
          </defs>

          <rect x="0" y="0" width="100%" height="100%" fill="url(#fs-tree-dot-grid)" />

          <g transform={`translate(${camera.tx}, ${camera.ty}) scale(${camera.scale})`}>
            {/* Whisper-faint background lattice */}
            <g className="fs-edges-bg" aria-hidden="true">
              {backgroundEdges.map((edge) => (
                <path
                  key={`${edge.from}->${edge.to}`}
                  d={buildFsEdgePath(edge, false)}
                  fill="none"
                  stroke="#64748b"
                  strokeWidth={1}
                  opacity={0.06}
                />
              ))}
            </g>

            {/* Crisp direct prerequisite & dependent edges */}
            <g className="fs-edges-focus" aria-hidden="true">
              {directEdges.map(({ edge, kind }) => {
                const stroke = kind === 'prereq' ? '#b45309' : '#047857';
                const marker =
                  kind === 'prereq' ? 'url(#fs-arrow-prereq)' : 'url(#fs-arrow-dependent)';
                return (
                  <path
                    key={`${edge.from}->${edge.to}`}
                    d={buildFsEdgePath(edge, true)}
                    fill="none"
                    stroke={stroke}
                    strokeWidth={2.4}
                    strokeLinecap="round"
                    opacity={0.92}
                    markerEnd={marker}
                  />
                );
              })}
            </g>

            {/* Spacious ID + title node cards */}
            <g className="fs-nodes">
              {layout.nodes.map((pos) => {
                const def = dag.getNode(pos.id).data;
                const isSelected = pos.id === highlight.selectedId;
                const isHovered = pos.id === hoveredId;
                const isDirectPrereq = focusDirectPrereqs.has(pos.id);
                const isDirectDependent = focusDirectDependents.has(pos.id);
                const isIndirectAncestor = !isDirectPrereq && highlight.ancestorIds.has(pos.id);
                const isIndirectDescendant =
                  !isDirectDependent && highlight.descendantIds.has(pos.id);
                const isMatch = highlight.matchingIds.has(pos.id);
                const isProminent = isSelected || isHovered || isDirectPrereq || isDirectDependent;

                const fill = isSelected
                  ? '#1d4ed8'
                  : isDirectPrereq
                    ? '#fffbeb'
                    : isDirectDependent
                      ? '#ecfdf5'
                      : '#ffffff';
                const stroke = isSelected
                  ? '#1e3a8a'
                  : isHovered
                    ? '#1d4ed8'
                    : isDirectPrereq
                      ? '#b45309'
                      : isDirectDependent
                        ? '#047857'
                        : isIndirectAncestor
                          ? '#e6c89c'
                          : isIndirectDescendant
                            ? '#a3d5c3'
                            : '#d8d0c1';
                const idPillBg = isSelected
                  ? 'rgba(255, 255, 255, 0.2)'
                  : isDirectPrereq
                    ? '#fde68a'
                    : isDirectDependent
                      ? '#a7f3d0'
                      : getCategorySoftBg(def.category);
                const idTextColor = isSelected
                  ? '#ffffff'
                  : isDirectPrereq
                    ? '#92400e'
                    : isDirectDependent
                      ? '#065f46'
                      : getCategoryColor(def.category);
                const titleColor = isSelected ? '#ffffff' : '#1a2430';
                const opacity = isProminent
                  ? 1
                  : isMatch
                    ? isIndirectAncestor || isIndirectDescendant
                      ? 0.88
                      : 0.76
                    : 0.18;

                const shortTitle = getShortTitle(def.title);
                const displayTitle = truncateLabel(shortTitle, 19);

                return (
                  <g
                    key={pos.id}
                    className={`fs-tree-node${isSelected ? ' is-selected' : ''}`}
                    data-tree-node="true"
                    transform={`translate(${pos.x}, ${pos.y})`}
                    style={{ cursor: 'pointer', opacity }}
                    role="button"
                    tabIndex={0}
                    aria-label={`${def.id}: ${shortTitle}`}
                    aria-current={isSelected ? 'true' : undefined}
                    aria-pressed={isSelected}
                    onClick={() => {
                      if (suppressNextNodeClickRef.current) {
                        return;
                      }
                      onSelectNode(pos.id);
                    }}
                    onDoubleClick={() => onOpenProof(pos.id)}
                    onMouseEnter={() => setHoveredId(pos.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(pos.id)}
                    onBlur={() => setHoveredId(null)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectNode(pos.id);
                      }
                    }}
                  >
                    <title>{`${def.id} — ${shortTitle} (double-click to open proof)`}</title>
                    {isSelected ? (
                      <rect
                        x={-FS_NODE_HALF_W - 4}
                        y={-FS_NODE_HALF_H - 4}
                        width={(FS_NODE_HALF_W + 4) * 2}
                        height={(FS_NODE_HALF_H + 4) * 2}
                        rx={12}
                        fill="none"
                        stroke="#1d4ed8"
                        strokeWidth={2.5}
                        opacity={0.28}
                      />
                    ) : null}
                    <rect
                      x={-FS_NODE_HALF_W}
                      y={-FS_NODE_HALF_H}
                      width={FS_NODE_HALF_W * 2}
                      height={FS_NODE_HALF_H * 2}
                      rx={9}
                      fill={fill}
                      stroke={stroke}
                      strokeWidth={isSelected ? 2.2 : isProminent ? 1.8 : 1.1}
                    />
                    <rect
                      x={-FS_NODE_HALF_W + 6}
                      y={-11}
                      width={52}
                      height={22}
                      rx={5.5}
                      fill={idPillBg}
                    />
                    <text
                      x={-FS_NODE_HALF_W + 32}
                      y={4}
                      textAnchor="middle"
                      fontSize={12}
                      fontWeight={700}
                      fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
                      fill={idTextColor}
                    >
                      {def.id}
                    </text>
                    <text
                      x={-FS_NODE_HALF_W + 65}
                      y={4.5}
                      textAnchor="start"
                      fontSize={12.5}
                      fontWeight={isSelected ? 600 : 500}
                      fontFamily="Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif"
                      fill={titleColor}
                    >
                      {displayTitle}
                    </text>
                  </g>
                );
              })}
            </g>
          </g>
        </svg>

        {selectedEntry ? (
          <aside className="fs-tree-inspector" aria-label="Selected entry details">
            <div className="fs-inspector-top">
              <span className={`badge badge-${selectedEntry.category}`}>
                {selectedEntry.category}
              </span>
              <span className={`tree-id-pill is-${selectedEntry.category}`}>
                {selectedEntry.id}
              </span>
            </div>

            <h3 className="fs-inspector-title">{getShortTitle(selectedEntry.title)}</h3>
            <p className="fs-inspector-statement">{selectedEntry.statement}</p>

            {selectedDirectPrereqs.length > 0 ? (
              <div className="fs-inspector-section">
                <span className="fs-inspector-label">
                  Prerequisites ({selectedDirectPrereqs.length})
                </span>
                <div className="fs-inspector-chips">
                  {selectedDirectPrereqs.map((prereq) => (
                    <button
                      key={prereq.id}
                      type="button"
                      className="fs-inspector-chip is-prereq"
                      title={prereq.title}
                      onClick={() => handleInspectorJump(prereq.id)}
                    >
                      {prereq.id}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {selectedDirectDependents.length > 0 ? (
              <div className="fs-inspector-section">
                <span className="fs-inspector-label">
                  Used by ({selectedDirectDependents.length})
                </span>
                <div className="fs-inspector-chips">
                  {selectedDirectDependents.map((dep) => (
                    <button
                      key={dep.id}
                      type="button"
                      className="fs-inspector-chip is-dependent"
                      title={dep.title}
                      onClick={() => handleInspectorJump(dep.id)}
                    >
                      {dep.id}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="fs-inspector-actions">
              <button
                type="button"
                className="fs-inspector-open-btn"
                onClick={() => onOpenProof(selectedEntry.id)}
              >
                Open Proof →
              </button>
            </div>
          </aside>
        ) : null}
      </div>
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
 * Sticky sub-footer summarizing matching entries and selected entry direct dependency counts.
 */
export function MasterTreeFooter({
  totalCount,
  highlight,
  hasActiveFilter,
  onResetFilters,
}: MasterTreeFooterProps) {
  const matchCount = highlight.orderedMatches.length;
  const prereqCount = highlight.directPrereqIds.size;
  const dependentCount = highlight.directDependentIds.size;

  return (
    <div className="tree-footer">
      <span className="tree-footer-summary">
        <strong className="tree-footer-count">
          {hasActiveFilter ? `${matchCount} / ${totalCount}` : `${totalCount} entries`}
        </strong>
        <span className="tree-footer-sep" aria-hidden="true">
          ·
        </span>
        <span className="tree-footer-focus">
          {highlight.selectedId}: {prereqCount} prereq{prereqCount === 1 ? '' : 's'}, {dependentCount}{' '}
          use{dependentCount === 1 ? '' : 's'}
        </span>
      </span>
      {hasActiveFilter ? (
        <button type="button" className="tree-footer-clear" onClick={onResetFilters}>
          Reset
        </button>
      ) : null}
    </div>
  );
}

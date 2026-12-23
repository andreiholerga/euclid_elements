import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BOOK1_CATALOG,
  type ProofExecutionResult,
  type TreeCategoryFilter,
  type Vec2,
  buildBook1DAG,
  buildBook1TreeLayout,
  computeDependencyHighlight,
  evaluateInteractiveProof,
  executeProof,
  extractDraggablePoints,
  getAppMetadata,
  stepCatalogNode,
  stepProofTraceIndex,
  updatePointOverride,
} from '../services/index.ts';
import { AlgorithmStepList } from './AlgorithmStepList.tsx';
import { AppShell } from './AppShell.tsx';
import { DetailProofCanvas } from './DetailProofCanvas.tsx';
import {
  FullScreenTreeModal,
  MasterTreeFooter,
  MasterTreeHeader,
  MasterTreePane,
  type MasterTreeViewMode,
} from './MasterTreePane.tsx';

const KEYBOARD_SHORTCUTS: readonly {
  readonly keys: readonly string[];
  readonly separator?: string;
  readonly description: string;
}[] = [
  { keys: ['←', '→'], separator: '/', description: 'Step backward or forward' },
  { keys: ['Space'], description: 'Play or pause construction' },
  { keys: ['Home', 'End'], separator: '/', description: 'Jump to first or last step' },
  { keys: ['[', ']'], separator: '/', description: 'Previous or next Book I entry' },
  { keys: ['T'], description: 'Toggle full-screen dependency tree' },
  { keys: ['/'], description: 'Focus Book I search' },
  { keys: ['R'], description: 'Reset dragged vertices' },
  { keys: ['?'], description: 'Toggle keyboard shortcuts' },
];

/**
 * Extracts the concise human title after an em-dash prefix when present
 * (e.g. "Proposition I.47 — Pythagorean Theorem" -> "Pythagorean Theorem").
 */
function getDisplayTitle(fullTitle: string): string {
  const dashIndex = fullTitle.indexOf(' — ');
  return dashIndex >= 0 ? fullTitle.slice(dashIndex + 3) : fullTitle;
}

/**
 * Formats a proof category slug into a clean eyebrow label.
 */
function formatCategoryLabel(category: string): string {
  return category.replace('-', ' ');
}

/**
 * Layer 3 — Root Presentation Component coordinating the Master/Detail Book I explorer.
 */
export function App() {
  const metadata = useMemo(() => getAppMetadata(), []);
  const dag = useMemo(() => buildBook1DAG(), []);
  const layout = useMemo(() => buildBook1TreeLayout(dag), [dag]);

  const [selectedId, setSelectedId] = useState<string>('I.47');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<TreeCategoryFilter>('all');
  const [viewMode, setViewMode] = useState<MasterTreeViewMode>('list');
  const [isTreeFullscreen, setIsTreeFullscreen] = useState<boolean>(false);
  const [showShortcuts, setShowShortcuts] = useState<boolean>(false);

  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [pointOverrides, setPointOverrides] = useState<Readonly<Record<string, Vec2>>>({});
  const [lastValidState, setLastValidState] = useState<{
    readonly proofId: string;
    readonly execution: ProofExecutionResult;
  } | null>(null);

  const shortcutsWrapRef = useRef<HTMLDivElement | null>(null);

  const highlight = useMemo(
    () => computeDependencyHighlight(dag, selectedId, searchQuery, categoryFilter),
    [dag, selectedId, searchQuery, categoryFilter],
  );

  const selectedEntry = useMemo(
    () => dag.getNode(highlight.selectedId).data,
    [dag, highlight.selectedId],
  );

  const baselineExecution = useMemo(() => executeProof(selectedEntry), [selectedEntry]);
  const priorValidExecution =
    lastValidState?.proofId === selectedEntry.id ? lastValidState.execution : baselineExecution;

  const evaluation = useMemo(
    () => evaluateInteractiveProof(selectedEntry, pointOverrides, priorValidExecution),
    [selectedEntry, pointOverrides, priorValidExecution],
  );
  const execution = evaluation.execution;
  const totalSteps = execution.steps.length;

  const draggablePoints = useMemo(
    () =>
      extractDraggablePoints(
        selectedEntry,
        evaluation.ok ? evaluation.appliedOverrides : pointOverrides,
      ),
    [selectedEntry, evaluation.ok, evaluation.appliedOverrides, pointOverrides],
  );

  useEffect(() => {
    if (evaluation.ok && evaluation.execution.ok) {
      setLastValidState({ proofId: selectedEntry.id, execution: evaluation.execution });
    }
  }, [selectedEntry.id, evaluation.ok, evaluation.execution]);

  useEffect(() => {
    setActiveStepIndex(selectedEntry.steps.length > 0 ? selectedEntry.steps.length - 1 : -1);
    setIsPlaying(false);
    setPointOverrides({});
  }, [selectedEntry.id, selectedEntry.steps.length]);

  useEffect(() => {
    if (!showShortcuts) {
      return;
    }
    const handlePointerDown = (event: MouseEvent) => {
      if (
        shortcutsWrapRef.current &&
        !shortcutsWrapRef.current.contains(event.target as Node)
      ) {
        setShowShortcuts(false);
      }
    };
    window.addEventListener('mousedown', handlePointerDown);
    return () => window.removeEventListener('mousedown', handlePointerDown);
  }, [showShortcuts]);

  const handleVertexChange = (pointId: string, nextCoords: Vec2) => {
    setIsPlaying(false);
    setPointOverrides((prev) => updatePointOverride(prev, pointId, nextCoords));
  };

  const handleRevertLastValid = () => {
    if (!priorValidExecution.ok) {
      setPointOverrides({});
      return;
    }
    const restored: Record<string, Vec2> = {};
    for (const spec of extractDraggablePoints(selectedEntry)) {
      const validPt = priorValidExecution.finalScene.points[spec.pointId];
      if (validPt) {
        restored[spec.pointId] = validPt.coords;
      }
    }
    setPointOverrides(restored);
  };

  const handleResetVertices = () => {
    setPointOverrides({});
  };

  useEffect(() => {
    if (!isPlaying || totalSteps === 0) {
      return;
    }
    if (activeStepIndex >= totalSteps - 1) {
      setIsPlaying(false);
      return;
    }
    const timer = window.setInterval(() => {
      setActiveStepIndex((prev) => {
        if (prev >= totalSteps - 1) {
          setIsPlaying(false);
          return prev;
        }
        return prev + 1;
      });
    }, Math.max(240, 1150 / playbackSpeed));
    return () => window.clearInterval(timer);
  }, [isPlaying, activeStepIndex, totalSteps, playbackSpeed]);

  const handleTogglePlay = useCallback(() => {
    if (totalSteps === 0) {
      return;
    }
    if (!isPlaying && activeStepIndex >= totalSteps - 1) {
      setActiveStepIndex(0);
    }
    setIsPlaying((playing) => !playing);
  }, [totalSteps, isPlaying, activeStepIndex]);

  const orderedCatalogIds = useMemo(() => BOOK1_CATALOG.map((item) => item.id), []);

  const handleSelectCatalogStep = useCallback(
    (direction: -1 | 1) => {
      setSelectedId((curr) => stepCatalogNode(orderedCatalogIds, curr, direction));
    },
    [orderedCatalogIds],
  );

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) {
        return;
      }
      const target = event.target as HTMLElement | null;
      const tagName = target?.tagName ?? '';
      if (
        tagName === 'INPUT' ||
        tagName === 'TEXTAREA' ||
        tagName === 'SELECT' ||
        target?.isContentEditable
      ) {
        if (event.key === 'Escape') {
          target?.blur();
        }
        return;
      }

      if (event.key === 'Escape' && isTreeFullscreen) {
        event.preventDefault();
        setIsTreeFullscreen(false);
        return;
      }

      if (event.key === 'Escape' && showShortcuts) {
        event.preventDefault();
        setShowShortcuts(false);
        return;
      }

      if (event.key === 't' || event.key === 'T') {
        event.preventDefault();
        setShowShortcuts(false);
        setIsTreeFullscreen((open) => !open);
        return;
      }

      if (event.key === '?' && !isTreeFullscreen) {
        event.preventDefault();
        setShowShortcuts((open) => !open);
        return;
      }

      if (target?.dataset.draggableVertex === 'true' && event.key.startsWith('Arrow')) {
        return;
      }

      if (event.key === '/') {
        event.preventDefault();
        const selector = isTreeFullscreen ? '.fs-tree-search-input' : '.tree-search-input';
        const searchEl = document.querySelector<HTMLInputElement>(selector);
        searchEl?.focus();
        searchEl?.select();
        return;
      }

      if (event.key === '[') {
        event.preventDefault();
        handleSelectCatalogStep(-1);
        return;
      }

      if (event.key === ']') {
        event.preventDefault();
        handleSelectCatalogStep(1);
        return;
      }

      if (isTreeFullscreen) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'l') {
        event.preventDefault();
        setIsPlaying(false);
        setActiveStepIndex((prev) => stepProofTraceIndex(prev, totalSteps, 'next'));
        return;
      }

      if (event.key === 'ArrowLeft' || event.key === 'h') {
        event.preventDefault();
        setIsPlaying(false);
        setActiveStepIndex((prev) => stepProofTraceIndex(prev, totalSteps, 'prev'));
        return;
      }

      if (event.key === 'Home') {
        event.preventDefault();
        setIsPlaying(false);
        setActiveStepIndex(stepProofTraceIndex(activeStepIndex, totalSteps, 'start'));
        return;
      }

      if (event.key === 'End') {
        event.preventDefault();
        setIsPlaying(false);
        setActiveStepIndex(stepProofTraceIndex(activeStepIndex, totalSteps, 'end'));
        return;
      }

      if (
        event.key === 'k' ||
        (event.key === ' ' && tagName !== 'BUTTON' && target?.getAttribute('role') !== 'button')
      ) {
        event.preventDefault();
        handleTogglePlay();
        return;
      }

      if ((event.key === 'r' || event.key === 'R') && evaluation.hasCustomOverrides) {
        event.preventDefault();
        setPointOverrides({});
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    totalSteps,
    activeStepIndex,
    handleTogglePlay,
    handleSelectCatalogStep,
    evaluation.hasCustomOverrides,
    showShortcuts,
    isTreeFullscreen,
  ]);

  const handleOpenFullscreenTree = useCallback(() => {
    setShowShortcuts(false);
    setIsTreeFullscreen(true);
  }, []);

  const handleCloseFullscreenTree = useCallback(() => {
    setIsTreeFullscreen(false);
  }, []);

  const handleOpenProofFromTree = useCallback((nodeId: string) => {
    setSelectedId(nodeId);
    setIsTreeFullscreen(false);
  }, []);

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setActiveStepIndex(-1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
  };

  const displayTitle = getDisplayTitle(selectedEntry.title);

  return (
    <>
      <AppShell
        headerTitle={metadata.name}
        headerSubtitle="Book I · Interactive Proof Workbench"
        headerActions={
          <>
            <button
              type="button"
              className="header-tree-btn"
              aria-expanded={isTreeFullscreen}
              title="Open full-screen dependency tree (T)"
              onClick={handleOpenFullscreenTree}
            >
              <svg viewBox="0 0 16 16" width="14" height="14" fill="none" aria-hidden="true">
                <circle cx="8" cy="3" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="3.8" cy="12.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                <circle cx="12.2" cy="12.5" r="1.8" stroke="currentColor" strokeWidth="1.4" />
                <path
                  d="M7.2 4.7L4.6 10.8M8.8 4.7l2.6 6.1"
                  stroke="currentColor"
                  strokeWidth="1.3"
                  strokeLinecap="round"
                />
              </svg>
              <span>Dependency Tree</span>
            </button>
            <div className="shortcuts-popover-wrap" ref={shortcutsWrapRef}>
              <button
                type="button"
                className={`shortcuts-trigger-btn${showShortcuts ? ' is-open' : ''}`}
                aria-expanded={showShortcuts}
                aria-haspopup="dialog"
                aria-controls="shortcuts-popover"
                title="Keyboard shortcuts (?)"
                onClick={() => setShowShortcuts((open) => !open)}
              >
                <span className="shortcuts-trigger-glyph" aria-hidden="true">
                  ?
                </span>
                <span>Shortcuts</span>
              </button>

              {showShortcuts ? (
                <div
                  id="shortcuts-popover"
                  className="shortcuts-popover"
                  role="dialog"
                  aria-label="Keyboard shortcuts"
                >
                  <div className="shortcuts-popover-header">
                    <span className="shortcuts-popover-title">Keyboard Shortcuts</span>
                    <button
                      type="button"
                      className="shortcuts-close-btn"
                      aria-label="Close keyboard shortcuts"
                      onClick={() => setShowShortcuts(false)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="shortcuts-grid">
                    {KEYBOARD_SHORTCUTS.map((item) => (
                      <div key={item.description} className="shortcut-row">
                        <span className="shortcut-desc">{item.description}</span>
                        <span className="shortcut-keys">
                          {item.keys.map((keyLabel, idx) => (
                            <span key={keyLabel} className="shortcut-key-group">
                              {idx > 0 && item.separator ? (
                                <span className="shortcut-key-sep">{item.separator}</span>
                              ) : null}
                              <kbd>{keyLabel}</kbd>
                            </span>
                          ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
            <span className="header-version">v{metadata.version}</span>
          </>
        }
        masterSubHeader={
          <MasterTreeHeader
            searchQuery={searchQuery}
            onSearchQueryChange={setSearchQuery}
            categoryFilter={categoryFilter}
            onCategoryFilterChange={setCategoryFilter}
            viewMode={viewMode}
            onViewModeChange={setViewMode}
            onOpenFullscreenTree={handleOpenFullscreenTree}
          />
        }
        masterContent={
          <MasterTreePane
            dag={dag}
            layout={layout}
            highlight={highlight}
            viewMode={viewMode}
            onSelectNode={setSelectedId}
            onResetFilters={handleResetFilters}
            onOpenFullscreenTree={handleOpenFullscreenTree}
          />
        }
      masterSubFooter={
        <MasterTreeFooter
          totalCount={BOOK1_CATALOG.length}
          highlight={highlight}
          hasActiveFilter={searchQuery.trim().length > 0 || categoryFilter !== 'all'}
          onResetFilters={handleResetFilters}
        />
      }
      detailContent={
        <article className="detail-workspace">
          <header className="detail-header">
            <div className="detail-eyebrow">
              <span className={`badge badge-${selectedEntry.category}`}>
                {formatCategoryLabel(selectedEntry.category)}
              </span>
              <span className="detail-id-code">{selectedEntry.id}</span>
            </div>

            <div className="detail-title-row">
              <h2 className="detail-heading">{displayTitle}</h2>
              <div className="catalog-nav-group" role="group" aria-label="Browse Book I sequentially">
                <button
                  type="button"
                  className="catalog-nav-btn"
                  title="Previous entry ([)"
                  onClick={() => handleSelectCatalogStep(-1)}
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  className="catalog-nav-btn"
                  title="Next entry (])"
                  onClick={() => handleSelectCatalogStep(1)}
                >
                  Next →
                </button>
              </div>
            </div>

            <p className="detail-statement">{selectedEntry.statement}</p>

            {selectedEntry.prerequisites.length > 0 ? (
              <div className="prereq-row" aria-label="Direct prerequisites">
                <span className="prereq-label">Builds on</span>
                <div className="prereq-list">
                  {selectedEntry.prerequisites.map((prereqId) => {
                    const prereqTitle = dag.hasNode(prereqId)
                      ? dag.getNode(prereqId).data.title
                      : prereqId;
                    return (
                      <button
                        key={prereqId}
                        type="button"
                        className="prereq-chip"
                        title={prereqTitle}
                        onClick={() => setSelectedId(prereqId)}
                      >
                        {prereqId}
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : null}
          </header>

          <div className="proof-workspace-grid">
            <DetailProofCanvas
              proof={selectedEntry}
              execution={execution}
              activeStepIndex={activeStepIndex}
              isPlaying={isPlaying}
              playbackSpeed={playbackSpeed}
              draggablePoints={draggablePoints}
              hasCustomOverrides={evaluation.hasCustomOverrides}
              validationErrors={evaluation.validationErrors}
              onStepIndexChange={(idx) => {
                setIsPlaying(false);
                setActiveStepIndex(idx);
              }}
              onTogglePlay={handleTogglePlay}
              onResetPlayback={handleResetPlayback}
              onSpeedChange={setPlaybackSpeed}
              onVertexChange={handleVertexChange}
              onRevertLastValid={handleRevertLastValid}
              onResetVertices={handleResetVertices}
            />
            <AlgorithmStepList
              proof={selectedEntry}
              execution={execution}
              activeStepIndex={activeStepIndex}
              onSelectStep={(idx) => {
                setIsPlaying(false);
                setActiveStepIndex(idx);
              }}
              onJumpToNode={(nodeId) => setSelectedId(nodeId)}
            />
          </div>
        </article>
      }
        footerLeft={<span>Euclid&apos;s Elements — Book I</span>}
        footerRight={
          <span>
            {dag.nodeCount()} entries · {dag.edgeCount()} dependencies
          </span>
        }
      />

      {isTreeFullscreen ? (
        <FullScreenTreeModal
          dag={dag}
          highlight={highlight}
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          onSelectNode={setSelectedId}
          onOpenProof={handleOpenProofFromTree}
          onClose={handleCloseFullscreenTree}
        />
      ) : null}
    </>
  );
}

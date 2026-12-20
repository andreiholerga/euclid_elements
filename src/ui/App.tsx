import { useCallback, useEffect, useMemo, useState } from 'react';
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
  MasterTreeFooter,
  MasterTreeHeader,
  MasterTreePane,
  type MasterTreeViewMode,
} from './MasterTreePane.tsx';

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
  const [viewMode, setViewMode] = useState<MasterTreeViewMode>('dag');

  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [pointOverrides, setPointOverrides] = useState<Readonly<Record<string, Vec2>>>({});
  const [lastValidState, setLastValidState] = useState<{
    readonly proofId: string;
    readonly execution: ProofExecutionResult;
  } | null>(null);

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

      if (target?.dataset.draggableVertex === 'true' && event.key.startsWith('Arrow')) {
        return;
      }

      if (event.key === '/') {
        event.preventDefault();
        const searchEl = document.querySelector<HTMLInputElement>('.tree-search-input');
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

      if (event.key === 'k' || (event.key === ' ' && tagName !== 'BUTTON' && target?.getAttribute('role') !== 'button')) {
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
  }, [totalSteps, activeStepIndex, handleTogglePlay, handleSelectCatalogStep, evaluation.hasCustomOverrides]);

  const handleResetPlayback = () => {
    setIsPlaying(false);
    setActiveStepIndex(-1);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setCategoryFilter('all');
  };

  return (
    <AppShell
      headerTitle={metadata.name}
      headerSubtitle="Book I Interactive Dependency & Proof Explorer"
      headerActions={<span>v{metadata.version}</span>}
      masterSubHeader={
        <MasterTreeHeader
          searchQuery={searchQuery}
          onSearchQueryChange={setSearchQuery}
          categoryFilter={categoryFilter}
          onCategoryFilterChange={setCategoryFilter}
          viewMode={viewMode}
          onViewModeChange={setViewMode}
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
        <article className="detail-card">
          <div className="detail-header-row">
            <span className={`badge badge-${selectedEntry.category}`}>{selectedEntry.category}</span>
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
          <h2 className="detail-heading">{selectedEntry.title}</h2>
          <blockquote className="detail-statement">{selectedEntry.statement}</blockquote>

          {selectedEntry.prerequisites.length > 0 ? (
            <div className="prereq-row">
              <strong style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)' }}>
                Direct prerequisites:
              </strong>
              {selectedEntry.prerequisites.map((prereqId) => (
                <button
                  key={prereqId}
                  type="button"
                  className="prereq-chip"
                  onClick={() => setSelectedId(prereqId)}
                >
                  {prereqId}
                </button>
              ))}
            </div>
          ) : null}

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
      footerLeft={
        <div className="shortcut-legend" aria-label="Keyboard shortcuts">
          <span>Euclid&apos;s Elements — Book I</span>
          <span className="shortcut-pill">
            <kbd>←</kbd>/<kbd>→</kbd> Step
          </span>
          <span className="shortcut-pill">
            <kbd>Space</kbd> Play
          </span>
          <span className="shortcut-pill">
            <kbd>[</kbd>/<kbd>]</kbd> Proposition
          </span>
          <span className="shortcut-pill">
            <kbd>/</kbd> Search
          </span>
        </div>
      }
      footerRight={<span>{dag.nodeCount()} Nodes · {dag.edgeCount()} Dependency Edges</span>}
    />
  );
}

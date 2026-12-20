import { useEffect, useMemo, useState } from 'react';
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

  const handleTogglePlay = () => {
    if (totalSteps === 0) {
      return;
    }
    if (!isPlaying && activeStepIndex >= totalSteps - 1) {
      setActiveStepIndex(0);
    }
    setIsPlaying((playing) => !playing);
  };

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
          <span className={`badge badge-${selectedEntry.category}`}>{selectedEntry.category}</span>
          <h2 className="detail-heading">{selectedEntry.title}</h2>
          <p className="detail-statement">{selectedEntry.statement}</p>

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
      footerLeft={<span>Euclid&apos;s Elements — Book I Foundations through Proposition I.48</span>}
      footerRight={<span>{dag.nodeCount()} Nodes · {dag.edgeCount()} Dependency Edges</span>}
    />
  );
}

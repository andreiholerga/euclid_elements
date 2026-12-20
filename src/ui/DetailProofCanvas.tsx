import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type DraggablePointSpec,
  type GeometricSceneState,
  type ProofDefinition,
  type ProofExecutionResult,
  type Vec2,
  type ViewportTransform,
  canvasToWorld,
  computeSceneBounds,
  createViewportTransform,
  worldToCanvas,
} from '../services/index.ts';

/**
 * Props for {@link DetailProofCanvas}.
 */
export interface DetailProofCanvasProps {
  readonly proof: ProofDefinition;
  readonly execution: ProofExecutionResult;
  readonly activeStepIndex: number;
  readonly isPlaying: boolean;
  readonly playbackSpeed: number;
  readonly draggablePoints: readonly DraggablePointSpec[];
  readonly hasCustomOverrides: boolean;
  readonly validationErrors: readonly string[];
  readonly onStepIndexChange: (index: number) => void;
  readonly onTogglePlay: () => void;
  readonly onResetPlayback: () => void;
  readonly onSpeedChange: (speed: number) => void;
  readonly onVertexChange: (pointId: string, coords: Vec2) => void;
  readonly onRevertLastValid: () => void;
  readonly onResetVertices: () => void;
}

const SVG_WIDTH = 680;
const SVG_HEIGHT = 430;
const SPEED_OPTIONS = [0.5, 1, 2, 4] as const;

function buildCompassArcPath(
  cx: number,
  cy: number,
  r: number,
  startAngle: number,
  sweepFraction: number,
): string {
  const clamped = Math.max(0.001, Math.min(0.9999, sweepFraction));
  const endAngle = startAngle + clamped * Math.PI * 2;
  const x1 = cx + r * Math.cos(startAngle);
  const y1 = cy + r * Math.sin(startAngle);
  const x2 = cx + r * Math.cos(endAngle);
  const y2 = cy + r * Math.sin(endAngle);
  const largeArc = clamped > 0.5 ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2}`;
}

/**
 * Layer 3 — Interactive Euclidean Proof Canvas with smooth animated compass-arc
 * and straightedge sweeps plus Play/Pause/Step/Speed playback controls.
 */
export function DetailProofCanvas({
  proof,
  execution,
  activeStepIndex,
  isPlaying,
  playbackSpeed,
  draggablePoints,
  hasCustomOverrides,
  validationErrors,
  onStepIndexChange,
  onTogglePlay,
  onResetPlayback,
  onSpeedChange,
  onVertexChange,
  onRevertLastValid,
  onResetVertices,
}: DetailProofCanvasProps) {
  const [animProgress, setAnimProgress] = useState<number>(1);
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);
  const [draggingPointId, setDraggingPointId] = useState<string | null>(null);
  const [lockedViewport, setLockedViewport] = useState<ViewportTransform | null>(null);
  const [coordDrafts, setCoordDrafts] = useState<Record<string, string>>({});
  const svgRef = useRef<SVGSVGElement | null>(null);

  const totalSteps = execution.steps.length;
  const clampedStepIndex =
    totalSteps === 0 ? -1 : Math.max(-1, Math.min(activeStepIndex, totalSteps - 1));

  useEffect(() => {
    if (clampedStepIndex < 0) {
      setAnimProgress(1);
      return;
    }

    let frameId = 0;
    const durationMs = Math.max(160, 560 / playbackSpeed);
    const startTime = performance.now();
    setAnimProgress(0);

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / durationMs);
      setAnimProgress(t);
      if (t < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frameId);
  }, [proof.id, clampedStepIndex, playbackSpeed]);

  useEffect(() => {
    setDraggingPointId(null);
    setLockedViewport(null);
    setCoordDrafts({});
  }, [proof.id]);

  useEffect(() => {
    if (!hasCustomOverrides && validationErrors.length === 0) {
      setCoordDrafts({});
    }
  }, [hasCustomOverrides, validationErrors.length]);

  const referenceScene: GeometricSceneState = useMemo(() => {
    if (execution.ok) {
      return execution.finalScene;
    }
    return totalSteps > 0
      ? execution.steps[totalSteps - 1].scene
      : { points: {}, segments: {}, circles: {}, polygons: [], assertions: [] };
  }, [execution, totalSteps]);

  const computedViewport = useMemo(
    () => createViewportTransform(computeSceneBounds(referenceScene), SVG_WIDTH, SVG_HEIGHT, 38),
    [referenceScene],
  );
  const viewport = lockedViewport ?? computedViewport;
  const originCanvas = worldToCanvas(viewport, { x: 0, y: 0 });

  const clientToWorld = (clientX: number, clientY: number, activeVp: ViewportTransform): Vec2 | null => {
    const svgEl = svgRef.current;
    if (!svgEl) {
      return null;
    }
    const rect = svgEl.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) {
      return null;
    }
    const canvasX = ((clientX - rect.left) / rect.width) * SVG_WIDTH;
    const canvasY = ((clientY - rect.top) / rect.height) * SVG_HEIGHT;
    const worldPt = canvasToWorld(activeVp, { x: canvasX, y: canvasY });
    return {
      x: Math.round(worldPt.x * 100) / 100,
      y: Math.round(worldPt.y * 100) / 100,
    };
  };

  const handlePointPointerDown = (
    event: ReactPointerEvent<SVGGElement>,
    pointId: string,
    isDraggable: boolean,
  ) => {
    if (!isDraggable) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    if (typeof event.currentTarget.setPointerCapture === 'function') {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    setDraggingPointId(pointId);
    setLockedViewport(viewport);
    setHoveredPointId(pointId);
  };

  const handlePointPointerMove = (event: ReactPointerEvent<SVGGElement>, pointId: string) => {
    if (draggingPointId !== pointId) {
      return;
    }
    const nextWorld = clientToWorld(event.clientX, event.clientY, lockedViewport ?? viewport);
    if (!nextWorld) {
      return;
    }
    setCoordDrafts((prev) => ({
      ...prev,
      [`${pointId}:x`]: nextWorld.x.toFixed(2),
      [`${pointId}:y`]: nextWorld.y.toFixed(2),
    }));
    onVertexChange(pointId, nextWorld);
  };

  const handlePointPointerEnd = (event: ReactPointerEvent<SVGGElement>, pointId: string) => {
    if (draggingPointId !== pointId) {
      return;
    }
    if (
      typeof event.currentTarget.hasPointerCapture === 'function' &&
      event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }
    setDraggingPointId(null);
    setLockedViewport(null);
  };

  const handleCoordinateInput = (
    spec: DraggablePointSpec,
    axis: 'x' | 'y',
    rawValue: string,
    commitIncomplete: boolean,
  ) => {
    const key = `${spec.pointId}:${axis}`;
    setCoordDrafts((prev) => ({ ...prev, [key]: rawValue }));

    const trimmed = rawValue.trim();
    if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
      if (commitIncomplete) {
        const nextCoords =
          axis === 'x'
            ? { x: Number.NaN, y: spec.currentCoords.y }
            : { x: spec.currentCoords.x, y: Number.NaN };
        onVertexChange(spec.pointId, nextCoords);
      }
      return;
    }

    const parsed = Number(trimmed);
    const nextCoords =
      axis === 'x'
        ? { x: parsed, y: spec.currentCoords.y }
        : { x: spec.currentCoords.x, y: parsed };
    onVertexChange(spec.pointId, nextCoords);
  };

  const handlePointKeyDown = (
    event: ReactKeyboardEvent<SVGGElement>,
    pointId: string,
    coords: Vec2,
    isDraggable: boolean,
  ) => {
    if (!isDraggable || !event.key.startsWith('Arrow')) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    const step = event.shiftKey ? 0.5 : 0.2;
    let dx = 0;
    let dy = 0;
    if (event.key === 'ArrowLeft') dx = -step;
    else if (event.key === 'ArrowRight') dx = step;
    else if (event.key === 'ArrowUp') dy = step;
    else if (event.key === 'ArrowDown') dy = -step;

    const nextCoords = {
      x: Math.round((coords.x + dx) * 100) / 100,
      y: Math.round((coords.y + dy) * 100) / 100,
    };
    setCoordDrafts((prev) => ({
      ...prev,
      [`${pointId}:x`]: nextCoords.x.toFixed(2),
      [`${pointId}:y`]: nextCoords.y.toFixed(2),
    }));
    onVertexChange(pointId, nextCoords);
  };

  const activeTrace = clampedStepIndex >= 0 ? execution.steps[clampedStepIndex] : null;
  const visibleScene: GeometricSceneState = activeTrace
    ? activeTrace.scene
    : { points: {}, segments: {}, circles: {}, polygons: [], assertions: [] };
  const activeInstr = activeTrace?.instruction ?? null;

  const hoveredPoint = hoveredPointId ? visibleScene.points[hoveredPointId] ?? null : null;

  return (
    <section className="proof-canvas-card" aria-label="Interactive Euclidean Proof Canvas">
      <div className="proof-toolbar">
        <div className="proof-toolbar-group">
          <button
            type="button"
            className="playback-btn"
            onClick={onResetPlayback}
            disabled={totalSteps === 0}
            title="Reset to start"
          >
            ⏮ Reset
          </button>
          <button
            type="button"
            className="playback-btn"
            onClick={() => onStepIndexChange(Math.max(-1, clampedStepIndex - 1))}
            disabled={clampedStepIndex < 0}
            title="Previous step"
          >
            ◀ Prev
          </button>
          <button
            type="button"
            className="playback-btn is-primary"
            onClick={onTogglePlay}
            disabled={totalSteps === 0}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
          <button
            type="button"
            className="playback-btn"
            onClick={() => onStepIndexChange(Math.min(totalSteps - 1, clampedStepIndex + 1))}
            disabled={totalSteps === 0 || clampedStepIndex >= totalSteps - 1}
            title="Next step"
          >
            Next ▶
          </button>
          <button
            type="button"
            className="playback-btn"
            onClick={() => onStepIndexChange(totalSteps - 1)}
            disabled={totalSteps === 0 || clampedStepIndex >= totalSteps - 1}
            title="Jump to final construction"
          >
            End ⏭
          </button>
        </div>

        <div className="proof-toolbar-group">
          <span className="proof-step-counter">
            Step {clampedStepIndex + 1} / {totalSteps}
          </span>
          <div className="speed-pills" role="group" aria-label="Animation speed">
            {SPEED_OPTIONS.map((speed) => (
              <button
                key={speed}
                type="button"
                className={`speed-pill${playbackSpeed === speed ? ' is-active' : ''}`}
                onClick={() => onSpeedChange(speed)}
              >
                {speed}×
              </button>
            ))}
          </div>
        </div>
      </div>

      {validationErrors.length > 0 ? (
        <div className="validation-banner" role="alert" aria-live="polite">
          <div className="validation-banner-copy">
            <strong>Degenerate geometric configuration:</strong> {validationErrors[0]}{' '}
            <span>Showing the last valid construction.</span>
          </div>
          <div className="validation-banner-actions">
            <button type="button" className="validation-action-btn" onClick={onRevertLastValid}>
              Revert Last Valid
            </button>
            <button
              type="button"
              className="validation-action-btn is-primary"
              onClick={onResetVertices}
            >
              Reset Defaults
            </button>
          </div>
        </div>
      ) : null}

      <div className="proof-svg-frame">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className={`proof-svg${draggingPointId ? ' is-dragging' : ''}`}
          role="img"
          aria-label={`Geometric construction diagram for ${proof.title}`}
        >
          <defs>
            <pattern id="euclid-grid" width="32" height="32" patternUnits="userSpaceOnUse">
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="rgba(180, 165, 136, 0.22)"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect x={0} y={0} width={SVG_WIDTH} height={SVG_HEIGHT} fill="url(#euclid-grid)" />
          <g aria-hidden="true" opacity={0.45}>
            <line
              x1={0}
              y1={originCanvas.y}
              x2={SVG_WIDTH}
              y2={originCanvas.y}
              stroke="rgba(180, 165, 136, 0.45)"
              strokeWidth={0.9}
              strokeDasharray="3 5"
            />
            <line
              x1={originCanvas.x}
              y1={0}
              x2={originCanvas.x}
              y2={SVG_HEIGHT}
              stroke="rgba(180, 165, 136, 0.45)"
              strokeWidth={0.9}
              strokeDasharray="3 5"
            />
          </g>

          {/* Highlighted Polygons */}
          {visibleScene.polygons.map((poly) => {
            const isActivePoly =
              activeInstr?.type === 'HIGHLIGHT_POLYGON' && activeInstr.polygonId === poly.id;
            const ptsAttr = poly.points
              .map((p) => {
                const c = worldToCanvas(viewport, p);
                return `${c.x},${c.y}`;
              })
              .join(' ');
            return (
              <polygon
                key={poly.id}
                points={ptsAttr}
                fill={poly.fillColor}
                stroke="rgba(29, 78, 216, 0.35)"
                strokeWidth={1.25}
                opacity={isActivePoly ? animProgress : 1}
              />
            );
          })}

          {/* Compass Circles */}
          {Object.values(visibleScene.circles).map((circ) => {
            const centerScreen = worldToCanvas(viewport, circ.circle.center);
            const radiusPt = visibleScene.points[circ.radiusPointId];
            const radiusScreen = circ.circle.radius * viewport.scale;
            const startAngle = radiusPt
              ? (() => {
                  const rimScreen = worldToCanvas(viewport, radiusPt.coords);
                  return Math.atan2(rimScreen.y - centerScreen.y, rimScreen.x - centerScreen.x);
                })()
              : 0;
            const isActiveCircle =
              activeInstr?.type === 'DRAW_CIRCLE' && activeInstr.circleId === circ.id;

            if (isActiveCircle && animProgress < 0.999) {
              const arcPath = buildCompassArcPath(
                centerScreen.x,
                centerScreen.y,
                radiusScreen,
                startAngle,
                animProgress,
              );
              const tipAngle = startAngle + animProgress * Math.PI * 2;
              const tipX = centerScreen.x + radiusScreen * Math.cos(tipAngle);
              const tipY = centerScreen.y + radiusScreen * Math.sin(tipAngle);
              return (
                <g key={circ.id}>
                  <path
                    d={arcPath}
                    fill="none"
                    stroke="#b45309"
                    strokeWidth={2}
                    strokeDasharray="6 4"
                  />
                  <line
                    x1={centerScreen.x}
                    y1={centerScreen.y}
                    x2={tipX}
                    y2={tipY}
                    stroke="rgba(180, 83, 9, 0.55)"
                    strokeWidth={1.4}
                    strokeDasharray="3 3"
                  />
                  <circle cx={tipX} cy={tipY} r={4} fill="#b45309" />
                </g>
              );
            }

            return (
              <circle
                key={circ.id}
                cx={centerScreen.x}
                cy={centerScreen.y}
                r={radiusScreen}
                fill="none"
                stroke={isActiveCircle ? '#b45309' : 'rgba(180, 83, 9, 0.42)'}
                strokeWidth={isActiveCircle ? 1.9 : 1.15}
                strokeDasharray="5 4"
              />
            );
          })}

          {/* Straightedge Segments */}
          {Object.values(visibleScene.segments).map((seg) => {
            const p1 = worldToCanvas(viewport, seg.line.p1);
            const p2 = worldToCanvas(viewport, seg.line.p2);
            const isActiveSeg =
              activeInstr?.type === 'DRAW_SEGMENT' && activeInstr.segmentId === seg.id;
            const t = isActiveSeg ? animProgress : 1;
            const endX = p1.x + (p2.x - p1.x) * t;
            const endY = p1.y + (p2.y - p1.y) * t;

            return (
              <g key={seg.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={endX}
                  y2={endY}
                  stroke={isActiveSeg ? '#1d4ed8' : seg.dashed ? '#64748b' : '#1a2430'}
                  strokeWidth={isActiveSeg ? 3 : seg.dashed ? 1.5 : 2.25}
                  strokeDasharray={seg.dashed ? '6 4' : undefined}
                  strokeLinecap="round"
                />
                {isActiveSeg && animProgress < 1 ? (
                  <circle cx={endX} cy={endY} r={4.5} fill="#1d4ed8" />
                ) : null}
              </g>
            );
          })}

          {/* Constructed Points & Labels */}
          {Object.values(visibleScene.points).map((pt) => {
            const c = worldToCanvas(viewport, pt.coords);
            const isNewlyConstructed =
              (activeInstr?.type === 'DEFINE_POINT' ||
                activeInstr?.type === 'INTERSECT_CIRCLES' ||
                activeInstr?.type === 'INTERSECT_LINE_CIRCLE' ||
                activeInstr?.type === 'INTERSECT_LINES') &&
              activeInstr.pointId === pt.id;
            const isHovered = hoveredPointId === pt.id;
            const isDragging = draggingPointId === pt.id;

            return (
              <g
                key={pt.id}
                transform={`translate(${c.x}, ${c.y})`}
                className={pt.draggable ? 'svg-draggable-point' : undefined}
                tabIndex={pt.draggable ? 0 : undefined}
                role={pt.draggable ? 'button' : undefined}
                data-draggable-vertex={pt.draggable ? 'true' : undefined}
                aria-label={
                  pt.draggable
                    ? `Draggable vertex ${pt.label} at (${pt.coords.x.toFixed(2)}, ${pt.coords.y.toFixed(2)}). Use arrow keys to nudge.`
                    : undefined
                }
                onMouseEnter={() => setHoveredPointId(pt.id)}
                onMouseLeave={() => setHoveredPointId(null)}
                onPointerDown={(e) => handlePointPointerDown(e, pt.id, pt.draggable)}
                onPointerMove={(e) => handlePointPointerMove(e, pt.id)}
                onPointerUp={(e) => handlePointPointerEnd(e, pt.id)}
                onPointerCancel={(e) => handlePointPointerEnd(e, pt.id)}
                onKeyDown={(e) => handlePointKeyDown(e, pt.id, pt.coords, pt.draggable)}
                style={{
                  cursor: pt.draggable ? (isDragging ? 'grabbing' : 'grab') : 'default',
                  touchAction: pt.draggable ? 'none' : 'auto',
                }}
              >
                {pt.draggable ? (
                  <circle
                    r={isDragging ? 13 : isHovered ? 11.5 : 9.5}
                    fill="rgba(29, 78, 216, 0.08)"
                    stroke={isDragging ? '#1d4ed8' : 'rgba(29, 78, 216, 0.45)'}
                    strokeWidth={isDragging ? 1.8 : 1.15}
                    strokeDasharray={isDragging ? undefined : '2.5 2.5'}
                  />
                ) : null}
                {isNewlyConstructed ? (
                  <circle
                    r={6 + 10 * (1 - animProgress)}
                    fill="none"
                    stroke="#047857"
                    strokeWidth={1.8}
                    opacity={Math.max(0.25, 1 - animProgress * 0.6)}
                  />
                ) : null}
                <circle
                  r={isDragging ? 7.2 : isHovered ? 6.5 : pt.draggable ? 5.4 : 4.2}
                  fill={pt.draggable ? '#1d4ed8' : '#047857'}
                  stroke="#ffffff"
                  strokeWidth={1.8}
                />
                <text
                  x={9}
                  y={-8}
                  fontSize={12.5}
                  fontWeight={700}
                  fontFamily="Georgia, serif"
                  fill="#1a2430"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="proof-canvas-caption">
          <span>
            {activeTrace
              ? activeTrace.instruction.description
              : totalSteps > 0
                ? 'Press Play or Next to step through the geometric construction.'
                : proof.statement}
          </span>
          {hoveredPoint ? (
            <span className="proof-coord-pill">
              {hoveredPoint.label} ({hoveredPoint.coords.x.toFixed(2)},{' '}
              {hoveredPoint.coords.y.toFixed(2)})
            </span>
          ) : draggablePoints.length > 0 ? (
            <span className="proof-drag-hint">Drag blue vertices to recompute</span>
          ) : null}
        </div>

        {draggablePoints.length > 0 ? (
          <div className="draggable-vertices-bar" aria-label="Draggable Starting Vertices">
            <div className="draggable-vertices-list">
              {draggablePoints.map((spec) => {
                const xKey = `${spec.pointId}:x`;
                const yKey = `${spec.pointId}:y`;
                const xDisplay = coordDrafts[xKey] ?? spec.currentCoords.x.toFixed(2);
                const yDisplay = coordDrafts[yKey] ?? spec.currentCoords.y.toFixed(2);

                return (
                  <div
                    key={spec.pointId}
                    className={`vertex-control-chip${
                      draggingPointId === spec.pointId ? ' is-dragging' : ''
                    }${spec.isOverridden ? ' is-modified' : ''}`}
                  >
                    <span className="vertex-chip-badge">{spec.label}</span>
                    <label className="vertex-coord-label">
                      <span>x</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label={`Vertex ${spec.label} X coordinate`}
                        className="vertex-coord-input"
                        value={xDisplay}
                        onChange={(e) => handleCoordinateInput(spec, 'x', e.target.value, false)}
                        onBlur={(e) => handleCoordinateInput(spec, 'x', e.target.value, true)}
                      />
                    </label>
                    <label className="vertex-coord-label">
                      <span>y</span>
                      <input
                        type="text"
                        inputMode="decimal"
                        aria-label={`Vertex ${spec.label} Y coordinate`}
                        className="vertex-coord-input"
                        value={yDisplay}
                        onChange={(e) => handleCoordinateInput(spec, 'y', e.target.value, false)}
                        onBlur={(e) => handleCoordinateInput(spec, 'y', e.target.value, true)}
                      />
                    </label>
                  </div>
                );
              })}
            </div>
            {hasCustomOverrides ? (
              <button
                type="button"
                className="playback-btn reset-vertices-btn"
                onClick={() => {
                  setCoordDrafts({});
                  onResetVertices();
                }}
              >
                Reset Vertices
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </section>
  );
}

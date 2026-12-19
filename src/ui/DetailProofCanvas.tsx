import { useEffect, useMemo, useState } from 'react';
import {
  type GeometricSceneState,
  type ProofDefinition,
  type ProofExecutionResult,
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
  readonly onStepIndexChange: (index: number) => void;
  readonly onTogglePlay: () => void;
  readonly onResetPlayback: () => void;
  readonly onSpeedChange: (speed: number) => void;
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
  onStepIndexChange,
  onTogglePlay,
  onResetPlayback,
  onSpeedChange,
}: DetailProofCanvasProps) {
  const [animProgress, setAnimProgress] = useState<number>(1);
  const [hoveredPointId, setHoveredPointId] = useState<string | null>(null);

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

  const referenceScene: GeometricSceneState = useMemo(() => {
    if (execution.ok) {
      return execution.finalScene;
    }
    return totalSteps > 0
      ? execution.steps[totalSteps - 1].scene
      : { points: {}, segments: {}, circles: {}, polygons: [], assertions: [] };
  }, [execution, totalSteps]);

  const viewport = useMemo(
    () => createViewportTransform(computeSceneBounds(referenceScene), SVG_WIDTH, SVG_HEIGHT, 38),
    [referenceScene],
  );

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

      <div className="proof-svg-frame">
        <svg
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className="proof-svg"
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

            return (
              <g
                key={pt.id}
                transform={`translate(${c.x}, ${c.y})`}
                onMouseEnter={() => setHoveredPointId(pt.id)}
                onMouseLeave={() => setHoveredPointId(null)}
                style={{ cursor: 'default' }}
              >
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
                  r={isHovered ? 6.5 : pt.draggable ? 5.2 : 4.2}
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
          ) : null}
        </div>
      </div>
    </section>
  );
}

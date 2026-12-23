import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  type ConstructedPoint,
  type ConstructedSegment,
  type DraggablePointSpec,
  type GeometricSceneState,
  type ProofDefinition,
  type ProofExecutionResult,
  type ProofInstruction,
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

interface ProofGeometryClassification {
  readonly primaryPointIds: ReadonlySet<string>;
  readonly auxiliaryPointIds: ReadonlySet<string>;
  readonly auxiliarySegmentIds: ReadonlySet<string>;
  readonly isCircleCentric: boolean;
  readonly hasGuides: boolean;
}

interface ActiveStepReferences {
  readonly circleIds: ReadonlySet<string>;
  readonly segmentIds: ReadonlySet<string>;
  readonly pointIds: ReadonlySet<string>;
}

const SVG_WIDTH = 720;
const SVG_HEIGHT = 460;
const SPEED_OPTIONS = [0.5, 1, 2, 4] as const;
const NUMBERED_HELPER_LABEL_RE = /\d$/;
const AUXILIARY_GUIDE_SINGLE_LABELS = new Set(['P', 'Q', 'K']);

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
 * Classifies theorem geometry into primary elements (vertices, solid sides, polygons,
 * assertions) versus auxiliary compass-construction guides (`P0`, `Q0`, `W1`, `U1`, etc.).
 */
function classifyProofGeometry(
  proof: ProofDefinition,
  referenceScene: GeometricSceneState,
): ProofGeometryClassification {
  const primaryPointIds = new Set<string>();
  const circleIntersectPointIds = new Set<string>();

  for (const step of proof.steps) {
    if (step.type === 'DEFINE_POINT' || step.type === 'INTERSECT_LINES') {
      primaryPointIds.add(step.pointId);
    } else if (step.type === 'INTERSECT_CIRCLES') {
      circleIntersectPointIds.add(step.pointId);
    } else if (step.type === 'HIGHLIGHT_POLYGON') {
      for (const vid of step.vertexPointIds) {
        primaryPointIds.add(vid);
      }
    } else if (step.type === 'DRAW_SEGMENT' && !step.dashed) {
      primaryPointIds.add(step.fromPointId);
      primaryPointIds.add(step.toPointId);
    } else if (step.type === 'ASSERT_EQUAL') {
      for (const pid of step.left) {
        primaryPointIds.add(pid);
      }
      for (const pid of step.right) {
        primaryPointIds.add(pid);
      }
    }
  }

  // Promote non-helper theorem extension points attached to primary points via dashed rays (e.g. D in I.16)
  for (const step of proof.steps) {
    if (step.type !== 'DRAW_SEGMENT' || !step.dashed) {
      continue;
    }
    const candidates: readonly [string, string][] = [
      [step.fromPointId, step.toPointId],
      [step.toPointId, step.fromPointId],
    ];
    for (const [anchorId, candidateId] of candidates) {
      if (!primaryPointIds.has(anchorId) || primaryPointIds.has(candidateId)) {
        continue;
      }
      const pt = referenceScene.points[candidateId];
      if (
        pt &&
        !circleIntersectPointIds.has(candidateId) &&
        !NUMBERED_HELPER_LABEL_RE.test(pt.label) &&
        !AUXILIARY_GUIDE_SINGLE_LABELS.has(pt.label)
      ) {
        primaryPointIds.add(candidateId);
      }
    }
  }

  const auxiliaryPointIds = new Set<string>();
  for (const ptId of Object.keys(referenceScene.points)) {
    if (!primaryPointIds.has(ptId)) {
      auxiliaryPointIds.add(ptId);
    }
  }

  const auxiliarySegmentIds = new Set<string>();
  let solidSegmentCount = 0;
  for (const seg of Object.values(referenceScene.segments)) {
    if (!seg.dashed) {
      solidSegmentCount += 1;
    } else if (auxiliaryPointIds.has(seg.fromPointId) || auxiliaryPointIds.has(seg.toPointId)) {
      auxiliarySegmentIds.add(seg.id);
    }
  }

  const circleCount = Object.keys(referenceScene.circles).length;
  const isCircleCentric =
    circleCount === 1 && referenceScene.polygons.length === 0 && solidSegmentCount <= 1;
  const hasGuides =
    (!isCircleCentric && circleCount > 0) ||
    auxiliaryPointIds.size > 0 ||
    auxiliarySegmentIds.size > 0;

  return {
    primaryPointIds,
    auxiliaryPointIds,
    auxiliarySegmentIds,
    isCircleCentric,
    hasGuides,
  };
}

/**
 * Collects the circles, segments, and points directly referenced by the active instruction
 * so they remain crisp and visible during step-by-step playback even in Clean mode.
 */
function collectActiveStepReferences(activeInstr: ProofInstruction | null): ActiveStepReferences {
  const circleIds = new Set<string>();
  const segmentIds = new Set<string>();
  const pointIds = new Set<string>();

  if (!activeInstr) {
    return { circleIds, segmentIds, pointIds };
  }

  switch (activeInstr.type) {
    case 'DEFINE_POINT':
      pointIds.add(activeInstr.pointId);
      break;
    case 'DRAW_SEGMENT':
      segmentIds.add(activeInstr.segmentId);
      pointIds.add(activeInstr.fromPointId);
      pointIds.add(activeInstr.toPointId);
      break;
    case 'DRAW_CIRCLE':
      circleIds.add(activeInstr.circleId);
      pointIds.add(activeInstr.centerPointId);
      pointIds.add(activeInstr.radiusPointId);
      break;
    case 'INTERSECT_CIRCLES':
      circleIds.add(activeInstr.circle1Id);
      circleIds.add(activeInstr.circle2Id);
      pointIds.add(activeInstr.pointId);
      break;
    case 'INTERSECT_LINE_CIRCLE':
      segmentIds.add(activeInstr.segmentId);
      circleIds.add(activeInstr.circleId);
      pointIds.add(activeInstr.pointId);
      break;
    case 'INTERSECT_LINES':
      segmentIds.add(activeInstr.segment1Id);
      segmentIds.add(activeInstr.segment2Id);
      pointIds.add(activeInstr.pointId);
      break;
    case 'HIGHLIGHT_POLYGON':
      for (const vid of activeInstr.vertexPointIds) {
        pointIds.add(vid);
      }
      break;
    case 'ASSERT_EQUAL':
      for (const pid of activeInstr.left) {
        pointIds.add(pid);
      }
      for (const pid of activeInstr.right) {
        pointIds.add(pid);
      }
      break;
  }

  return { circleIds, segmentIds, pointIds };
}

/**
 * Computes a clean outward label offset in screen pixels so vertex letters avoid overlapping
 * incident segments and sit comfortably outside the figure interior.
 */
function computeLabelOffset(
  pt: ConstructedPoint,
  screenPos: Vec2,
  visibleSegments: readonly ConstructedSegment[],
  screenPointsById: ReadonlyMap<string, Vec2>,
  centroid: Vec2,
): Vec2 {
  let sumX = 0;
  let sumY = 0;

  for (const seg of visibleSegments) {
    let neighborId: string | null = null;
    if (seg.fromPointId === pt.id) {
      neighborId = seg.toPointId;
    } else if (seg.toPointId === pt.id) {
      neighborId = seg.fromPointId;
    }
    if (!neighborId) {
      continue;
    }
    const neighborScreen = screenPointsById.get(neighborId);
    if (!neighborScreen) {
      continue;
    }
    const dx = neighborScreen.x - screenPos.x;
    const dy = neighborScreen.y - screenPos.y;
    const len = Math.hypot(dx, dy);
    if (len > 1e-3) {
      sumX += dx / len;
      sumY += dy / len;
    }
  }

  let outX = -sumX;
  let outY = -sumY;
  let outLen = Math.hypot(outX, outY);

  if (outLen < 0.25) {
    outX = screenPos.x - centroid.x;
    outY = screenPos.y - centroid.y;
    outLen = Math.hypot(outX, outY);
  }

  if (outLen < 1e-3) {
    outX = 0.65;
    outY = -0.76;
    outLen = 1;
  }

  const distance = pt.draggable ? 17 : 14;
  return {
    x: (outX / outLen) * distance,
    y: (outY / outLen) * distance,
  };
}

/**
 * Layer 3 — Interactive Euclidean Proof Canvas with focused theorem framing,
 * optional compass-guide overlay, smooth step scrubber, and collapsible vertex controls.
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
  const [showGuides, setShowGuides] = useState<boolean>(false);
  const [showVerticesDrawer, setShowVerticesDrawer] = useState<boolean>(false);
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
    setShowGuides(false);
    setShowVerticesDrawer(false);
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

  const geometry = useMemo(
    () => classifyProofGeometry(proof, referenceScene),
    [proof, referenceScene],
  );

  const totalSceneCircles = useMemo(
    () => Object.keys(referenceScene.circles).length,
    [referenceScene],
  );

  const computedViewport = useMemo(
    () =>
      createViewportTransform(
        computeSceneBounds(referenceScene, {
          includeAuxiliaryCircles: geometry.isCircleCentric || totalSceneCircles <= 2,
          focusPointIds: geometry.primaryPointIds,
          marginRatio: 0.16,
          minMargin: 1.0,
        }),
        SVG_WIDTH,
        SVG_HEIGHT,
        36,
      ),
    [referenceScene, geometry.isCircleCentric, geometry.primaryPointIds, totalSceneCircles],
  );
  const viewport = lockedViewport ?? computedViewport;

  const clientToWorld = (
    clientX: number,
    clientY: number,
    activeVp: ViewportTransform,
  ): Vec2 | null => {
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

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(playbackSpeed as (typeof SPEED_OPTIONS)[number]);
    const nextSpeed = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    onSpeedChange(nextSpeed);
  };

  const handleScrubChange = (nextStepOneBased: number) => {
    if (nextStepOneBased <= 0) {
      onResetPlayback();
      return;
    }
    onStepIndexChange(Math.min(totalSteps - 1, nextStepOneBased - 1));
  };

  const activeTrace = clampedStepIndex >= 0 ? execution.steps[clampedStepIndex] : null;
  const visibleScene: GeometricSceneState = activeTrace
    ? activeTrace.scene
    : { points: {}, segments: {}, circles: {}, polygons: [], assertions: [] };
  const activeInstr = activeTrace?.instruction ?? null;
  const activeRefs = useMemo(() => collectActiveStepReferences(activeInstr), [activeInstr]);

  const hoveredPoint = hoveredPointId ? visibleScene.points[hoveredPointId] ?? null : null;
  const isVerticesDrawerOpen =
    draggablePoints.length > 0 && (showVerticesDrawer || validationErrors.length > 0);

  const visibleSegmentsList = Object.values(visibleScene.segments).filter((seg) => {
    const isAuxSeg = geometry.auxiliarySegmentIds.has(seg.id);
    if (!isAuxSeg) {
      return true;
    }
    return showGuides || activeRefs.segmentIds.has(seg.id);
  });

  const screenPointsById = new Map<string, Vec2>();
  let centroidSumX = 0;
  let centroidSumY = 0;
  let centroidCount = 0;
  for (const pt of Object.values(visibleScene.points)) {
    const screenPt = worldToCanvas(viewport, pt.coords);
    screenPointsById.set(pt.id, screenPt);
    if (geometry.primaryPointIds.has(pt.id)) {
      centroidSumX += screenPt.x;
      centroidSumY += screenPt.y;
      centroidCount += 1;
    }
  }
  const primaryCentroid: Vec2 =
    centroidCount > 0
      ? { x: centroidSumX / centroidCount, y: centroidSumY / centroidCount }
      : { x: SVG_WIDTH / 2, y: SVG_HEIGHT / 2 };

  const visiblePointsOrdered = Object.values(visibleScene.points)
    .filter((pt) => {
      const isAux = geometry.auxiliaryPointIds.has(pt.id);
      if (!isAux) {
        return true;
      }
      return showGuides || activeRefs.pointIds.has(pt.id) || hoveredPointId === pt.id;
    })
    .sort((a, b) => {
      const aAux = geometry.auxiliaryPointIds.has(a.id) ? 0 : 1;
      const bAux = geometry.auxiliaryPointIds.has(b.id) ? 0 : 1;
      return aAux - bAux;
    });

  return (
    <section className="proof-canvas-panel" aria-label="Interactive Euclidean Proof Canvas">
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

      <div className="proof-svg-stage">
        <svg
          ref={svgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          className={`proof-svg${draggingPointId ? ' is-dragging' : ''}`}
          role="img"
          aria-label={`Geometric construction diagram for ${proof.title}`}
        >
          <defs>
            <pattern id="euclid-grid" width="36" height="36" patternUnits="userSpaceOnUse">
              <path
                d="M 36 0 L 0 0 0 36"
                fill="none"
                stroke="rgba(164, 152, 130, 0.16)"
                strokeWidth="0.75"
              />
            </pattern>
          </defs>
          <rect
            x={-2000}
            y={-2000}
            width={SVG_WIDTH + 4000}
            height={SVG_HEIGHT + 4000}
            fill="url(#euclid-grid)"
          />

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
                stroke="rgba(29, 78, 216, 0.28)"
                strokeWidth={1.25}
                opacity={isActivePoly ? animProgress : 1}
              />
            );
          })}

          {/* Compass Circles */}
          {Object.values(visibleScene.circles).map((circ) => {
            const isDrawingNow =
              activeInstr?.type === 'DRAW_CIRCLE' && activeInstr.circleId === circ.id;
            const isActiveRef = activeRefs.circleIds.has(circ.id);
            const isSimpleGhost =
              !geometry.isCircleCentric && !showGuides && totalSceneCircles <= 2;

            if (!geometry.isCircleCentric && !isActiveRef && !showGuides && !isSimpleGhost) {
              return null;
            }

            const centerScreen = worldToCanvas(viewport, circ.circle.center);
            const radiusPt = visibleScene.points[circ.radiusPointId];
            const radiusScreen = circ.circle.radius * viewport.scale;
            const startAngle = radiusPt
              ? (() => {
                  const rimScreen = worldToCanvas(viewport, radiusPt.coords);
                  return Math.atan2(rimScreen.y - centerScreen.y, rimScreen.x - centerScreen.x);
                })()
              : 0;

            if (isDrawingNow && animProgress < 0.999) {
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
                    stroke="rgba(180, 83, 9, 0.52)"
                    strokeWidth={1.35}
                    strokeDasharray="3 3"
                  />
                  <circle cx={tipX} cy={tipY} r={4} fill="#b45309" />
                </g>
              );
            }

            const strokeColor = geometry.isCircleCentric
              ? '#b45309'
              : isActiveRef
                ? '#b45309'
                : showGuides
                  ? 'rgba(180, 83, 9, 0.44)'
                  : 'rgba(180, 83, 9, 0.17)';
            const strokeWidth = geometry.isCircleCentric
              ? 2
              : isActiveRef
                ? 1.85
                : showGuides
                  ? 1.25
                  : 1.05;

            return (
              <circle
                key={circ.id}
                cx={centerScreen.x}
                cy={centerScreen.y}
                r={radiusScreen}
                fill="none"
                stroke={strokeColor}
                strokeWidth={strokeWidth}
                strokeDasharray={geometry.isCircleCentric ? undefined : '5 4'}
              />
            );
          })}

          {/* Straightedge Segments */}
          {visibleSegmentsList.map((seg) => {
            const p1 = worldToCanvas(viewport, seg.line.p1);
            const p2 = worldToCanvas(viewport, seg.line.p2);
            const isDrawingNow =
              activeInstr?.type === 'DRAW_SEGMENT' && activeInstr.segmentId === seg.id;
            const isActiveRef = activeRefs.segmentIds.has(seg.id);
            const isAuxSeg = geometry.auxiliarySegmentIds.has(seg.id);
            const t = isDrawingNow ? animProgress : 1;
            const endX = p1.x + (p2.x - p1.x) * t;
            const endY = p1.y + (p2.y - p1.y) * t;

            const stroke = isActiveRef
              ? '#1d4ed8'
              : isAuxSeg
                ? 'rgba(100, 116, 139, 0.48)'
                : seg.dashed
                  ? '#64748b'
                  : '#1a2430';
            const strokeWidth = isActiveRef
              ? 2.85
              : isAuxSeg
                ? 1.2
                : seg.dashed
                  ? 1.5
                  : 2.25;

            return (
              <g key={seg.id}>
                <line
                  x1={p1.x}
                  y1={p1.y}
                  x2={endX}
                  y2={endY}
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  strokeDasharray={seg.dashed ? (isAuxSeg ? '4 4' : '6 4') : undefined}
                  strokeLinecap="round"
                />
                {isDrawingNow && animProgress < 1 ? (
                  <circle cx={endX} cy={endY} r={4.5} fill="#1d4ed8" />
                ) : null}
              </g>
            );
          })}

          {/* Constructed Points & Non-Overlapping Labels */}
          {visiblePointsOrdered.map((pt) => {
            const c = screenPointsById.get(pt.id) ?? worldToCanvas(viewport, pt.coords);
            const isAuxiliary = geometry.auxiliaryPointIds.has(pt.id);
            const isNewlyConstructed =
              (activeInstr?.type === 'DEFINE_POINT' ||
                activeInstr?.type === 'INTERSECT_CIRCLES' ||
                activeInstr?.type === 'INTERSECT_LINE_CIRCLE' ||
                activeInstr?.type === 'INTERSECT_LINES') &&
              activeInstr.pointId === pt.id;
            const isActiveRef = activeRefs.pointIds.has(pt.id);
            const isHovered = hoveredPointId === pt.id;
            const isDragging = draggingPointId === pt.id;
            const labelOffset = computeLabelOffset(
              pt,
              c,
              visibleSegmentsList,
              screenPointsById,
              primaryCentroid,
            );

            const dotRadius = isDragging
              ? 7.2
              : isHovered
                ? 6.4
                : pt.draggable
                  ? 5.4
                  : isAuxiliary
                    ? 3.1
                    : 4.2;
            const dotFill = pt.draggable
              ? '#1d4ed8'
              : isAuxiliary
                ? isActiveRef || isHovered
                  ? '#b45309'
                  : '#94a3b8'
                : '#047857';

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
                    stroke={isDragging ? '#1d4ed8' : 'rgba(29, 78, 216, 0.42)'}
                    strokeWidth={isDragging ? 1.8 : 1.15}
                    strokeDasharray={isDragging ? undefined : '2.5 2.5'}
                  />
                ) : null}
                {isNewlyConstructed ? (
                  <circle
                    r={6 + 10 * (1 - animProgress)}
                    fill="none"
                    stroke={isAuxiliary ? '#b45309' : '#047857'}
                    strokeWidth={1.8}
                    opacity={Math.max(0.25, 1 - animProgress * 0.6)}
                  />
                ) : null}
                <circle
                  r={dotRadius}
                  fill={dotFill}
                  stroke="#ffffff"
                  strokeWidth={isAuxiliary ? 1.3 : 1.8}
                />
                <text
                  x={labelOffset.x}
                  y={labelOffset.y}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={isAuxiliary ? 10.5 : 13}
                  fontWeight={isAuxiliary ? 600 : 700}
                  fontFamily="Georgia, serif"
                  fill={isAuxiliary ? (isActiveRef || isHovered ? '#92400e' : '#64748b') : '#1a2430'}
                  stroke="#fffefa"
                  strokeWidth={isAuxiliary ? 3 : 4}
                  strokeLinejoin="round"
                  paintOrder="stroke"
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>

        <div className="proof-canvas-caption">
          <span className="proof-caption-text">
            {activeTrace
              ? activeTrace.instruction.description
              : totalSteps > 0
                ? 'Press Play or drag the timeline to step through the construction.'
                : proof.statement}
          </span>
          {hoveredPoint ? (
            <span className="proof-coord-pill">
              {hoveredPoint.label} ({hoveredPoint.coords.x.toFixed(2)},{' '}
              {hoveredPoint.coords.y.toFixed(2)})
            </span>
          ) : draggablePoints.length > 0 ? (
            <span className="proof-drag-hint">Drag blue vertices</span>
          ) : null}
        </div>
      </div>

      {/* Single streamlined playback & canvas control bar */}
      <div className="proof-controls-bar" role="toolbar" aria-label="Proof playback and canvas controls">
        <div className="proof-playback-controls">
          <button
            type="button"
            className="playback-btn is-primary"
            onClick={onTogglePlay}
            disabled={totalSteps === 0}
            aria-label={isPlaying ? 'Pause construction playback' : 'Play construction playback'}
          >
            {isPlaying ? '⏸ Pause' : '▶ Play'}
          </button>
          <button
            type="button"
            className="playback-btn is-icon"
            onClick={() => onStepIndexChange(Math.max(-1, clampedStepIndex - 1))}
            disabled={clampedStepIndex < 0}
            title="Previous step"
            aria-label="Previous step"
          >
            ◀
          </button>
          <button
            type="button"
            className="playback-btn is-icon"
            onClick={() => onStepIndexChange(Math.min(totalSteps - 1, clampedStepIndex + 1))}
            disabled={totalSteps === 0 || clampedStepIndex >= totalSteps - 1}
            title="Next step"
            aria-label="Next step"
          >
            ▶
          </button>
        </div>

        <div className="proof-scrubber-group">
          <input
            type="range"
            className="proof-scrubber"
            min={0}
            max={totalSteps}
            step={1}
            value={clampedStepIndex + 1}
            disabled={totalSteps === 0}
            aria-label="Construction step scrubber"
            aria-valuetext={`Step ${clampedStepIndex + 1} of ${totalSteps}`}
            onChange={(e) => handleScrubChange(Number(e.target.value))}
          />
          <span className="proof-step-counter">
            Step {clampedStepIndex + 1} / {totalSteps}
          </span>
        </div>

        <div className="proof-utility-controls">
          <button
            type="button"
            className="control-pill-btn"
            onClick={handleCycleSpeed}
            title="Cycle playback speed"
            aria-label={`Animation speed ${playbackSpeed}×. Click to change.`}
          >
            {playbackSpeed}×
          </button>

          {geometry.hasGuides ? (
            <button
              type="button"
              className={`control-pill-btn${showGuides ? ' is-active' : ''}`}
              aria-pressed={showGuides}
              onClick={() => setShowGuides((prev) => !prev)}
              title={
                showGuides
                  ? 'Hide auxiliary compass circles and helper guides'
                  : 'Show all auxiliary compass circles and helper guides'
              }
            >
              {showGuides ? 'Guides: On' : 'Show Guides'}
            </button>
          ) : null}

          {draggablePoints.length > 0 ? (
            <button
              type="button"
              className={`control-pill-btn${isVerticesDrawerOpen ? ' is-active' : ''}`}
              aria-expanded={isVerticesDrawerOpen}
              aria-controls="proof-vertices-drawer"
              onClick={() => setShowVerticesDrawer((prev) => !prev)}
              title="Toggle numeric vertex coordinates"
            >
              Vertices
              {hasCustomOverrides ? <span className="control-pill-dot" aria-hidden="true" /> : null}
            </button>
          ) : null}
        </div>
      </div>

      {isVerticesDrawerOpen ? (
        <div
          id="proof-vertices-drawer"
          className="draggable-vertices-drawer"
          aria-label="Draggable Starting Vertices"
        >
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
              className="control-pill-btn reset-vertices-btn"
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
    </section>
  );
}

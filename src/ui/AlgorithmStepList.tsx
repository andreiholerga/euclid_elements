import { useEffect, useMemo, useRef } from 'react';
import {
  type AssertionRecord,
  type ProofDefinition,
  type ProofExecutionResult,
  type ProofInstruction,
} from '../services/index.ts';

/**
 * Props for {@link AlgorithmStepList}.
 */
export interface AlgorithmStepListProps {
  readonly proof: ProofDefinition;
  readonly execution: ProofExecutionResult;
  readonly activeStepIndex: number;
  readonly onSelectStep: (stepIndex: number) => void;
  readonly onJumpToNode: (nodeId: string) => void;
}

function formatOperationLabel(type: ProofInstruction['type']): string {
  switch (type) {
    case 'DEFINE_POINT':
      return 'Point';
    case 'DRAW_SEGMENT':
      return 'Line';
    case 'DRAW_CIRCLE':
      return 'Compass';
    case 'INTERSECT_CIRCLES':
    case 'INTERSECT_LINE_CIRCLE':
    case 'INTERSECT_LINES':
      return 'Intersect';
    case 'HIGHLIGHT_POLYGON':
      return 'Polygon';
    case 'ASSERT_EQUAL':
      return 'Verify';
  }
}

/**
 * Layer 3 — Synchronized Proof Algorithm Step List.
 * Displays each Euclidean construction step in execution order, highlights the active step
 * during playback, displays verified geometric invariants, and renders clickable prerequisite
 * badges that jump directly to prior Definitions, Postulates, Common Notions, or Propositions.
 */
export function AlgorithmStepList({
  proof,
  execution,
  activeStepIndex,
  onSelectStep,
  onJumpToNode,
}: AlgorithmStepListProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const activeItemRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const container = listRef.current;
    const item = activeItemRef.current;
    if (!container || !item) {
      return;
    }
    const itemTop = item.offsetTop;
    const itemBottom = itemTop + item.offsetHeight;
    if (itemTop < container.scrollTop) {
      container.scrollTop = itemTop;
    } else if (itemBottom > container.scrollTop + container.clientHeight) {
      container.scrollTop = itemBottom - container.clientHeight;
    }
  }, [proof.id, activeStepIndex]);

  const assertionsByStepId = useMemo(() => {
    const map = new Map<string, AssertionRecord>();
    const lastTrace =
      execution.steps.length > 0 ? execution.steps[execution.steps.length - 1] : null;
    if (lastTrace) {
      for (const record of lastTrace.scene.assertions) {
        map.set(record.stepId, record);
      }
    }
    return map;
  }, [execution]);

  return (
    <section className="algorithm-list-card" aria-label="Euclidean Proof Algorithm Steps">
      <div className="algorithm-list-header">
        <h3 className="algorithm-list-title">
          Construction Algorithm ({proof.steps.length} steps)
        </h3>
        {assertionsByStepId.size > 0 ? (
          <span className="algorithm-verified-summary">
            ✓ {assertionsByStepId.size} verified invariants
          </span>
        ) : null}
      </div>

      <div ref={listRef} className="algorithm-steps">
        {proof.steps.map((step, idx) => {
          const isFailed = !execution.ok && execution.failedStepIndex === idx;
          const isActive = idx === activeStepIndex;
          const isCompleted = activeStepIndex >= 0 && idx < activeStepIndex && !isFailed;
          const assertion = assertionsByStepId.get(step.id);

          const statusClass = isFailed
            ? ' is-failed'
            : isActive
              ? ' is-active'
              : isCompleted
                ? ' is-completed'
                : ' is-pending';

          return (
            <div
              key={step.id}
              ref={isActive ? activeItemRef : null}
              role="button"
              tabIndex={0}
              aria-current={isActive ? 'step' : undefined}
              className={`algorithm-step-row${statusClass}`}
              onClick={() => onSelectStep(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  onSelectStep(idx);
                }
              }}
            >
              <div className="algorithm-step-index">{idx + 1}</div>
              <div className="algorithm-step-body">
                <div className="algorithm-step-top">
                  <span className={`op-tag op-${step.type.toLowerCase()}`}>
                    {formatOperationLabel(step.type)}
                  </span>
                  {step.dependsOnNodeId ? (
                    <button
                      type="button"
                      className="prereq-badge-btn"
                      title={`Jump to ${step.dependsOnNodeId}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onJumpToNode(step.dependsOnNodeId!);
                      }}
                    >
                      ↗ {step.justification ?? step.dependsOnNodeId}
                    </button>
                  ) : step.justification ? (
                    <span className="prereq-static-tag">{step.justification}</span>
                  ) : null}
                  {assertion ? (
                    <span className="assertion-pass-tag">
                      ✓ {assertion.leftValue.toFixed(2)} = {assertion.rightValue.toFixed(2)}
                    </span>
                  ) : null}
                </div>
                <p className="algorithm-step-desc">{step.description}</p>
                {isFailed ? (
                  <p className="algorithm-step-error">Error: {execution.error}</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

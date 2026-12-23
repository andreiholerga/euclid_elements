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
 * Presents Euclidean construction steps in a calm, scannable list with concise operation pills,
 * subtle inline verification checks, and clickable prerequisite jump links.
 */
export function AlgorithmStepList({
  proof,
  execution,
  activeStepIndex,
  onSelectStep,
  onJumpToNode,
}: AlgorithmStepListProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const activeItemRef = useRef<HTMLLIElement | null>(null);

  useEffect(() => {
    const container = listRef.current;
    const item = activeItemRef.current;
    if (!container || !item) {
      return;
    }
    const containerRect = container.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    if (itemRect.top < containerRect.top) {
      container.scrollTop -= containerRect.top - itemRect.top + 8;
    } else if (itemRect.bottom > containerRect.bottom) {
      container.scrollTop += itemRect.bottom - containerRect.bottom + 8;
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
    <section className="algorithm-list-panel" aria-label="Euclidean Proof Algorithm Steps">
      <div className="algorithm-list-header">
        <h3 className="algorithm-list-title">Construction Steps</h3>
        <div className="algorithm-list-meta">
          <span className="algorithm-step-count">{proof.steps.length} steps</span>
          {assertionsByStepId.size > 0 ? (
            <span className="algorithm-verified-summary" title="Verified geometric invariants">
              ✓ {assertionsByStepId.size} verified
            </span>
          ) : null}
        </div>
      </div>

      {proof.steps.length === 0 ? (
        <p className="algorithm-empty">No construction steps defined.</p>
      ) : (
        <ol ref={listRef} className="algorithm-steps">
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
              <li
                key={step.id}
                ref={isActive ? activeItemRef : null}
                className="algorithm-step-item"
              >
                <div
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
                  <span className="algorithm-step-num" aria-hidden="true">
                    {idx + 1}
                  </span>
                  <div className="algorithm-step-content">
                    <p className="algorithm-step-desc">{step.description}</p>
                    <div className="algorithm-step-meta">
                      <span className={`op-pill op-${step.type.toLowerCase()}`}>
                        {formatOperationLabel(step.type)}
                      </span>
                      {step.dependsOnNodeId ? (
                        <button
                          type="button"
                          className="prereq-link-pill"
                          title={`Jump to ${step.dependsOnNodeId}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            onJumpToNode(step.dependsOnNodeId!);
                          }}
                        >
                          {step.justification ?? step.dependsOnNodeId} ↗
                        </button>
                      ) : step.justification ? (
                        <span className="prereq-note">{step.justification}</span>
                      ) : null}
                      {assertion ? (
                        <span
                          className="assertion-pill"
                          title={`Verified equality: ${assertion.leftValue.toFixed(2)} = ${assertion.rightValue.toFixed(2)}`}
                        >
                          ✓ {assertion.leftValue.toFixed(2)} = {assertion.rightValue.toFixed(2)}
                        </span>
                      ) : null}
                    </div>
                    {isFailed ? (
                      <p className="algorithm-step-error">Error: {execution.error}</p>
                    ) : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}

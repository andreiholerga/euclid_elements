import { useMemo, useState } from 'react';
import {
  BOOK1_CATALOG,
  buildBook1DAG,
  executeProof,
  getAppMetadata,
} from '../services/index.ts';
import { AppShell } from './AppShell.tsx';

/**
 * Layer 3 — Root Presentation Component coordinating the Master/Detail Book I explorer.
 */
export function App() {
  const metadata = useMemo(() => getAppMetadata(), []);
  const dag = useMemo(() => buildBook1DAG(), []);
  const [selectedId, setSelectedId] = useState<string>('I.1');

  const selectedEntry = useMemo(
    () => BOOK1_CATALOG.find((item) => item.id === selectedId) ?? BOOK1_CATALOG[0],
    [selectedId],
  );

  const execution = useMemo(() => executeProof(selectedEntry), [selectedEntry]);

  return (
    <AppShell
      headerTitle={metadata.name}
      headerSubtitle="Book I Interactive Dependency & Proof Explorer"
      headerActions={<span>v{metadata.version}</span>}
      masterSubHeader={<strong>Book I Dependency Structure ({dag.nodeCount()} entries)</strong>}
      masterContent={
        <div className="tree-list">
          {BOOK1_CATALOG.map((entry) => (
            <button
              key={entry.id}
              type="button"
              className={`tree-list-item${entry.id === selectedEntry.id ? ' is-selected' : ''}`}
              onClick={() => setSelectedId(entry.id)}
            >
              <div className="tree-list-item-top">
                <span className="tree-list-item-id">{entry.id}</span>
                <span className={`badge badge-${entry.category}`}>{entry.category}</span>
              </div>
              <span className="tree-list-item-title">{entry.title}</span>
            </button>
          ))}
        </div>
      }
      masterSubFooter={
        <span>
          Selected: <strong>{selectedEntry.id}</strong> · {dag.edgeCount()} dependency edges
        </span>
      }
      detailContent={
        <article className="detail-card">
          <span className={`badge badge-${selectedEntry.category}`}>{selectedEntry.category}</span>
          <h2 className="detail-heading">{selectedEntry.title}</h2>
          <p className="detail-statement">{selectedEntry.statement}</p>
          <p>
            Steps executed: <strong>{execution.ok ? execution.steps.length : 0}</strong>
          </p>
        </article>
      }
      footerLeft={<span>Euclid&apos;s Elements — Book I Foundations through Proposition I.48</span>}
      footerRight={<span>From-Scratch Euclidean Geometry &amp; DAG Engine</span>}
    />
  );
}

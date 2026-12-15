import { getAppMetadata } from '../services/index.ts';

/**
 * Layer 3 — Root Presentation Component (thin UI shell).
 */
export function App() {
  const metadata = getAppMetadata();

  return (
    <main style={{ fontFamily: 'system-ui, sans-serif', padding: '2rem' }}>
      <h1>{metadata.name}</h1>
      <p>Version {metadata.version}</p>
    </main>
  );
}

/**
 * Layer 2 — Application Services, Validation & Proof Engine.
 * Depends only on Layer 1 (`core`), never on Layer 3 (`ui`).
 *
 * @module services
 */

/**
 * Metadata describing the application version and layer status.
 */
export interface AppMetadata {
  readonly name: string;
  readonly version: string;
}

/**
 * Returns static metadata for the Euclid's Elements explorer.
 *
 * @returns Application name and semantic version.
 */
export function getAppMetadata(): AppMetadata {
  return {
    name: "Euclid's Elements",
    version: '0.1.0',
  };
}

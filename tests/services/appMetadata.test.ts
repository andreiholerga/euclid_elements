import { describe, expect, it } from 'vitest';
import { getAppMetadata } from '../../src/services/appMetadata.ts';

describe('services/appMetadata', () => {
  it('returns valid application metadata', () => {
    const meta = getAppMetadata();
    expect(meta.name).toContain("Euclid's Elements");
    expect(meta.version).toMatch(/^\d+\.\d+\.\d+$/);
  });
});

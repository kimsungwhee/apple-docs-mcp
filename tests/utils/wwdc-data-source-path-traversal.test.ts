/**
 * Regression tests for path traversal in bundled WWDC data loading (issue #56).
 *
 * The loaders interpolate user-controlled identifiers into relative file
 * paths. Without a containment guard, values like "../" escape the data
 * directory and read arbitrary JSON files reachable by the server process.
 * These tests exercise the guard directly as a pure function, so they are not
 * affected by the global getWWDCDataDirectory mock in tests/setup.ts.
 */

import { describe, it, expect } from '@jest/globals';
import path from 'path';
import { resolveBundledPath } from '../../src/utils/wwdc-data-source.js';

const ROOT = path.resolve('/bundled/data/wwdc');

describe('resolveBundledPath containment guard', () => {
  it('allows a normal bundled file path', () => {
    expect(resolveBundledPath(ROOT, 'videos/2024-101.json')).toBe(
      path.join(ROOT, 'videos/2024-101.json')
    );
  });

  it('allows the root itself', () => {
    expect(resolveBundledPath(ROOT, '.')).toBe(ROOT);
  });

  it('rejects a .. traversal that escapes the root', () => {
    // Issue #56 PoC shape: year="..", videoId="x/../../../pwned"
    expect(() => resolveBundledPath(ROOT, 'videos/..-x/../../../pwned.json')).toThrow(
      'Invalid WWDC data path'
    );
  });

  it('rejects an absolute path outside the root', () => {
    expect(() => resolveBundledPath(ROOT, '/etc/passwd')).toThrow(
      'Invalid WWDC data path'
    );
  });

  it('rejects a sibling directory with a similar prefix', () => {
    // "/bundled/data/wwdc-evil" must not pass as inside "/bundled/data/wwdc"
    expect(() => resolveBundledPath(ROOT, '../wwdc-evil/secret.json')).toThrow(
      'Invalid WWDC data path'
    );
  });
});

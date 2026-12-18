/**
 * Tests for WWDC schema validation, including the "no filter" sentinels
 * preserved by the path-traversal fix (issue #56).
 */

import { describe, it, expect } from '@jest/globals';
import {
  listWWDCVideosSchema,
  browseWWDCTopicsSchema,
  getWWDCVideoSchema,
} from '../../src/schemas/wwdc.schemas.js';

describe('WWDC filter sentinels', () => {
  it('accepts empty year as "no filter"', () => {
    expect(listWWDCVideosSchema.parse({ year: '' }).year).toBeUndefined();
  });

  it('accepts "all" year as "no filter"', () => {
    expect(listWWDCVideosSchema.parse({ year: 'all' }).year).toBeUndefined();
  });

  it('accepts a normal 4-digit year', () => {
    expect(listWWDCVideosSchema.parse({ year: '2024' }).year).toBe('2024');
  });

  it('still rejects a traversal year', () => {
    expect(() => listWWDCVideosSchema.parse({ year: '../../..' })).toThrow();
  });

  it('accepts empty topicId as "no filter"', () => {
    expect(browseWWDCTopicsSchema.parse({ topicId: '' }).topicId).toBeUndefined();
  });

  it('still rejects a traversal topicId', () => {
    expect(() => browseWWDCTopicsSchema.parse({ topicId: '../../pwned' })).toThrow();
  });
});

describe('WWDC required identifier fields', () => {
  it('rejects traversal values for a required videoId', () => {
    expect(() =>
      getWWDCVideoSchema.parse({ year: '2024', videoId: '../pwned' })
    ).toThrow();
  });

  it('accepts a normal required identifier', () => {
    const parsed = getWWDCVideoSchema.parse({ year: '2024', videoId: '101' });
    expect(parsed.year).toBe('2024');
    expect(parsed.videoId).toBe('101');
  });
});

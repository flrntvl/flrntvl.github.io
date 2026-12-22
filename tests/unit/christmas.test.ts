import { describe, expect, it } from 'vitest';

import { isChristmasSeason } from '../../src/lib/christmas';

describe('isChristmasSeason', () => {
  // No time zone in these dates: read on the local clock, like the visitor's.
  it.each([
    ['2026-11-30T23:59:59', false],
    ['2026-12-01T00:00:00', true],
    ['2026-12-31T23:59:59', true],
    ['2027-01-01T00:00:00', false],
    ['2031-12-15T12:00:00', true],
    ['2031-06-15T12:00:00', false],
  ])('%s → %s', (date, expected) => {
    expect(isChristmasSeason(new Date(date))).toBe(expected);
  });
});

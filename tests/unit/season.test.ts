import { describe, expect, it } from 'vitest';

import { getSeason } from '../../src/lib/season';

describe('getSeason', () => {
  // No time zone in these dates: read on the local clock, like the visitor's.
  it.each([
    ['2026-11-30T23:59:59', undefined],
    ['2026-12-01T00:00:00', 'christmas'],
    ['2026-12-31T23:59:59', 'christmas'],
    ['2027-01-01T00:00:00', 'new-year'],
    ['2027-01-01T23:59:59', 'new-year'],
    ['2027-01-02T00:00:00', undefined],
    ['2027-02-01T12:00:00', undefined],
    ['2031-12-15T12:00:00', 'christmas'],
    ['2032-01-01T12:00:00', 'new-year'],
  ])('%s → %s', (date, expected) => {
    expect(getSeason(new Date(date))).toBe(expected);
  });
});

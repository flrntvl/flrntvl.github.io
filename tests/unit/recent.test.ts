import { describe, expect, it } from 'vitest';

import { sortRecent } from '../../src/lib/recent';

const d = (iso: string) => new Date(`${iso}T00:00:00Z`);

describe('sortRecent', () => {
  it('sorts all kinds together by their last change', () => {
    const items = sortRecent(
      [
        { kind: 'article', entry: 'a', dates: { date: d('2026-10-01') } },
        { kind: 'project', entry: 'p', dates: { date: d('2026-09-01'), updated: d('2026-12-01') } },
        { kind: 'cheatsheet', entry: 'c', dates: { updated: d('2026-11-01') } },
      ],
      10,
    );
    expect(items.map((i) => i.entry)).toEqual(['p', 'c', 'a']);
    expect(items[0].date).toEqual(d('2026-12-01'));
  });

  it('leaves out entries without a date and keeps at most `limit` entries', () => {
    const items = sortRecent(
      [
        { kind: 'project', entry: 'undated', dates: {} },
        { kind: 'article', entry: 'a', dates: { date: d('2026-01-01') } },
        { kind: 'article', entry: 'b', dates: { date: d('2026-02-01') } },
      ],
      1,
    );
    expect(items.map((i) => i.entry)).toEqual(['b']);
  });
});

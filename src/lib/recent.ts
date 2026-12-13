/*
 * Home feed: articles, projects and cheatsheets in one list, most recently changed first.
 */

export type Kind = 'article' | 'project' | 'cheatsheet';

export interface Dated {
  /** First publication. */
  date?: Date;
  /** Last change (articles, projects) or last check of the commands (cheatsheets). */
  updated?: Date;
}

export interface RecentItem<T> {
  kind: Kind;
  entry: T;
  /** Date shown and sorted on: the last change, or the publication. */
  date: Date;
  /** True when `date` is a change after the first publication. */
  isUpdate: boolean;
}

/**
 * Keeps the entries that have a date, sorted from the most recent change to the oldest.
 * Entries without any date (a project page without `date`) are left out: there is nothing to sort them on.
 */
export function sortRecent<T>(items: { kind: Kind; entry: T; dates: Dated }[], limit: number): RecentItem<T>[] {
  return items
    .flatMap(({ kind, entry, dates }) => {
      const date = dates.updated ?? dates.date;
      if (!date) return [];
      const isUpdate = Boolean(dates.updated && dates.date && dates.updated.valueOf() > dates.date.valueOf());
      return [{ kind, entry, date, isUpdate }];
    })
    .sort((a, b) => b.date.valueOf() - a.date.valueOf())
    .slice(0, limit);
}

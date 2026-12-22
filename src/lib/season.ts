export type Season = 'christmas' | 'new-year';

// Date.getMonth() counts from 0: January is 0, December is 11.
const JANUARY = 0;
const DECEMBER = 11;

/** Season to celebrate on that day, any year: all of December, then 1 January. On the clock of the visitor. */
export function getSeason(date: Date): Season | undefined {
  if (date.getMonth() === DECEMBER) {
    return 'christmas';
  }
  return date.getMonth() === JANUARY && date.getDate() === 1 ? 'new-year' : undefined;
}

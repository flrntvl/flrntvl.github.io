/** Date.getMonth() counts from 0: January is 0, December is 11. */
const DECEMBER = 11;

/** Whole month of December, any year, on the clock of the visitor. */
export function isChristmasSeason(date: Date): boolean {
  return date.getMonth() === DECEMBER;
}

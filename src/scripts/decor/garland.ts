/* Garland under the header: small square lights on a wire, a sprite at each point it hangs from. */
import { CELL, cells, shape, stamp } from '../../lib/pixel-art';
import type { Season } from '../../lib/season';
import { SMALL, noise } from './pixels';

const LIGHT = ['.k.', 'lbb', 'bbb', 'bbd'];
const GLOW = ['.hhh.', 'h...h', 'h...h', 'h...h', '.hhh.'];
const HOLLY = [
  '.......rrr.rrr.......',
  '..g.g..rRr.rRr..g.g..',
  '.gGGGggrrr.rrrggGGGg.',
  '.gGGGGGggrrrggGGGGGg.',
  'ggGgggggGrRrGgggggGgg',
  '.gGGGGGggrrrggGGGGGg.',
  'gGGGGgg..ggg..ggGGGGg',
  'ggg.gg..gGGGg..gg.ggg',
  'g........gGg........g',
  '..........g..........',
];
const GOLD_STAR = [
  '.....a.....',
  '.....a.....',
  '....aAa....',
  '....aAa....',
  'aaaaAAAaaaa',
  '.aAAAAAAAe.',
  '..aAAAAAe..',
  '..aAAAAAe..',
  '.aAAAeAAAe.',
  '.aAee.eeAe.',
  '.ee.....ee.',
];

const STYLES: Record<Season, { lights: string[]; knot: string[] }> = {
  christmas: { lights: ['red', 'gold', 'green'], knot: HOLLY },
  'new-year': { lights: ['gold', 'silver'], knot: GOLD_STAR },
};

export function garland(width: number, season: Season): string {
  const { lights, knot } = STYLES[season];
  const columns = Math.ceil(width / CELL);
  const swags = Math.max(2, Math.round(width / 270));
  const swagWidth = columns / swags;
  const lightsPerSwag = Math.max(3, Math.round((swagWidth * CELL) / 30) - 1);
  const sag = width < SMALL ? 6 : 9;
  const wireRow = (x: number) => {
    const t = (x / swagWidth) % 1;
    // One swag out of two hangs a little lower: less mechanical.
    return Math.round(4 * (sag + (Math.floor(x / swagWidth) % 2)) * t * (1 - t));
  };

  let wire = '';
  for (let x = 0; x < columns; x++) {
    const [from, to] = [wireRow(x), wireRow(x + 1)];
    wire += cells(x, Math.min(from, to), 1, Math.abs(to - from) || 1);
  }

  let bulbs = '';
  for (let i = 0; i < swags * lightsPerSwag; i++) {
    const swag = Math.floor(i / lightsPerSwag);
    const x = Math.round((swag + ((i % lightsPerSwag) + 1) / (lightsPerSwag + 1)) * swagWidth);
    const y = wireRow(x) + 1;
    bulbs += `<g class="light light-${lights[i % lights.length]}"><g class="glow">${stamp(GLOW, x - 2, y)}</g>${stamp(LIGHT, x - 1, y)}</g>`;
  }

  let knots = '';
  for (let swag = 1; swag < swags; swag++) {
    knots += stamp(knot, Math.round(swag * swagWidth) - Math.floor(knot[0].length / 2), -Math.floor(knot.length / 3));
  }
  return shape('g', wire) + bulbs + knots;
}

/** At each beat about one light in five goes out, never the same one twice in a row: at most one blink every 1.4 s. */
export const BEAT = 700;
export const goesOut = (light: number, beat: number) => {
  const low = (b: number) => noise(light * 31 + b * 7) < 0.3;
  return low(beat) && !low(beat - 1);
};

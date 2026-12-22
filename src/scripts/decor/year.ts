/* The new year in golden digits. */
import { cells, shape } from '../../lib/pixel-art';

/** 0 to 9, 6 × 7 blocks. */
export const DIGITS = [
  ['.####.', '##..##', '##..##', '##..##', '##..##', '##..##', '.####.'],
  ['..##..', '.###..', '..##..', '..##..', '..##..', '..##..', '.####.'],
  ['.####.', '##..##', '....##', '...##.', '..##..', '.##...', '######'],
  ['.####.', '##..##', '....##', '..###.', '....##', '##..##', '.####.'],
  ['...##.', '..###.', '.####.', '##.##.', '######', '...##.', '...##.'],
  ['######', '##....', '#####.', '....##', '....##', '##..##', '.####.'],
  ['.####.', '##....', '#####.', '##..##', '##..##', '##..##', '.####.'],
  ['######', '....##', '...##.', '...##.', '..##..', '..##..', '..##..'],
  ['.####.', '##..##', '##..##', '.####.', '##..##', '##..##', '.####.'],
  ['.####.', '##..##', '##..##', '.#####', '....##', '....##', '.####.'],
];

/** Digits planted in the snow, each at the height of the ground under it. */
export function yearSign(year: number, column: number, size: number, ground: (column: number) => number): string {
  const tones: Record<string, string> = { a: '', A: '', e: '', cap: '' };
  [...String(year)].forEach((digit, i) => {
    const left = column + i * 7 * size;
    // On the highest point of the snow under the digit, one cell deep: its base stays visible.
    const top = Math.min(...Array.from({ length: 6 * size }, (_, x) => ground(left + x))) - 7 * size + 1;
    const filled = (x: number, y: number) =>
      DIGITS[Number(digit)][Math.floor(y / size)]?.[Math.floor(x / size)] === '#';
    for (let y = 0; y < 7 * size; y++) {
      for (let x = 0; x < 6 * size; x++) {
        if (filled(x, y)) {
          const shaded = !filled(x + 1, y) || !filled(x, y + 1);
          const lit = !filled(x - 1, y) || !filled(x, y - 1);
          tones[shaded ? 'e' : lit ? 'a' : 'A'] += cells(left + x, top + y);
          // Snow settled on what faces the sky.
          if (y === 0) {
            tones.cap += cells(left + x, top - 1);
          }
        }
      }
    }
  });
  const paths = Object.entries(tones).map(([tone, d]) => shape(tone, d));
  return `<g data-year="${year}">${paths.join('')}</g>`;
}

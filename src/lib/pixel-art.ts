/** Side of a cell, in SVG units. */
export const CELL = 2;

/** Rectangle of cells as a piece of SVG path. */
export const cells = (column: number, row: number, width = 1, height = 1) =>
  `M${column * CELL} ${row * CELL}h${width * CELL}v${height * CELL}h${-width * CELL}z`;

export const shape = (name: string, d: string) => `<path class="px-${name}" d="${d}"/>`;

/**
 * Draws a sprite, its top left corner at the given cell: one character per cell, "." for an empty
 * one, each other letter a color. One path per color, styled by its class (px-r, px-g…).
 */
export function stamp(sprite: string[], column: number, row: number): string {
  const paths = new Map<string, string>();
  sprite.forEach((line, y) =>
    [...line].forEach((color, x) => {
      if (color !== '.') {
        paths.set(color, (paths.get(color) ?? '') + cells(column + x, row + y));
      }
    }),
  );
  return [...paths].map(([color, d]) => shape(color, d)).join('');
}

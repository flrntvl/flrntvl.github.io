/* Snowy city above the footer, windows lit, with the new year in golden digits in front of it. */
import { CELL, cells, shape } from '../../lib/pixel-art';
import { SMALL, noise } from './pixels';
import { yearSign } from './year';

const CITY_HEIGHT = 110;
/** Width of the four digits, in blocks (year.ts). */
const YEAR_WIDTH = 27;

type Roof = 'flat' | 'gable' | 'mansard' | 'clock';
/** Distance from the edge of the screen (negative: cut by it), then size of the walls, in cells. */
type House = [offset: number, width: number, height: number, roof: Roof];

// Tall houses in the margins only: the middle stays low, under the feed.
const LEFT: House[] = [
  [-4, 20, 22, 'mansard'],
  [17, 14, 29, 'flat'],
  [32, 17, 16, 'gable'],
  [50, 20, 21, 'mansard'],
  [71, 13, 13, 'gable'],
];
const RIGHT: House[] = [
  [-3, 18, 20, 'gable'],
  [16, 21, 24, 'mansard'],
  [38, 13, 36, 'clock'],
  [52, 18, 17, 'gable'],
  [71, 22, 22, 'mansard'],
  [94, 14, 14, 'flat'],
];
const LEFT_SMALL: House[] = [
  [-6, 14, 18, 'mansard'],
  [9, 11, 12, 'gable'],
];
const RIGHT_SMALL: House[] = [
  [-3, 14, 15, 'gable'],
  [12, 11, 26, 'clock'],
  [24, 15, 17, 'mansard'],
];

/** Collects the cells of a layer, one path per color; the colors are painted in the given order. */
function layer(colors: string[]) {
  const paths = new Map(colors.map((color) => [color, '']));
  return {
    fill(color: string, x: number, y: number, width = 1, height = 1) {
      if (width > 0 && height > 0) {
        paths.set(color, paths.get(color) + cells(x, y, width, height));
      }
    },
    toString: () => [...paths].map(([color, d]) => shape(color, d)).join(''),
  };
}
type Fill = ReturnType<typeof layer>['fill'];

/** Each roof is drawn from the top left corner of the walls. */
const ROOFS: Record<Roof, (fill: Fill, x: number, top: number, width: number) => void> = {
  // With a chimney and a TV aerial.
  flat(fill, x, top, width) {
    fill('roof', x - 1, top - 1, width + 2, 2);
    fill('roof-snow', x - 1, top - 2, width + 2);
    fill('roof', x + 2, top - 6, 3, 4);
    fill('roof-snow', x + 2, top - 7, 3);
    fill('roof', x + width - 4, top - 11, 1, 9);
    fill('roof', x + width - 6, top - 11, 5);
    fill('roof', x + width - 5, top - 9, 3);
  },
  gable(fill, x, top, width) {
    const height = Math.ceil((width + 2) / 2);
    fill('roof', x + width - 5, top - height + 1, 3, height - 2);
    fill('roof-snow', x + width - 5, top - height, 3);
    for (let row = 0; row < height; row++) {
      const left = x - 1 + row;
      const span = width + 2 - 2 * row;
      fill('roof', left, top - 1 - row, span);
      fill('roof-snow', left, top - 2 - row, 2);
      fill('roof-snow', left + span - 2, top - 2 - row, 2);
    }
  },
  // With dormer windows.
  mansard(fill, x, top, width) {
    const height = 7;
    fill('roof', x + 3, top - height - 4, 4, 4);
    fill('roof-snow', x + 3, top - height - 5, 4);
    for (let row = 0; row < height; row++) {
      const inset = Math.floor(row / 2);
      fill('roof', x - 1 + inset, top - 1 - row, width + 2 - 2 * inset);
    }
    fill('roof-snow', x + 2, top - height - 1, width - 4);
    fill('roof-snow', x - 1, top - 1, width + 2);
    for (let left = x + 4; left < x + width - 5; left += 6) {
      fill('wall', left - 1, top - 6, 4, 5);
      fill('roof-snow', left - 1, top - 7, 4);
      fill(noise(left) > 0.35 ? 'window-lit' : 'window', left, top - 5, 2, 3);
    }
  },
  // Spire with a flag, and a clock at midnight.
  clock(fill, x, top, width) {
    fill('roof', x - 1, top - 1, width + 2, 2);
    fill('roof-snow', x - 1, top - 2, width + 2);
    for (let row = 0; row < width; row++) {
      const inset = Math.floor(row / 2) + 1;
      fill('roof', x + inset, top - 3 - row, width - 2 * inset);
      if (row % 2 === 0 && width > 2 * inset) {
        fill('roof-snow', x + inset, top - 3 - row);
      }
    }
    const middle = x + Math.floor(width / 2);
    const tip = top - 2 - width;
    fill('A', middle, tip - 4, 1, 6);
    fill('A', middle, tip - 4, 4);
    fill('A', middle, tip - 3, 3);

    const radius = Math.floor(width / 3);
    const center = top + 6;
    for (let dy = -radius; dy <= radius; dy++) {
      for (let dx = -radius; dx <= radius; dx++) {
        const distance = Math.hypot(dx, dy);
        if (distance < radius + 0.4) {
          fill(distance > radius - 0.7 ? 'e' : 'clock', middle + dx, center + dy);
        }
      }
    }
    fill('clock-hand', middle, center - radius + 1, 1, radius);
  },
};

function house(fill: Fill, x: number, base: number, width: number, height: number, roof: Roof) {
  const top = base - height;
  fill('wall', x, top, width, height);
  fill('wall-shade', x + width - 2, top, 2, height);
  ROOFS[roof](fill, x, top, width);

  const span = Math.floor((width - 3) / 4) * 4 - 2;
  const first = x + Math.floor((width - span) / 2);
  for (let y = top + (roof === 'clock' ? 13 : 3); y < base - 5; y += 5) {
    for (let left = first; left < first + span; left += 4) {
      fill(noise(left * 1.7 + y * 5.3) > 0.42 ? 'window-lit' : 'window', left, y, 2, 3);
    }
  }
}

export function city(width: number, year: number): string {
  const small = width < SMALL;
  const scale = small ? 0.7 : 1;
  const columns = Math.ceil(width / CELL);
  const bottom = CITY_HEIGHT / CELL;
  const groundAt = (column: number) => {
    const x = (column + 0.5) * CELL;
    const snow = scale * (13 + 5 * Math.sin(x / 210 + 0.6) + 2 * Math.sin(x / 93 + 2));
    return Math.floor((CITY_HEIGHT - snow) / CELL);
  };

  // In the gap between the houses, never on them.
  const digitSize = small ? 2 : 3;
  const yearColumn = small
    ? Math.max(24, Math.round((columns - YEAR_WIDTH * digitSize) / 2) - 8)
    : Math.max(92, Math.round((width * 0.19) / CELL));
  const behindYear = (column: number) => column >= yearColumn - 2 && column <= yearColumn + YEAR_WIDTH * digitSize + 1;

  const far = layer(['city-far', 'hill-far', 'window-far']);
  for (let x = -3, i = 0; x < columns; i++) {
    const span = 9 + Math.floor(noise(i + 3) * 10);
    const nearEdge = Math.abs((x + span / 2) / columns - 0.5) * 2;
    const height = Math.round(scale * (15 + noise(i + 40) * 9 + nearEdge * 9));
    const top = bottom - height;
    far.fill('city-far', x, top, span, height);
    if (noise(i + 80) > 0.55) {
      for (let row = 1; row * 2 < span; row++) {
        far.fill('city-far', x + row, top - row, span - 2 * row);
      }
    } else {
      far.fill('hill-far', x, top - 1, span);
      if (noise(i + 90) > 0.5) {
        far.fill('city-far', x + 2, top - 4, 2, 3);
      }
    }
    for (let y = top + 3; y < bottom - 8; y += 4) {
      for (let left = x + 2; left < x + span - 2; left += 3) {
        // Every light behind the golden digits is out: they would be hard to read.
        if (!behindYear(left) && noise(left * 3.1 + y * 7.7) > 0.8) {
          far.fill('window-far', left, y, 1, 2);
        }
      }
    }
    x += span;
  }

  const near = layer([
    'roof',
    'wall',
    'wall-shade',
    'window',
    'window-lit',
    'roof-snow',
    'clock',
    'e',
    'clock-hand',
    'A',
  ]);
  const build = (x: number, [, span, height, roof]: House) => {
    // Two cells deep in the snow, so that the slope leaves no gap under the walls.
    const base = Math.max(groundAt(Math.max(0, x)), groundAt(Math.min(columns, x + span))) + 2;
    house(near.fill, x, base, span, height, roof);
  };
  (small ? LEFT_SMALL : LEFT).forEach((item) => build(item[0], item));
  (small ? RIGHT_SMALL : RIGHT).forEach((item) => build(columns - item[0] - item[1], item));

  const snow = layer(['hill', 'rim']);
  for (let column = 0; column < columns; column++) {
    const row = groundAt(column);
    snow.fill('hill', column, row, 1, bottom - row);
    snow.fill('rim', column, row);
  }

  return `${far}${near}${yearSign(year, yearColumn, digitSize, groundAt)}${snow}`;
}

/* Snowy hills above the footer, with firs and a star on the tallest one. */
import { CELL, cells, shape, stamp } from '../../lib/pixel-art';
import { SMALL } from './pixels';

const STAR = ['...s...', '..sss..', 'sssssss', '.sssss.', '..sss..', '.ss.ss.', '.s...s.'];

/** Three tiers with drooping branches: base at (0, 0), 100 units tall. */
const FIR =
  'M0-100C4-88 11-77 20-69C15-68 12-68 9-69C14-57 22-46 32-38C26-36 20-36 14-38C20-25 30-14 42-7C28-2 14-3 4-4V6H-4V-4C-14-3-28-2-42-7C-30-14-20-25-14-38C-20-36-26-36-32-38C-22-46-14-57-9-69C-12-68-15-68-20-69C-11-77-4-88 0-100Z';

const HILLS_HEIGHT = 110;

/** Position (share of the width), height in px, on the back hill or not. */
type Fir = [position: number, height: number, far: boolean];
const FIRS: Fir[] = [
  [0.055, 50, true],
  [0.082, 68, false],
  [0.108, 42, true],
  [0.8, 40, true],
  [0.862, 54, true],
  [0.888, 78, false],
  [0.918, 58, false],
  [0.945, 44, true],
];
const FIRS_SMALL: Fir[] = [
  [0.07, 36, true],
  [0.8, 44, true],
  [0.9, 58, false],
  [0.97, 38, true],
];

export function hills(width: number): string {
  const small = width < SMALL;
  const scale = small ? 0.7 : 1;
  const front = (x: number) => HILLS_HEIGHT - scale * (17 + 9 * Math.sin(x / 210 + 0.6) + 5 * Math.sin(x / 93 + 2));
  const back = (x: number) => HILLS_HEIGHT - scale * (29 + 10 * Math.sin(x / 260 + 3.4) + 5 * Math.sin(x / 120));

  const bottom = HILLS_HEIGHT / CELL;
  let backHill = '';
  let frontHill = '';
  let rim = '';
  for (let column = 0; column < Math.ceil(width / CELL); column++) {
    const x = (column + 0.5) * CELL;
    const backRow = Math.round(back(x) / CELL);
    const frontRow = Math.floor(front(x) / CELL);
    backHill += cells(column, backRow, 1, bottom - backRow);
    frontHill += cells(column, frontRow, 1, bottom - frontRow);
    rim += cells(column, frontRow);
  }

  const firs = small ? FIRS_SMALL : FIRS;
  const base = ([position, , far]: Fir) => {
    const x = position * width;
    return { x, y: (far ? back(x) : Math.min(back(x), front(x))) + 5 };
  };
  const outline = new Path2D(FIR);
  const context = document.createElement('canvas').getContext('2d');
  const drawFir = (fir: Fir) => {
    const height = fir[1];
    const { x, y } = base(fir);
    const reach = Math.ceil(height / CELL);
    let d = '';
    for (let row = -reach; row <= reach; row++) {
      for (let column = -reach; column <= reach; column++) {
        const unit = (CELL * 100) / height;
        if (context?.isPointInPath(outline, column * unit, row * unit)) {
          d += cells(Math.floor(x / CELL) + column, Math.floor(y / CELL) + row);
        }
      }
    }
    return shape(fir[2] ? 'fir-far' : 'fir', d);
  };

  const tallest = firs.reduce((a, b) => (b[1] > a[1] ? b : a));
  const top = base(tallest);
  const starColumn = Math.floor(top.x / CELL);
  const starRow = Math.floor((top.y - tallest[1] - 1) / CELL);
  let halo = '';
  for (let row = -6; row <= 6; row++) {
    const half = 6 - Math.abs(row);
    halo += cells(starColumn - half, starRow + row, 2 * half + 1);
  }

  const drawFirs = (far: boolean) =>
    firs
      .filter((fir) => fir[2] === far)
      .map(drawFir)
      .join('');
  return [
    drawFirs(true),
    shape('hill-far', backHill),
    drawFirs(false),
    shape('hill', frontHill),
    shape('rim', rim),
    shape('halo', halo),
    stamp(STAR, starColumn - 3, starRow - 3),
  ].join('');
}

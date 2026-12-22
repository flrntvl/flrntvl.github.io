/*
 * Drawings of the Christmas decor: garland under the header, snowy hills above the footer,
 * snow falling behind the text, Santa hats on the theme button and the favicon, small drawings in
 * the home feed. Pixel art on a grid of 2 px cells (1 px for the icons). Colors: tokens.css; styles:
 * components/home/ChristmasDecor.astro.
 */
import { CELL, cells, shape, stamp } from '../lib/pixel-art';

/** Below this width, fewer and smaller elements. */
const SMALL = 700;

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Pseudo-random number from 0 to 1, always the same for a given seed. */
const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

/* ---------- Sprites: one character per cell, each letter a color (see ChristmasDecor.astro) ---------- */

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
const STAR = ['...s...', '..sss..', 'sssssss', '.sssss.', '..sss..', '.ss.ss.', '.s...s.'];
const SUN = [
  '.......rrrr.....',
  '......rRrrrrr...',
  '.....rRrrrrrWW..',
  '.....rrrrrr.WW..',
  '....WWWWWWWW....',
  '....wwwwwwww....',
  '...yyyyyyyyyy...',
  '.y.yyyyyyyyyy.y.',
  '.y.yyyyyyyyyy.y.',
  '...yyyyyyyyyy...',
  '...yyyyyyyyyy...',
  '....yyyyyyyy....',
  '..y..yyyyyy..y..',
  '.y............y.',
  '.......yy.......',
  '.......yy.......',
];
const MOON = [
  '....rrrr........',
  '...rRrrrrr......',
  '..rRrrrrrWW.....',
  '..rrrrrr.WW.....',
  '.WWWWWWWW.......',
  '.wwwwwwww.......',
  '...yyy..........',
  '..yyyy..........',
  '..yyyy..........',
  '..yyyy..........',
  '..yyyyy.........',
  '..yyyyyy........',
  '..yyyyyyy.......',
  '...yyyyyyyyyy...',
  '....yyyyyyyy....',
  '......yyyy......',
];
/** By kind of content (data-kind in FeedRow.astro): a letter, a gift, a candy cane. */
const KINDS: Record<string, string[]> = {
  article: [
    'mmmmmmmmmmmmm',
    'mmWWWWWWWWWmm',
    'mWmWWWWWWWmWm',
    'mWWmWWWWWmWWm',
    'mWWWmrrrmWWWm',
    'mWWWWrrrWWWWm',
    'mWWWWrrrWWWWm',
    'mWWWWWWWWWWWm',
    'mmmmmmmmmmmmm',
  ],
  project: [
    '..yy...yy..',
    '.y..y.y..y.',
    '..yyyyyyy..',
    'rrrrryrrrrr',
    'rRrrryrrrrr',
    '.eeeeyeeee.',
    '.rRrryrrrr.',
    '.rRrryrrrr.',
    '.rrrryrrrr.',
    '.rrrryrrrr.',
    '.rrrryrrrr.',
  ],
  cheatsheet: [
    '..rWWrr..',
    '.rWWrrrW.',
    'rWW...WWr',
    'WWr...Wrr',
    '......rrr',
    '......rrW',
    '......rWW',
    '......WWr',
    '......Wrr',
    '......rrr',
    '......rrW',
    '......rWW',
  ],
};

/** Three tiers with drooping branches: base at (0, 0), 100 units tall. */
const FIR =
  'M0-100C4-88 11-77 20-69C15-68 12-68 9-69C14-57 22-46 32-38C26-36 20-36 14-38C20-25 30-14 42-7C28-2 14-3 4-4V6H-4V-4C-14-3-28-2-42-7C-30-14-20-25-14-38C-20-36-26-36-32-38C-22-46-14-57-9-69C-12-68-15-68-20-69C-11-77-4-88 0-100Z';

/* ---------- Garland ---------- */

function garland(width: number): string {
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

  let lights = '';
  for (let i = 0; i < swags * lightsPerSwag; i++) {
    const swag = Math.floor(i / lightsPerSwag);
    const x = Math.round((swag + ((i % lightsPerSwag) + 1) / (lightsPerSwag + 1)) * swagWidth);
    const y = wireRow(x) + 1;
    lights += `<g class="light light-${(i % 3) + 1}"><g class="glow">${stamp(GLOW, x - 2, y)}</g>${stamp(LIGHT, x - 1, y)}</g>`;
  }

  let holly = '';
  for (let swag = 1; swag < swags; swag++) {
    holly += stamp(HOLLY, Math.round(swag * swagWidth) - 10, -3);
  }
  return shape('g', wire) + lights + holly;
}

/** At each beat about one light in five goes out, never the same one twice in a row: at most one blink every 1.4 s. */
const BEAT = 700;
const goesOut = (light: number, beat: number) => {
  const low = (b: number) => noise(light * 31 + b * 7) < 0.3;
  return low(beat) && !low(beat - 1);
};

/* ---------- Snowy hills ---------- */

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

function hills(width: number): string {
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

/* ---------- Snowfall ---------- */

/** Snow falling in the canvas, drawn in its CSS color. Returns the function that stops it. */
function snowfall(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  if (!context) {
    return () => {};
  }
  const flakes = Array.from({ length: Math.round(Math.min(110, (innerWidth * innerHeight) / 13000)) }, () => {
    // Squared: most flakes are far away, so small, slow and pale.
    const near = Math.random() ** 2;
    return {
      x: Math.random(),
      y: Math.random(),
      size: near > 0.54 ? 2 : 1,
      speed: 26 + near * 44,
      opacity: 0.35 + near * 0.45,
      sway: 6 + Math.random() * 16,
      phase: Math.random() * 2 * Math.PI,
    };
  });
  const style = getComputedStyle(canvas);
  const start = performance.now();
  let frame = requestAnimationFrame(function draw(now) {
    const time = Math.max(0, now - start);
    // One canvas pixel per cell, enlarged by CSS (image-rendering: pixelated).
    const columns = Math.ceil(innerWidth / CELL);
    const rows = Math.ceil(innerHeight / CELL);
    if (canvas.width !== columns || canvas.height !== rows) {
      canvas.width = columns;
      canvas.height = rows;
    }
    context.clearRect(0, 0, columns, rows);
    context.fillStyle = style.color;
    const fadeIn = Math.min(1, time / 1200);
    for (const flake of flakes) {
      const x = flake.x * innerWidth + Math.sin(time / 1700 + flake.phase) * flake.sway;
      const y = ((flake.y * (innerHeight + 20) + (flake.speed * time) / 1000) % (innerHeight + 20)) - 10;
      context.globalAlpha = flake.opacity * fadeIn;
      context.fillRect(Math.round(x / CELL), Math.round(y / CELL), flake.size, flake.size);
    }
    frame = requestAnimationFrame(draw);
  });
  return () => {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}

/* ---------- Icons ---------- */

/** Small drawing before the kind of each item of the home feed. Returns the function that removes them. */
function feedIcons(): () => void {
  const icons = [...document.querySelectorAll<HTMLElement>('[data-kind]')].flatMap((label) => {
    const sprite = KINDS[label.dataset.kind ?? ''];
    if (!sprite) {
      return [];
    }
    // Same width for every kind, so that the labels line up; the drawing stands on the bottom.
    const drawing = stamp(sprite, 0, 12 - sprite.length);
    label.insertAdjacentHTML(
      'afterbegin',
      `<svg class="christmas-icon christmas-kind" width="13" height="12" viewBox="0 0 26 24" aria-hidden="true">${drawing}</svg>`,
    );
    return label.firstElementChild ?? [];
  });
  return () => icons.forEach((icon) => icon.remove());
}

/** Sun and moon with a Santa hat, in place of those of the theme button. Returns the function that removes them. */
function themeIcons(): () => void {
  const icon = (name: string, sprite: string[]) =>
    `<svg class="christmas-icon christmas-${name}" width="16" height="16" viewBox="0 0 32 32" aria-hidden="true">${stamp(sprite, 0, 0)}</svg>`;
  const trigger = document.querySelector('[data-appearance-trigger]');
  trigger?.insertAdjacentHTML('beforeend', icon('sun', SUN) + icon('moon', MOON));
  return () => trigger?.querySelectorAll('.christmas-icon').forEach((element) => element.remove());
}

/**
 * Favicon with a Santa hat. Returns the function that puts the usual one back. Browsers that keep
 * the first icon of a page (Safari) or that use favicon.ico show the usual one.
 */
function favicon(): () => void {
  const link = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
  const usual = link?.getAttribute('href');
  if (!link || !usual) {
    return () => {};
  }
  link.setAttribute('href', '/favicon-christmas.svg?v=1');
  return () => link.setAttribute('href', usual);
}

/* ---------- Page ---------- */

/** Adds the decor to the page. Returns the function that removes it. */
export function showDecor(): () => void {
  const root = document.documentElement;
  const add = <T extends HTMLElement>(parent: Element | null, element: T, name: string): T => {
    element.className = `christmas christmas-${name}`;
    element.setAttribute('aria-hidden', 'true');
    parent?.append(element);
    return element;
  };
  const top = add(document.querySelector('.header'), document.createElement('div'), 'garland');
  const ground = add(document.querySelector('.footer'), document.createElement('div'), 'hills');
  const sky = add(document.body, document.createElement('canvas'), 'snowfall');
  root.dataset.christmas = '';
  const removeThemeIcons = themeIcons();
  const removeFeedIcons = feedIcons();
  const restoreFavicon = favicon();

  let lights: Element[] = [];
  let beat = 0;
  const twinkle = () => lights.forEach((light, i) => light.classList.toggle('off', !calm.matches && goesOut(i, beat)));

  let drawnWidth = 0;
  const draw = () => {
    // Scrolling on a phone hides the address bar and fires "resize": same width, nothing to redraw.
    const width = root.clientWidth;
    if (width === drawnWidth) {
      return;
    }
    drawnWidth = width;
    top.innerHTML = `<svg>${garland(width)}</svg>`;
    ground.innerHTML = `<svg>${hills(width)}</svg>`;
    lights = [...top.querySelectorAll('.light')];
    twinkle();
  };

  // With reduced motion: no snowfall, every light on.
  let stopSnow = () => {};
  const applyMotion = () => {
    stopSnow();
    stopSnow = calm.matches ? () => {} : snowfall(sky);
    twinkle();
  };

  draw();
  applyMotion();
  const timer = setInterval(() => {
    beat++;
    twinkle();
  }, BEAT);
  addEventListener('resize', draw);
  calm.addEventListener('change', applyMotion);

  return () => {
    clearInterval(timer);
    removeEventListener('resize', draw);
    calm.removeEventListener('change', applyMotion);
    stopSnow();
    removeThemeIcons();
    removeFeedIcons();
    restoreFavicon();
    [top, ground, sky].forEach((element) => element.remove());
    delete root.dataset.christmas;
  };
}

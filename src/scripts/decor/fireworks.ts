import { CELL } from '../../lib/pixel-art';
import { SMALL, noise } from './pixels';

const COLORS = ['gold', 'red', 'green', 'silver'] as const;
type Color = (typeof COLORS)[number];

/** Distances in cells, durations in ms, angles in radians. */
type Spark = { angle: number; reach: number; color: Color; seed: number };
type Rocket = { x: number; y: number; start: number; life: number; fall: number; sparks: Spark[] };

/** Time a rocket takes to climb before it bursts. */
const RISE = 900;

const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];

function ring(count: number, reach: number, color: Color, shift = 0): Spark[] {
  return Array.from({ length: count }, (_, i) => ({
    angle: ((i + shift) / count) * 2 * Math.PI,
    reach,
    color,
    seed: Math.random() * 99,
  }));
}

function launch(start: number, onLeft: boolean): Rocket {
  const small = innerWidth < SMALL;
  // On a wide screen, mostly in the margins, one side then the other: the text keeps its calm.
  const anywhere = small || Math.random() < 0.25;
  const x = anywhere ? between(0.1, 0.9) : onLeft ? between(0.02, 0.16) : between(0.84, 0.98);
  const reach = small ? between(26, 38) : between(38, 64);
  const place = { x: (x * innerWidth) / CELL, y: (between(0.16, 0.54) * innerHeight) / CELL, start };

  if (Math.random() < 1 / 3) {
    // Willow: golden, falls slowly.
    return {
      ...place,
      life: 2300,
      fall: 34,
      sparks: [...ring(18, reach, 'gold'), ...ring(12, reach * 0.6, 'gold', 0.5)],
    };
  }
  const color = pick(COLORS);
  const heart = pick(COLORS.filter((other) => other !== color));
  const inner = Math.random() < 0.5 ? ring(16, reach * 0.62, heart, 0.5) : ring(8, reach * 0.3, heart, 0.5);
  return { ...place, life: 1700, fall: 14, sparks: [...ring(24, reach, color), ...inner] };
}

/** Fireworks in the canvas, behind the text. Returns the function that stops them. */
export function fireworks(canvas: HTMLCanvasElement): () => void {
  const context = canvas.getContext('2d');
  if (!context) {
    return () => {};
  }
  const style = getComputedStyle(canvas);
  const start = performance.now();
  // Three to open the show, then one every 1.3 to 3 s.
  let rockets = [launch(0, true), launch(450, false), launch(1000, true)];
  let next = 3400;
  let onLeft = false;

  let frame = requestAnimationFrame(function draw(now) {
    const time = Math.max(0, now - start);
    // One canvas pixel per cell, enlarged by CSS (image-rendering: pixelated).
    const columns = Math.ceil(innerWidth / CELL);
    const rows = Math.ceil(innerHeight / CELL);
    if (canvas.width !== columns || canvas.height !== rows) {
      canvas.width = columns;
      canvas.height = rows;
    }
    if (time > next) {
      rockets.push(launch(time, onLeft));
      onLeft = !onLeft;
      next = time + between(1300, 3000);
    }
    rockets = rockets.filter((rocket) => time < rocket.start + RISE + rocket.life);

    // Read on every frame: the theme may change during the show.
    const colors = new Map(COLORS.map((color) => [color, style.getPropertyValue(`--decor-${color}`)]));
    const halfColumn = parseFloat(style.getPropertyValue('--column')) / 2 / CELL;
    const dot = (x: number, y: number, opacity: number, size = 1) => {
      // Paler behind the text column.
      context.globalAlpha = Math.abs(x - columns / 2) < halfColumn ? opacity * 0.45 : opacity;
      context.fillRect(Math.round(x), Math.round(y), size, size);
    };
    context.clearRect(0, 0, columns, rows);

    for (const rocket of rockets) {
      const age = time - rocket.start;
      if (age < 0) {
        continue;
      }
      if (age < RISE) {
        context.fillStyle = colors.get('gold')!;
        for (let i = 0; i < 7; i++) {
          const progress = Math.max(0, age / RISE - i * 0.018);
          const wobble = i > 2 ? Math.sin(i * 9 + age / 60) * 0.8 : 0;
          dot(rocket.x + wobble, rows - (rows - rocket.y) * (1 - (1 - progress) ** 2), 0.8 - i * 0.1);
        }
        continue;
      }

      const t = (age - RISE) / rocket.life;
      const opacity = t < 0.55 ? 1 : 1 - ((t - 0.55) / 0.45) * 0.75;
      for (const spark of rocket.sparks) {
        // The end crackles: more and more sparks are missing on each frame.
        if (t > 0.6 && noise(spark.seed + Math.floor(age / 90)) < (t - 0.6) * 1.8) {
          continue;
        }
        context.fillStyle = colors.get(spark.color)!;
        // The spark and its trail, from the oldest and palest point.
        for (let i = 4; i >= 0; i--) {
          const p = t - i * 0.028;
          if (p > 0) {
            const spread = (1 - Math.exp(-4.2 * p)) * spark.reach;
            const x = rocket.x + Math.cos(spark.angle) * spread;
            const y = rocket.y + Math.sin(spark.angle) * spread + rocket.fall * p * p;
            dot(x, y, opacity * (1 - i * 0.2), i === 0 && t < 0.5 ? 2 : 1);
          }
        }
      }
    }
    frame = requestAnimationFrame(draw);
  });
  return () => {
    cancelAnimationFrame(frame);
    context.clearRect(0, 0, canvas.width, canvas.height);
  };
}

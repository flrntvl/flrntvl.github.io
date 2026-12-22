import { CELL } from '../../lib/pixel-art';

/** Snow falling in the canvas, drawn in its CSS color. Returns the function that stops it. */
export function snowfall(canvas: HTMLCanvasElement): () => void {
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

/** Below this width, fewer and smaller elements. */
export const SMALL = 700;

/** Pseudo-random number from 0 to 1, always the same for a given seed. */
export const noise = (seed: number) => {
  const value = Math.sin(seed * 127.1 + 11.7) * 43758.5453;
  return value - Math.floor(value);
};

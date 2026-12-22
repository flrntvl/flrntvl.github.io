/*
 * Seasonal decor: garland under the header, snowy hills (Christmas) or a city (New Year) above the
 * footer, and behind the text, snow or fireworks. The icons change too (icons.ts). Colors:
 * tokens.css; styles: components/home/SeasonalDecor.astro.
 */
import type { Season } from '../../lib/season';
import { city } from './city';
import { fireworks } from './fireworks';
import { BEAT, garland, goesOut } from './garland';
import { hills } from './hills';
import { showIcons } from './icons';
import { snowfall } from './snowfall';

const calm = matchMedia('(prefers-reduced-motion: reduce)');

/** Adds the decor to the page; the year is only written at New Year. Returns the function that removes it. */
export function showDecor(season: Season, year: number): () => void {
  const root = document.documentElement;
  const add = <T extends HTMLElement>(parent: Element | null, element: T, name: string): T => {
    element.className = `decor decor-${name}`;
    element.setAttribute('aria-hidden', 'true');
    parent?.append(element);
    return element;
  };
  const top = add(document.querySelector('.header'), document.createElement('div'), 'garland');
  const ground = add(document.querySelector('.footer'), document.createElement('div'), 'ground');
  const sky = add(document.body, document.createElement('canvas'), 'sky');
  root.dataset.decor = season;
  const restoreIcons = showIcons(season);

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
    top.innerHTML = `<svg>${garland(width, season)}</svg>`;
    ground.innerHTML = `<svg>${season === 'new-year' ? city(width, year) : hills(width)}</svg>`;
    lights = [...top.querySelectorAll('.light')];
    twinkle();
  };

  // With reduced motion: nothing in the sky, every light on.
  const animateSky = season === 'new-year' ? fireworks : snowfall;
  let stopSky = () => {};
  const applyMotion = () => {
    stopSky();
    stopSky = calm.matches ? () => {} : animateSky(sky);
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
    stopSky();
    restoreIcons();
    [top, ground, sky].forEach((element) => element.remove());
    delete root.dataset.decor;
  };
}

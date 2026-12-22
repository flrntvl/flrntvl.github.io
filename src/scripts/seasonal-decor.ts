/*
 * Seasonal decor: decides which one shows (Christmas in December, New Year on 1 January), unless
 * the visitor turned it off in the Theme menu of the home page. The favicon changes on every page,
 * since it stands for the whole site; the rest is only on the home page. The drawings are in
 * decor/, only downloaded when needed.
 */
import { getSeason, type Season } from '../lib/season';
import { readSetting, writeSetting } from './appearance';

/** One setting for both decors. Named after the first one: renaming it would lose saved choices. */
const SETTING_KEY = 'christmas-decor';

const settings = document.querySelectorAll<HTMLElement>('[data-decor-setting]');
const toggles = document.querySelectorAll<HTMLButtonElement>('[data-decor-toggle]');
// Kept in memory too: without storage (private mode…), the choice still applies to the current page.
let enabled = readSetting(SETTING_KEY) !== 'off';
let shown: Season | undefined;
let remove = () => {};

// In public/. Browsers that keep the first icon of a page (Safari) or that use favicon.ico show the usual one.
const FAVICONS: Record<Season, string> = {
  christmas: '/favicon-christmas.svg?v=1',
  'new-year': '/favicon-new-year.svg?v=1',
};
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
const usualFavicon = favicon?.getAttribute('href') ?? '';

const wanted = () => (enabled ? getSeason(new Date()) : undefined);

function updateFavicon(): void {
  const season = wanted();
  const href = season ? FAVICONS[season] : usualFavicon;
  // Only on a change: writing the same address again could make the browser reload the icon.
  if (favicon && favicon.getAttribute('href') !== href) {
    favicon.setAttribute('href', href);
  }
}

async function update(): Promise<void> {
  const season = getSeason(new Date());
  settings.forEach((setting) => (setting.hidden = setting.dataset.decorSetting !== season));
  toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(enabled)));
  updateFavicon();

  if (shown !== wanted()) {
    remove();
    remove = () => {};
    shown = undefined;
  }
  // Only the home page has the setting, and the rest of the decor.
  if (!wanted() || settings.length === 0) {
    return;
  }
  const { showDecor } = await import('./decor/show');
  // The answer may have changed during the download, or another call may have drawn the decor.
  const next = wanted();
  if (next && !shown) {
    remove = showDecor(next, new Date().getFullYear());
    shown = next;
  }
}

toggles.forEach((toggle) =>
  toggle.addEventListener('click', () => {
    enabled = !enabled;
    writeSetting(SETTING_KEY, enabled ? 'on' : 'off');
    void update();
  }),
);

void update();
// A page left open follows the calendar: on 1 January at 00:00, the fireworks replace the snow.
setInterval(() => void update(), 30_000);

/*
 * Christmas decor: decides when it shows (all of December, unless the visitor turned it off in the
 * Theme menu of the home page). The favicon changes on every page, since it stands for the whole
 * site; the rest is only on the home page. The drawings are in christmas-decor.ts, only downloaded
 * when needed.
 */
import { isChristmasSeason } from '../lib/christmas';
import { readSetting, writeSetting } from './appearance';

const SETTING_KEY = 'christmas-decor';

const settings = document.querySelectorAll<HTMLElement>('[data-christmas-setting]');
const toggles = document.querySelectorAll<HTMLButtonElement>('[data-christmas-toggle]');
// Kept in memory too: without storage (private mode…), the choice still applies to the current page.
let enabled = readSetting(SETTING_KEY) !== 'off';
let remove: (() => void) | undefined;

// Browsers that keep the first icon of a page (Safari) or that use favicon.ico show the usual one.
const CHRISTMAS_FAVICON = '/favicon-christmas.svg?v=1';
const favicon = document.querySelector<HTMLLinkElement>('link[rel="icon"][type="image/svg+xml"]');
const usualFavicon = favicon?.getAttribute('href') ?? '';

function updateFavicon(): void {
  const href = isOn() ? CHRISTMAS_FAVICON : usualFavicon;
  // Only on a change: writing the same address again could make the browser reload the icon.
  if (favicon && favicon.getAttribute('href') !== href) {
    favicon.setAttribute('href', href);
  }
}

const isOn = () => enabled && isChristmasSeason(new Date());

async function update(): Promise<void> {
  const inSeason = isChristmasSeason(new Date());
  settings.forEach((setting) => (setting.hidden = !inSeason));
  toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(enabled)));
  updateFavicon();

  if (!isOn()) {
    remove?.();
    remove = undefined;
    return;
  }
  // Only the home page has the setting, and the rest of the decor.
  if (settings.length === 0) {
    return;
  }
  const { showDecor } = await import('./christmas-decor');
  // The answer may have changed during the download, or another call may have drawn the decor.
  if (isOn() && !remove) {
    remove = showDecor();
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
// A page left open follows the calendar: the decor comes on 1 December at 00:00 and goes on 1 January.
setInterval(() => void update(), 30_000);

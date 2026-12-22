/*
 * Christmas decor of the home page: decides when it shows (all of December, unless the visitor
 * turned it off in the Theme menu). The drawings are in christmas-decor.ts, only downloaded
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

const isOn = () => enabled && isChristmasSeason(new Date());

async function update(): Promise<void> {
  const inSeason = isChristmasSeason(new Date());
  settings.forEach((setting) => (setting.hidden = !inSeason));
  toggles.forEach((toggle) => toggle.setAttribute('aria-pressed', String(enabled)));

  if (!isOn()) {
    remove?.();
    remove = undefined;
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

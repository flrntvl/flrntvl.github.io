/*
 * Theme buttons ([data-theme-pref]) of the whole page: apply the preference and stay in sync
 * (header Theme menu, mobile menu, t shortcut, search commands).
 */
import { APPEARANCE_EVENT, getThemePref, setThemePref, type ThemePref } from './appearance';

const themeButtons = document.querySelectorAll<HTMLButtonElement>('[data-appearance-controls] [data-theme-pref]');

function sync(): void {
  const theme = getThemePref();
  themeButtons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.themePref === theme)));
}

themeButtons.forEach((b) => b.addEventListener('click', () => setThemePref(b.dataset.themePref as ThemePref)));

document.addEventListener(APPEARANCE_EVENT, sync);
sync();

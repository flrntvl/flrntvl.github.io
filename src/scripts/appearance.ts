/*
 * Theme preference (auto / light / dark), stored in localStorage.
 * The inline <head> script (AppearanceScript.astro) applies it before the first paint;
 * this module serves the client-side controls (Theme menu, shortcuts…).
 * Keys and resolution logic must stay identical to the inline script's.
 */

export type ThemePref = 'auto' | 'light' | 'dark';

const THEME_KEY = 'theme';

const root = document.documentElement;
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

/** Setting saved in localStorage, or null (never saved, or storage unavailable). */
export function readSetting(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeSetting(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    // Storage unavailable (private mode…): the setting only lasts for the current page.
  }
}

export function getThemePref(): ThemePref {
  const value = readSetting(THEME_KEY);
  return value === 'light' || value === 'dark' ? value : 'auto';
}

/** Theme actually shown, once "auto" is resolved. */
export function getResolvedTheme(): 'light' | 'dark' {
  return root.dataset.theme === 'dark' ? 'dark' : 'light';
}

export function setThemePref(pref: ThemePref): void {
  writeSetting(THEME_KEY, pref);
  root.dataset.theme = pref === 'auto' ? (darkQuery.matches ? 'dark' : 'light') : pref;
  notify();
}

export function toggleTheme(): void {
  setThemePref(getResolvedTheme() === 'dark' ? 'light' : 'dark');
}

/** Dispatched on every change, so the controls update. */
export const APPEARANCE_EVENT = 'appearance-change';

function notify(): void {
  document.dispatchEvent(new CustomEvent(APPEARANCE_EVENT));
}

// In "auto" mode, the inline script already updates data-theme; only notify the controls.
darkQuery.addEventListener('change', () => {
  if (getThemePref() === 'auto') {
    notify();
  }
});

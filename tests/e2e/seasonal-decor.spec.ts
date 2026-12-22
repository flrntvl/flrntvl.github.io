/*
 * Seasonal decor: Christmas in December, New Year on 1 January (the visitor's clock), only on the
 * home page except the favicon, and can be turned off.
 */
import type { Page } from '@playwright/test';

import { expect, test, ui } from './helpers';

// The dates below are written for this time zone.
test.use({ timezoneId: 'Europe/Paris' });

const DECEMBER = '2026-12-10T12:00:00+01:00';
const NEW_YEAR = '2027-01-01T12:00:00+01:00';

const decor = (page: Page) => page.locator('.decor');
const setting = (page: Page) => page.locator('[data-appearance-panel] [data-decor-toggle]:visible');
const favicon = (page: Page) => page.locator('link[rel="icon"][type="image/svg+xml"]');
const CHRISTMAS_FAVICON = /^\/favicon-christmas\.svg/;
const NEW_YEAR_FAVICON = /^\/favicon-new-year\.svg/;
const USUAL_FAVICON = /^\/favicon\.svg/;
const html = (page: Page) => page.locator('html');
const openThemeMenu = (page: Page) => page.locator('[data-appearance-trigger]').click();

/** Waits until the script has decided whether to show the decor. */
async function visit(page: Page, path: string, date: string) {
  await page.clock.setFixedTime(new Date(date));
  await page.goto(path, { waitUntil: 'networkidle' });
}

/** Number of pixels drawn in the sky (snow or fireworks). */
const drawnInSky = (page: Page) =>
  page.locator('canvas.decor').evaluate((canvas: HTMLCanvasElement) => {
    const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
    return data.filter((value, i) => i % 4 === 3 && value > 0).length;
  });

test.describe('seasonal decor', () => {
  for (const [date, season] of [
    ['2026-11-30T23:59:59+01:00', undefined],
    ['2026-12-01T00:00:00+01:00', 'christmas'],
    ['2026-12-31T23:59:59+01:00', 'christmas'],
    ['2027-01-01T00:00:00+01:00', 'new-year'],
    ['2027-01-01T23:59:59+01:00', 'new-year'],
    ['2027-01-02T00:00:00+01:00', undefined],
    ['2030-12-24T20:00:00+01:00', 'christmas'],
  ] as const) {
    test(`${season ?? 'nothing'} on ${date}`, async ({ page }) => {
      await visit(page, '/', date);
      await expect(decor(page)).toHaveCount(season ? 3 : 0);
      await openThemeMenu(page);
      if (season) {
        await expect(html(page)).toHaveAttribute('data-decor', season);
        await expect(setting(page)).toHaveText(ui.fr[`appearance.decor.${season}`]);
      } else {
        await expect(setting(page)).toHaveCount(0);
      }
    });
  }

  for (const year of [2027, 2028, 2035]) {
    test(`1 January ${year} shows ${year}`, async ({ page }) => {
      await visit(page, '/', `${year}-01-01T12:00:00+01:00`);
      await expect(page.locator('.decor [data-year]')).toHaveAttribute('data-year', String(year));
    });
  }

  test('firs at Christmas, a city at New Year', async ({ page }) => {
    const firs = page.locator('.decor .px-fir');
    const walls = page.locator('.decor .px-wall');
    await visit(page, '/', DECEMBER);
    await expect(firs).not.toHaveCount(0);
    await expect(walls).toHaveCount(0);
    await visit(page, '/', NEW_YEAR);
    await expect(firs).toHaveCount(0);
    await expect(walls).toHaveCount(1);
  });

  test('no year in December', async ({ page }) => {
    await visit(page, '/', DECEMBER);
    await expect(decor(page)).toHaveCount(3);
    await expect(page.locator('.decor [data-year]')).toHaveCount(0);
  });

  for (const [season, date] of [
    ['christmas', DECEMBER],
    ['new-year', NEW_YEAR],
  ] as const) {
    test(`${season}: on the English home page, not on the other pages`, async ({ page }) => {
      await visit(page, '/en/', date);
      await expect(html(page)).toHaveAttribute('data-decor', season);
      await openThemeMenu(page);
      await expect(setting(page)).toHaveText(ui.en[`appearance.decor.${season}`]);

      for (const path of ['/articles/', '/projets/', '/cheatsheets/', '/en/about/']) {
        await visit(page, path, date);
        await expect(decor(page)).toHaveCount(0);
        await expect(page.locator('[data-decor-toggle]')).toHaveCount(0);
      }
    });

    test(`${season}: something moves in the sky, unless motion is reduced`, async ({ page }) => {
      await visit(page, '/', date);
      await expect.poll(() => drawnInSky(page)).toBeGreaterThan(0);

      await page.emulateMedia({ reducedMotion: 'reduce' });
      await expect.poll(() => drawnInSky(page)).toBe(0);
      // Longer than two beats of the garland, and than a rocket takes to climb.
      await page.waitForTimeout(1600);
      expect(await drawnInSky(page)).toBe(0);
      await expect(page.locator('.decor .light.off')).toHaveCount(0);
    });
  }

  test('a page left open follows the calendar', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-30T23:59:40+01:00') });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(decor(page)).toHaveCount(0);
    await page.clock.fastForward('01:00');
    await expect(html(page)).toHaveAttribute('data-decor', 'christmas');

    await page.clock.setSystemTime(new Date('2026-12-31T23:59:40+01:00'));
    await page.clock.fastForward('01:00');
    await expect(html(page)).toHaveAttribute('data-decor', 'new-year');
    await expect(decor(page)).toHaveCount(3);

    await page.clock.setSystemTime(new Date('2027-01-01T23:59:40+01:00'));
    await page.clock.fastForward('01:00');
    await expect(decor(page)).toHaveCount(0);
  });

  test('the setting removes the decor, and is saved for both', async ({ page }) => {
    await visit(page, '/', DECEMBER);
    await expect(decor(page)).toHaveCount(3);

    await openThemeMenu(page);
    await expect(setting(page)).toHaveAttribute('aria-pressed', 'true');
    await setting(page).click();
    await expect(setting(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(decor(page)).toHaveCount(0);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(decor(page)).toHaveCount(0);
    await visit(page, '/', NEW_YEAR);
    await expect(decor(page)).toHaveCount(0);

    await openThemeMenu(page);
    await setting(page).click();
    await expect(decor(page)).toHaveCount(3);
  });

  for (const path of ['/', '/articles/', '/projets/', '/mentions-legales/', '/en/about/']) {
    test(`the favicon follows the date and the setting on every page (${path})`, async ({ page }) => {
      for (const [date, expected] of [
        ['2026-11-30T23:59:59+01:00', USUAL_FAVICON],
        [DECEMBER, CHRISTMAS_FAVICON],
        [NEW_YEAR, NEW_YEAR_FAVICON],
        ['2027-01-02T00:00:00+01:00', USUAL_FAVICON],
      ] as const) {
        await visit(page, path, date);
        await expect(favicon(page)).toHaveAttribute('href', expected);
      }

      await visit(page, '/', NEW_YEAR);
      await openThemeMenu(page);
      await setting(page).click();
      for (const date of [DECEMBER, NEW_YEAR]) {
        await visit(page, path, date);
        await expect(favicon(page)).toHaveAttribute('href', USUAL_FAVICON);
      }
    });
  }

  for (const [season, date, seasonFavicon] of [
    ['christmas', DECEMBER, CHRISTMAS_FAVICON],
    ['new-year', NEW_YEAR, NEW_YEAR_FAVICON],
  ] as const) {
    test(`${season}: the icons are dressed up, until the decor is turned off`, async ({ page }) => {
      const themeIcon = page.locator('[data-appearance-trigger] svg:visible');
      const searchIcon = page.locator('.tools [data-search-open] svg:visible');
      const kinds = page.locator('[data-kind]');
      const heights = () => kinds.evaluateAll((all) => all.map((kind) => kind.getBoundingClientRect().height));

      await page.emulateMedia({ colorScheme: 'light' });
      await visit(page, '/', date);
      await expect(themeIcon).toHaveClass(/decor-icon-sun/);
      await page.emulateMedia({ colorScheme: 'dark' });
      await expect(themeIcon).toHaveClass(/decor-icon-moon/);
      if (season === 'new-year') {
        await expect(searchIcon).toHaveClass(/decor-icon-search/);
      } else {
        await expect(searchIcon).not.toHaveClass(/decor/);
      }
      await expect(kinds).not.toHaveCount(0);
      await expect(kinds.locator('.decor-icon')).toHaveCount(await kinds.count());
      const withIcons = await heights();
      await expect(favicon(page)).toHaveAttribute('href', seasonFavicon);
      const address = await favicon(page).evaluate((link: HTMLLinkElement) => link.href);
      expect((await page.request.get(address)).ok()).toBe(true);

      await openThemeMenu(page);
      await setting(page).click();
      await expect(themeIcon).toHaveClass(/moon/);
      await expect(themeIcon).not.toHaveClass(/decor/);
      await expect(searchIcon).not.toHaveClass(/decor/);
      await expect(kinds.locator('.decor-icon')).toHaveCount(0);
      await expect(favicon(page)).toHaveAttribute('href', USUAL_FAVICON);
      // The icons do not move the list.
      expect(withIcons).toEqual(await heights());
    });
  }

  test('the setting is in the mobile menu too', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await visit(page, '/', DECEMBER);
    await page.locator('[data-menu-open]').click();
    await page.locator('[data-mobile-menu] [data-decor-toggle]:visible').click();
    await expect(decor(page)).toHaveCount(0);
  });

  test('the lights twinkle', async ({ page }) => {
    await visit(page, '/', DECEMBER);
    const out = () =>
      page.locator('.decor .light').evaluateAll((lights) => lights.map((l) => l.classList.contains('off')).join());
    const first = await out();
    await expect.poll(out).not.toBe(first);
  });

  for (const width of [320, 391, 1281]) {
    test(`does not widen the page (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await visit(page, '/', NEW_YEAR);
      await expect(decor(page)).toHaveCount(3);
      const { scrollWidth, clientWidth } = await page.evaluate(() => document.documentElement);
      expect(scrollWidth).toBe(clientWidth);
    });
  }
});

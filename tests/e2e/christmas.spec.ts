/*
 * Christmas decor: only in December (the visitor's clock), only on the home page except the
 * favicon, and can be turned off.
 */
import type { Page } from '@playwright/test';

import { expect, test, ui } from './helpers';

// The dates below are written for this time zone.
test.use({ timezoneId: 'Europe/Paris' });

const DECEMBER = '2026-12-10T12:00:00+01:00';

const decor = (page: Page) => page.locator('.christmas');
const setting = (page: Page) => page.locator('[data-appearance-panel] [data-christmas-toggle]');
const favicon = (page: Page) => page.locator('link[rel="icon"][type="image/svg+xml"]');
const CHRISTMAS_FAVICON = /^\/favicon-christmas\.svg/;
const USUAL_FAVICON = /^\/favicon\.svg/;
const openThemeMenu = (page: Page) => page.locator('[data-appearance-trigger]').click();

/** Waits until the script has decided whether to show the decor. */
async function visit(page: Page, path: string, date: string) {
  await page.clock.setFixedTime(new Date(date));
  await page.goto(path, { waitUntil: 'networkidle' });
}

test.describe('Christmas decor', () => {
  for (const [date, shown] of [
    ['2026-11-30T23:59:59+01:00', false],
    ['2026-12-01T00:00:00+01:00', true],
    ['2026-12-31T23:59:59+01:00', true],
    ['2027-01-01T00:00:00+01:00', false],
    ['2030-12-24T20:00:00+01:00', true],
  ] as const) {
    test(`${shown ? 'shown' : 'hidden'} on ${date}`, async ({ page }) => {
      await visit(page, '/', date);
      await expect(decor(page)).toHaveCount(shown ? 3 : 0);
      await openThemeMenu(page);
      await expect(setting(page)).toBeVisible({ visible: shown });
    });
  }

  test('shown on the English home page, not on the other pages', async ({ page }) => {
    await visit(page, '/en/', DECEMBER);
    await expect(decor(page)).toHaveCount(3);
    await openThemeMenu(page);
    await expect(setting(page)).toHaveText(ui.en['appearance.christmas']);

    for (const path of ['/articles/', '/projets/', '/cheatsheets/', '/en/about/']) {
      await visit(page, path, DECEMBER);
      await expect(decor(page)).toHaveCount(0);
      await expect(setting(page)).toHaveCount(0);
    }
  });

  test('a page left open follows the calendar', async ({ page }) => {
    await page.clock.install({ time: new Date('2026-11-30T23:59:40+01:00') });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(decor(page)).toHaveCount(0);
    await page.clock.fastForward('01:00');
    await expect(decor(page)).toHaveCount(3);

    await page.clock.setSystemTime(new Date('2026-12-31T23:59:40+01:00'));
    await page.clock.fastForward('01:00');
    await expect(decor(page)).toHaveCount(0);
  });

  test('the setting removes the decor, and is saved', async ({ page }) => {
    await visit(page, '/', DECEMBER);
    await expect(decor(page)).toHaveCount(3);

    await openThemeMenu(page);
    await expect(setting(page)).toHaveAttribute('aria-pressed', 'true');
    await setting(page).click();
    await expect(setting(page)).toHaveAttribute('aria-pressed', 'false');
    await expect(decor(page)).toHaveCount(0);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(decor(page)).toHaveCount(0);

    await openThemeMenu(page);
    await setting(page).click();
    await expect(decor(page)).toHaveCount(3);
  });

  test('the favicon is the same on every page, and follows the date and the setting', async ({ page }) => {
    const pages = ['/', '/articles/', '/projets/', '/mentions-legales/', '/en/about/'];
    for (const path of pages) {
      await visit(page, path, '2026-11-30T23:59:59+01:00');
      await expect(favicon(page)).toHaveAttribute('href', USUAL_FAVICON);
      await visit(page, path, DECEMBER);
      await expect(favicon(page)).toHaveAttribute('href', CHRISTMAS_FAVICON);
    }

    await visit(page, '/', DECEMBER);
    await openThemeMenu(page);
    await setting(page).click();
    for (const path of pages) {
      await visit(page, path, DECEMBER);
      await expect(favicon(page)).toHaveAttribute('href', USUAL_FAVICON);
    }
  });

  test('the theme button and the favicon wear a Santa hat, until the decor is turned off', async ({ page }) => {
    const icons = page.locator('[data-appearance-trigger] svg:visible');

    await page.emulateMedia({ colorScheme: 'light' });
    await visit(page, '/', DECEMBER);
    await expect(icons).toHaveCount(1);
    await expect(icons).toHaveClass(/christmas-sun/);
    await page.emulateMedia({ colorScheme: 'dark' });
    await expect(icons).toHaveCount(1);
    await expect(icons).toHaveClass(/christmas-moon/);

    await expect(favicon(page)).toHaveAttribute('href', CHRISTMAS_FAVICON);
    const address = await favicon(page).evaluate((link: HTMLLinkElement) => link.href);
    expect((await page.request.get(address)).ok()).toBe(true);

    await openThemeMenu(page);
    await setting(page).click();
    await expect(icons).toHaveCount(1);
    await expect(icons).toHaveClass(/moon/);
    await expect(icons).not.toHaveClass(/christmas/);
    await expect(favicon(page)).toHaveAttribute('href', USUAL_FAVICON);
  });

  test('each item of the home feed has an icon, which does not move the list', async ({ page }) => {
    const labels = page.locator('[data-kind]');
    const heights = () => labels.evaluateAll((all) => all.map((label) => label.getBoundingClientRect().height));

    await visit(page, '/', DECEMBER);
    await expect(labels).not.toHaveCount(0);
    await expect(labels.locator('.christmas-icon')).toHaveCount(await labels.count());
    const withIcons = await heights();

    await openThemeMenu(page);
    await setting(page).click();
    await expect(labels.locator('.christmas-icon')).toHaveCount(0);
    expect(withIcons).toEqual(await heights());
  });

  test('the setting is in the mobile menu too', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 800 });
    await visit(page, '/', DECEMBER);
    await page.locator('[data-menu-open]').click();
    await page.locator('[data-mobile-menu] [data-christmas-toggle]').click();
    await expect(decor(page)).toHaveCount(0);
  });

  test('the lights twinkle', async ({ page }) => {
    await visit(page, '/', DECEMBER);
    const out = () =>
      page.locator('.christmas .light').evaluateAll((lights) => lights.map((l) => l.classList.contains('off')).join());
    const first = await out();
    await expect.poll(out).not.toBe(first);
  });

  test('with reduced motion, no snowfall and every light on', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await visit(page, '/', DECEMBER);
    await expect(decor(page)).toHaveCount(3);
    // Longer than two beats of the garland, and than the start of the snowfall.
    await page.waitForTimeout(1600);
    await expect(page.locator('.christmas .light.off')).toHaveCount(0);
    const flakes = await page.locator('canvas.christmas').evaluate((canvas: HTMLCanvasElement) => {
      const { data } = canvas.getContext('2d')!.getImageData(0, 0, canvas.width, canvas.height);
      return data.filter((value) => value > 0).length;
    });
    expect(flakes).toBe(0);
  });

  for (const width of [320, 391, 1281]) {
    test(`does not widen the page (${width} px)`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await visit(page, '/', DECEMBER);
      await expect(decor(page)).toHaveCount(3);
      const { scrollWidth, clientWidth } = await page.evaluate(() => document.documentElement);
      expect(scrollWidth).toBe(clientWidth);
    });
  }
});

/* Footer: the copyright year follows the visitor's clock, not only the last deployment. */
import { expect, test } from './helpers';

const year = '[data-copyright-year]';

test.describe('copyright year', () => {
  for (const path of ['/', '/en/about/']) {
    test(`changes on 1 January without a new deployment (${path})`, async ({ page }) => {
      await page.clock.setFixedTime(new Date('2090-01-01T12:00:00'));
      await page.goto(path);
      await expect(page.locator(year)).toHaveText('2090');
    });
  }

  test('never goes back, even if the clock of the device is late', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2001-06-01T12:00:00'));
    await page.goto('/');
    expect(Number(await page.locator(year).textContent())).toBeGreaterThanOrEqual(2026);
  });
});

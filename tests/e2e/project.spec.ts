/*
 * Project pages: the animated sprite cover (src/components/content/SpriteCover.astro).
 * Tested on every published project page that has one.
 */
import { readFileSync } from 'node:fs';

import { expect, projects, test } from './helpers';

const withSprites = [...projects('fr'), ...projects('en')].filter((p) =>
  readFileSync(`dist${p.path}index.html`, 'utf8').includes('class="sprites'),
);

for (const { path } of withSprites) {
  test.describe(`sprite cover of ${path}`, () => {
    test('is one described image whose sprites play their row', async ({ page }) => {
      await page.goto(path);
      const cover = page.locator('.cover [role="img"]');
      await expect(cover).toHaveAccessibleName(/.+/);

      const sprites = cover.locator('.sprite');
      expect(await sprites.count()).toBeGreaterThan(0);
      for (const sprite of await sprites.all()) {
        await expect(sprite).toBeVisible();
        expect(await sprite.evaluate((el) => getComputedStyle(el).backgroundImage)).toMatch(/^url\(/);
        expect(await sprite.evaluate((el) => getComputedStyle(el).animationName)).not.toBe('none');
      }
    });

    test.describe('with reduced motion', () => {
      test.use({ reducedMotion: 'reduce' });

      test('the sprites stand still', async ({ page }) => {
        await page.goto(path);
        const sprite = page.locator('.cover .sprite').first();
        await expect(sprite).toBeVisible();
        expect(await sprite.evaluate((el) => getComputedStyle(el).animationName)).toBe('none');
      });
    });
  });
}

/*
 * "On this page" table of contents of the reading pages (cheatsheets, projects).
 * From 1410 px wide it sits in the right margin and follows the reader; below, it folds above
 * the text (see .reading in src/styles/global.css). Tested on the first page of each kind, in French.
 */
import { cheatsheets, expect, projects, test } from './helpers';

const pages = [
  { kind: 'cheatsheet', path: cheatsheets('fr')[0]?.path },
  { kind: 'project', path: projects('fr')[0]?.path },
].filter((p): p is { kind: string; path: string } => Boolean(p.path));

for (const { kind, path } of pages) {
  test.describe(`${kind}: "On this page"`, () => {
    test.describe('wide screen', () => {
      test.use({ viewport: { width: 1440, height: 900 } });

      test('sits in the margin and highlights the section being read', async ({ page }) => {
        await page.goto(path);
        await expect(page.locator('.toc-mobile')).toBeHidden();

        const links = page.locator('.side .toc a[href^="#"]');
        const count = await links.count();
        expect(count).toBeGreaterThan(1);

        // Clicking an entry in the middle highlights it, and only it
        const middle = links.nth(Math.floor(count / 2));
        await middle.click();
        await expect(middle).toHaveAttribute('aria-current', 'location');
        await expect(page.locator('.side .toc a[aria-current="location"]')).toHaveCount(1);

        // At the bottom of the page, the last section is highlighted
        await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
        await expect(links.last()).toHaveAttribute('aria-current', 'location');

        // At the top of the page, before the first section, nothing is highlighted
        await page.evaluate(() => window.scrollTo(0, 0));
        await expect(page.locator('.side .toc a[aria-current="location"]')).toHaveCount(0);
      });
    });

    test('folds above the text when the margin is too narrow', async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto(path);
      await expect(page.locator('.side .toc')).toBeHidden();

      const toc = page.locator('.toc-mobile');
      await expect(toc).toBeVisible();
      await toc.locator('summary').click();
      await expect(toc.locator('.toc a').first()).toBeVisible();
    });
  });
}

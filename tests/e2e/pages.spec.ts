/*
 * Every published page (read from the sitemap) loads without errors and in the right language,
 * and the 404 page is served for an unknown address.
 */
import { fullName } from '../../src/config';
import { expect, sitemap, test, ui } from './helpers';

test.describe('published pages', () => {
  for (const { path, lang } of sitemap()) {
    test(`${path} loads without errors`, async ({ page }) => {
      const response = await page.goto(path);
      expect(response?.status()).toBe(200);
      await page.waitForLoadState('networkidle');

      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      await expect(page.locator('h1').first()).toBeVisible();
      // The full name in every title, for searches on it
      await expect(page).toHaveTitle(new RegExp(fullName));
      // Interface in the page's language
      await expect(page.locator('header nav').first()).toHaveAttribute('aria-label', ui[lang]['nav.label']);
    });
  }
});

test.describe('404 page', () => {
  test.use({ allowedStatuses: [404] });

  test('an unknown address shows the "not found" page', async ({ page }) => {
    const response = await page.goto('/cette-page-n-existe-pas/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui.fr['notFound.title']);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex');

    await page.getByRole('link', { name: ui.fr['notFound.back'] }).click();
    await expect(page).toHaveURL('/');
  });

  // Astro builds the page at /404/, an address that does not exist: nothing may link to it.
  test('the language switchers lead to the home pages', async ({ page }) => {
    await page.goto('/cette-page-n-existe-pas/');
    await expect(page.locator('a[href="/404/"]')).toHaveCount(0);
    await expect(page.locator('header [aria-current="page"]')).toHaveCount(0);

    const langs = page.getByRole('group', { name: ui.fr['lang.label'] });
    await expect(langs.getByRole('link', { name: 'FR' })).toHaveAttribute('href', '/');
    await expect(langs.getByRole('link', { name: 'EN' })).toHaveAttribute('href', '/en/');
  });

  test('the "Search" button opens the search', async ({ page }) => {
    await page.goto('/cette-page-n-existe-pas/');
    await page.locator('main').getByRole('button', { name: ui.fr['search.open'] }).click();
    await expect(page.locator('[data-search-dialog]')).toBeVisible();
  });

  // GitHub Pages serves the same 404.html everywhere: the page switches to English under /en/.
  test('an unknown /en/ address shows the page in English', async ({ page }) => {
    const response = await page.goto('/en/this-page-does-not-exist/');
    expect(response?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(ui.en['notFound.title']);
    await expect(page.locator('[data-not-found="en"]')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(new RegExp(`^${ui.en['notFound.title']}`));

    await page.locator('main').getByRole('button', { name: ui.en['search.open'] }).click();
    await expect(page.locator('[data-search-dialog]')).toBeVisible();
    await page.keyboard.press('Escape');

    await page.getByRole('link', { name: ui.en['notFound.back'] }).click();
    await expect(page).toHaveURL('/en/');
  });
});

// Search engines show the description under the link: a description shared by several pages
// makes them look alike and is often replaced by a random excerpt of the page.
test('every published page has a description of its own', async ({ request }) => {
  const pagesByDescription = new Map<string, string[]>();
  for (const { path } of sitemap()) {
    const html = await (await request.get(path)).text();
    const description = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
    expect(description, path).toBeTruthy();
    pagesByDescription.set(description!, [...(pagesByDescription.get(description!) ?? []), path]);
  }
  const shared = [...pagesByDescription.values()].filter((paths) => paths.length > 1);
  expect(shared, 'pages sharing the same description').toEqual([]);
});

test('RSS feeds, sitemap and robots.txt are served', async ({ request }) => {
  for (const path of ['/rss.xml', '/en/rss.xml', '/sitemap.xml', '/robots.txt']) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
  }
});

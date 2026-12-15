/*
 * Link previews: every published page (read from the sitemap) has the OpenGraph and
 * Twitter Card tags that Slack, LinkedIn, X… read, and its preview image is served.
 */
import { expect, sitemap, test } from './helpers';

const SITE = 'https://flrntvl.dev';

const required = [
  'og:type',
  'og:title',
  'og:description',
  'og:url',
  'og:site_name',
  'og:locale',
  'og:image',
  'og:image:width',
  'og:image:height',
  'og:image:alt',
];

for (const { path, lang } of sitemap()) {
  test(`${path} has link preview tags`, async ({ page, request }) => {
    await page.goto(path);
    const og = (property: string) => page.locator(`meta[property="${property}"]`).getAttribute('content');

    for (const property of required) {
      expect(await og(property), property).toBeTruthy();
    }
    expect(await og('og:url')).toBe(await page.locator('link[rel="canonical"]').getAttribute('href'));
    expect(await og('og:locale')).toBe(lang === 'fr' ? 'fr_FR' : 'en_US');
    await expect(page.locator('meta[name="twitter:card"]')).toHaveAttribute('content', 'summary_large_image');

    // An absolute URL on the site, to an image that is served.
    const image = (await og('og:image'))!;
    expect(image.startsWith(`${SITE}/`), image).toBe(true);
    const response = await request.get(image.slice(SITE.length));
    expect(response.status(), image).toBe(200);
    expect(response.headers()['content-type']).toMatch(/^image\/(png|jpeg)$/);
  });
}

// A dated page is shared as an article, and its last change is the one the sitemap declares.
for (const { path, lastmod } of sitemap().filter((entry) => entry.lastmod)) {
  test(`${path} is shared as an article dated like its sitemap entry`, async ({ page }) => {
    await page.goto(path);
    // Read without waiting: a page never changed since its publication has no modified_time.
    const og = async (property: string) => {
      const tag = page.locator(`meta[property="${property}"]`);
      return (await tag.count()) > 0 ? tag.getAttribute('content') : null;
    };

    expect(await og('og:type')).toBe('article');
    const published = await og('article:published_time');
    expect(published).toBeTruthy();
    const modified = (await og('article:modified_time')) ?? published;
    expect(modified!.slice(0, 10)).toBe(lastmod);
  });
}

test('pages that are not indexed have no link preview tags', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.locator('meta[property^="og:"]')).toHaveCount(0);
});

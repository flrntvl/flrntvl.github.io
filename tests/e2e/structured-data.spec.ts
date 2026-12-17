/*
 * Structured data (JSON-LD): every published page (read from the sitemap) has valid
 * schema.org data, and each kind of page has the objects search engines expect.
 */
import type { APIRequestContext } from '@playwright/test';

import { fullName } from '../../src/config';
import { expect, sitemap, test, ui } from './helpers';

// Parsed JSON, read deep down by the tests below: `unknown` would need a cast at every step.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type JsonLd = { '@context'?: string; '@type': string } & Record<string, any>;

/** JSON-LD objects of a built page, by type. */
async function structuredData(request: APIRequestContext, path: string) {
  const html = await (await request.get(path)).text();
  const objects: JsonLd[] = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(
    ([, json]) => JSON.parse(json),
  );
  return { objects, byType: (type: string) => objects.find((o) => o['@type'] === type) };
}

const sectionOf = (path: string) => {
  const match = path.match(/^(\/en)?\/(articles|projets|projects|cheatsheets)\/[^/]+\/$/);
  return match ? `${match[1] ?? ''}/${match[2]}/` : undefined;
};

for (const { path, lang } of sitemap()) {
  test(`${path} has valid structured data`, async ({ request }) => {
    const { objects, byType } = await structuredData(request, path);
    for (const object of objects) {
      expect(object['@context'], object['@type']).toBe('https://schema.org');
    }

    // A content page: where it sits, from its section, which is a page of the site.
    const section = sectionOf(path);
    if (section) {
      const breadcrumb = byType('BreadcrumbList');
      expect(breadcrumb, 'BreadcrumbList').toBeTruthy();
      const [first, last] = breadcrumb!.itemListElement;
      expect(first.item).toBe(`https://flrntvl.dev${section}`);
      expect(last.position).toBe(breadcrumb!.itemListElement.length);
      expect(last).not.toHaveProperty('item');
    }

    if (section?.endsWith('/articles/')) {
      const posting = byType('BlogPosting');
      expect(posting, 'BlogPosting').toBeTruthy();
      expect(posting!.url).toBe(`https://flrntvl.dev${path}`);
      expect(posting!.inLanguage).toBe(lang);
      expect(posting!.author.name).toBe(fullName);
    }
  });
}

test('the home page names the site', async ({ request }) => {
  const { byType } = await structuredData(request, '/');
  expect(byType('WebSite')).toMatchObject({ name: fullName, url: 'https://flrntvl.dev/' });
});

for (const [lang, path] of [
  ['fr', '/a-propos/'],
  ['en', '/en/about/'],
] as const) {
  test(`${path} describes the author, with a photo that is served`, async ({ request }) => {
    const { byType } = await structuredData(request, path);
    const profile = byType('ProfilePage');
    expect(profile).toMatchObject({
      url: `https://flrntvl.dev${path}`,
      inLanguage: lang,
      mainEntity: { '@id': 'https://flrntvl.dev/#person', name: fullName, jobTitle: ui[lang]['site.role'] },
    });
    expect(profile!.mainEntity.sameAs.length).toBeGreaterThan(0);

    const image: string = profile!.mainEntity.image;
    expect(image.startsWith('https://flrntvl.dev/'), image).toBe(true);
    expect((await request.get(image.slice('https://flrntvl.dev'.length))).status(), image).toBe(200);
  });
}

test('pages that are not indexed have no structured data', async ({ request }) => {
  const { objects } = await structuredData(request, '/404.html');
  expect(objects).toEqual([]);
});
